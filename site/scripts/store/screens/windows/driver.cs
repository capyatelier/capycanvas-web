using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Automation;
using System.Windows.Forms;

static class Native
{
    [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
    [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; }
    [StructLayout(LayoutKind.Sequential)] public struct MONITORINFO { public int Size; public RECT Monitor, Work; public uint Flags; }
    [StructLayout(LayoutKind.Sequential)] public struct MOUSEINPUT { public int X, Y, Data; public uint Flags, Time; public IntPtr Extra; }
    [StructLayout(LayoutKind.Sequential)] public struct KEYBDINPUT { public ushort Key, Scan; public uint Flags, Time; public IntPtr Extra; }
    [StructLayout(LayoutKind.Explicit)] public struct INPUT
    {
        [FieldOffset(0)] public uint Type;
        [FieldOffset(8)] public MOUSEINPUT Mouse;
        [FieldOffset(8)] public KEYBDINPUT Keyboard;
    }
    public delegate bool EnumProc(IntPtr window, IntPtr data);

    [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr context);
    [DllImport("user32.dll")] public static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
    [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc proc, IntPtr data);
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr window, out uint pid);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr window);
    [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr window);
    [DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr window);
    [DllImport("user32.dll")] public static extern IntPtr GetWindow(IntPtr window, uint command);
    [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr window, out RECT rect);
    [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr window, out RECT rect);
    [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr window, ref POINT point);
    [DllImport("user32.dll")] public static extern uint GetDpiForWindow(IntPtr window);
    [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr window, IntPtr after, int x, int y, int width, int height, uint flags);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr window, int command);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr window);
    [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr window);
    [DllImport("user32.dll")] public static extern IntPtr WindowFromPoint(POINT point);
    [DllImport("user32.dll")] public static extern IntPtr GetAncestor(IntPtr window, uint flags);
    [DllImport("user32.dll")] public static extern uint SendInput(uint count, INPUT[] inputs, int size);
    [DllImport("user32.dll")] public static extern int GetSystemMetrics(int index);
    [DllImport("user32.dll")] public static extern short VkKeyScan(char character);
    [DllImport("user32.dll")] public static extern IntPtr MonitorFromWindow(IntPtr window, uint flags);
    [DllImport("user32.dll")] public static extern IntPtr MonitorFromPoint(POINT point, uint flags);
    [DllImport("shcore.dll")] public static extern int GetDpiForMonitor(IntPtr monitor, int type, out uint x, out uint y);
    [DllImport("user32.dll")] public static extern bool GetMonitorInfo(IntPtr monitor, ref MONITORINFO info);
    [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr window, int attribute, out RECT rect, int size);
    [DllImport("dwmapi.dll")] public static extern int DwmFlush();
    [DllImport("user32.dll")] public static extern IntPtr GetDC(IntPtr window);
    [DllImport("user32.dll")] public static extern int ReleaseDC(IntPtr window, IntPtr context);
    [DllImport("gdi32.dll")] public static extern bool BitBlt(IntPtr target, int x, int y, int width, int height, IntPtr source, int fromX, int fromY, uint operation);
}

class Backdrop : Form
{
    public Backdrop()
    {
        FormBorderStyle = FormBorderStyle.None;
        ShowInTaskbar = false;
        StartPosition = FormStartPosition.Manual;
        BackColor = Color.Black;
    }
    protected override bool ShowWithoutActivation { get { return true; } }
    protected override CreateParams CreateParams
    {
        get
        {
            CreateParams parameters = base.CreateParams;
            parameters.ExStyle |= 0x08000000 | 0x80;
            return parameters;
        }
    }
}

class DriverError : Exception { public DriverError(string message) : base(message) { } }

static class Driver
{
    static readonly IntPtr PerMonitorAware = new IntPtr(-4);
    const uint NoSize = 0x1, NoMove = 0x2, NoZOrder = 0x4, NoActivate = 0x10, Show = 0x40, Hide = 0x80;
    static readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
    static Backdrop backdrop;

    static readonly Dictionary<string, ushort> keys = new Dictionary<string, ushort> {
        { "Enter", 0x0D }, { "Tab", 0x09 }, { "Escape", 0x1B }, { "Back", 0x08 }, { "Delete", 0x2E }, { "Space", 0x20 },
        { "Home", 0x24 }, { "End", 0x23 }, { "Left", 0x25 }, { "Up", 0x26 }, { "Right", 0x27 }, { "Down", 0x28 },
    };
    static readonly HashSet<ushort> extended = new HashSet<ushort> { 0x2E, 0x24, 0x23, 0x25, 0x26, 0x27, 0x28 };
    static readonly Dictionary<string, ushort> modifiers = new Dictionary<string, ushort> {
        { "control", 0x11 }, { "command", 0x11 }, { "shift", 0x10 }, { "alt", 0x12 }, { "option", 0x12 },
    };

    static void Main()
    {
        Native.SetProcessDpiAwarenessContext(PerMonitorAware);
        Native.SetThreadDpiAwarenessContext(PerMonitorAware);
        StartBackdrop();
        Console.InputEncoding = System.Text.Encoding.UTF8;
        Console.OutputEncoding = new System.Text.UTF8Encoding(false);
        string line;
        while ((line = Console.ReadLine()) != null)
        {
            if (line.Trim().Length == 0) continue;
            object reply;
            try { reply = Handle(json.Deserialize<Dictionary<string, object>>(line)); }
            catch (Exception error) { reply = new Dictionary<string, object> { { "error", error is DriverError ? error.Message : error.ToString() } }; }
            Console.WriteLine(json.Serialize(reply));
            Console.Out.Flush();
        }
    }

    static void StartBackdrop()
    {
        ManualResetEvent ready = new ManualResetEvent(false);
        Thread thread = new Thread(() =>
        {
            Native.SetThreadDpiAwarenessContext(PerMonitorAware);
            backdrop = new Backdrop();
            IntPtr created = backdrop.Handle;
            ready.Set();
            Application.Run();
        });
        thread.SetApartmentState(ApartmentState.STA);
        thread.IsBackground = true;
        thread.Start();
        ready.WaitOne();
    }

    static object Handle(Dictionary<string, object> request)
    {
        string op = (string)request["op"];
        if (op == "preflight") return Preflight();
        int pid = Convert.ToInt32(request["pid"]);
        if (op == "tree") return Tree(pid);
        IntPtr window = MainWindow(pid);
        if (window == IntPtr.Zero) throw new DriverError("No window belongs to PID " + pid);
        if (op == "place")
        {
            ArrayList size = (ArrayList)request["size"];
            return Place(window, Convert.ToInt32(size[0]), Convert.ToInt32(size[1]));
        }
        if (op == "input")
        {
            foreach (object item in (ArrayList)request["events"]) Send(pid, window, (Dictionary<string, object>)item);
            return new Dictionary<string, object>();
        }
        if (op == "pixels")
        {
            double scale = Scale(window);
            Rectangle client = Client(window);
            List<object> colors = new List<object>();
            using (Bitmap image = Grab(client))
                foreach (object item in (ArrayList)request["points"])
                {
                    ArrayList point = (ArrayList)item;
                    Color color = image.GetPixel((int)(Convert.ToDouble(point[0]) * scale), (int)(Convert.ToDouble(point[1]) * scale));
                    colors.Add(new[] { (int)color.R, (int)color.G, (int)color.B });
                }
            return new Dictionary<string, object> { { "colors", colors } };
        }
        if (op == "capture")
        {
            bool validate = request.ContainsKey("validate") && (bool)request["validate"];
            return Capture(window, request.ContainsKey("file") ? (string)request["file"] : null, validate);
        }
        throw new DriverError("Unknown op " + op);
    }

    static object Preflight()
    {
        List<object> displays = new List<object>();
        foreach (Screen screen in Screen.AllScreens)
        {
            Native.POINT middle = new Native.POINT { X = screen.Bounds.X + screen.Bounds.Width / 2, Y = screen.Bounds.Y + screen.Bounds.Height / 2 };
            uint dpi, unused;
            Native.GetDpiForMonitor(Native.MonitorFromPoint(middle, 2), 0, out dpi, out unused);
            displays.Add(new Dictionary<string, object> {
                { "scale", dpi / 96.0 },
                { "width", screen.Bounds.Width }, { "height", screen.Bounds.Height },
                { "work", new[] { screen.WorkingArea.X, screen.WorkingArea.Y, screen.WorkingArea.Width, screen.WorkingArea.Height } },
                { "primary", screen.Primary },
            });
        }
        return new Dictionary<string, object> { { "pid", Process.GetCurrentProcess().Id }, { "displays", displays } };
    }

    static List<IntPtr> Windows(int pid)
    {
        List<IntPtr> found = new List<IntPtr>();
        Native.EnumWindows((window, data) =>
        {
            uint owner;
            Native.GetWindowThreadProcessId(window, out owner);
            if (owner == pid && Native.IsWindowVisible(window)) found.Add(window);
            return true;
        }, IntPtr.Zero);
        return found;
    }

    static IntPtr MainWindow(int pid)
    {
        IntPtr best = IntPtr.Zero;
        long area = 0;
        foreach (IntPtr window in Windows(pid))
        {
            if (Native.GetWindow(window, 4) != IntPtr.Zero) continue;
            Native.RECT rect;
            Native.GetWindowRect(window, out rect);
            long size = (long)(rect.Right - rect.Left) * (rect.Bottom - rect.Top);
            if (size > area) { area = size; best = window; }
        }
        return best;
    }

    static double Scale(IntPtr window) { return Native.GetDpiForWindow(window) / 96.0; }

    static Rectangle Client(IntPtr window)
    {
        Native.RECT rect;
        Native.GetClientRect(window, out rect);
        Native.POINT origin = new Native.POINT();
        Native.ClientToScreen(window, ref origin);
        return new Rectangle(origin.X, origin.Y, rect.Right, rect.Bottom);
    }

    static Rectangle Frame(IntPtr window)
    {
        Native.RECT rect;
        if (Native.DwmGetWindowAttribute(window, 9, out rect, Marshal.SizeOf(typeof(Native.RECT))) != 0) Native.GetWindowRect(window, out rect);
        return Rectangle.FromLTRB(rect.Left, rect.Top, rect.Right, rect.Bottom);
    }

    static Rectangle Work(IntPtr window)
    {
        Native.MONITORINFO info = new Native.MONITORINFO();
        info.Size = Marshal.SizeOf(typeof(Native.MONITORINFO));
        Native.GetMonitorInfo(Native.MonitorFromWindow(window, 2), ref info);
        return Rectangle.FromLTRB(info.Work.Left, info.Work.Top, info.Work.Right, info.Work.Bottom);
    }

    static object Place(IntPtr window, int width, int height)
    {
        if (Native.IsIconic(window) || Native.IsZoomed(window)) Native.ShowWindow(window, 9);
        double scale = Scale(window);
        int clientWidth = (int)Math.Round(width * scale), clientHeight = (int)Math.Round(height * scale);
        for (int attempt = 0; attempt < 3; attempt++)
        {
            Native.RECT outer;
            Native.GetWindowRect(window, out outer);
            Rectangle client = Client(window), frame = Frame(window), work = Work(window);
            int outerWidth = outer.Right - outer.Left - client.Width + clientWidth;
            int outerHeight = outer.Bottom - outer.Top - client.Height + clientHeight;
            int visibleWidth = frame.Width - client.Width + clientWidth, visibleHeight = frame.Height - client.Height + clientHeight;
            int x = work.Left + (work.Width - visibleWidth) / 2 - (frame.Left - outer.Left);
            int y = work.Top + (work.Height - visibleHeight) / 3 - (frame.Top - outer.Top);
            Native.SetWindowPos(window, IntPtr.Zero, x, y, outerWidth, outerHeight, NoZOrder | NoActivate);
            Thread.Sleep(150);
        }
        Foreground(window);
        Rectangle placed = Client(window);
        return new Dictionary<string, object> { { "size", new[] { Math.Round(placed.Width / scale), Math.Round(placed.Height / scale) } } };
    }

    static object Tree(int pid)
    {
        IntPtr window = MainWindow(pid);
        if (window == IntPtr.Zero) return new Dictionary<string, object> { { "found", false }, { "rows", new object[0] } };
        double scale = Scale(window);
        Rectangle client = Client(window);
        List<object> rows = new List<object>();
        CacheRequest request = new CacheRequest();
        request.Add(AutomationElement.NameProperty);
        request.Add(AutomationElement.ControlTypeProperty);
        request.Add(AutomationElement.BoundingRectangleProperty);
        request.Add(AutomationElement.IsOffscreenProperty);
        request.Add(TogglePattern.ToggleStateProperty);
        request.Add(SelectionItemPattern.IsSelectedProperty);
        request.AutomationElementMode = AutomationElementMode.None;
        List<IntPtr> windows = Windows(pid);
        windows.Remove(window);
        windows.Insert(0, window);
        foreach (IntPtr each in windows)
        {
            AutomationElement root;
            try { root = AutomationElement.FromHandle(each); } catch (ElementNotAvailableException) { continue; }
            if (each == window)
            {
                using (request.Activate()) rows.Add(Row(root.GetUpdatedCache(request), client, scale, true));
            }
            using (request.Activate())
                foreach (AutomationElement element in root.FindAll(TreeScope.Descendants, Condition.TrueCondition)) rows.Add(Row(element, client, scale, false));
        }
        return new Dictionary<string, object> {
            { "found", true }, { "rows", rows },
            { "size", new[] { Math.Round(client.Width / scale), Math.Round(client.Height / scale) } },
        };
    }

    static Dictionary<string, object> Row(AutomationElement element, Rectangle client, double scale, bool isWindow)
    {
        object bounds = element.GetCachedPropertyValue(AutomationElement.BoundingRectangleProperty, true);
        System.Windows.Rect rect = bounds is System.Windows.Rect ? (System.Windows.Rect)bounds : System.Windows.Rect.Empty;
        if (isWindow) rect = new System.Windows.Rect(client.X, client.Y, client.Width, client.Height);
        bool empty = rect.IsEmpty || rect.Width <= 0 || rect.Height <= 0;
        object offscreen = element.GetCachedPropertyValue(AutomationElement.IsOffscreenProperty, true);
        object toggle = element.GetCachedPropertyValue(TogglePattern.ToggleStateProperty, true);
        object selected = element.GetCachedPropertyValue(SelectionItemPattern.IsSelectedProperty, true);
        object type = element.GetCachedPropertyValue(AutomationElement.ControlTypeProperty, true);
        object name = element.GetCachedPropertyValue(AutomationElement.NameProperty, true);
        bool showing = !empty && !(offscreen is bool && (bool)offscreen);
        return new Dictionary<string, object> {
            { "type", isWindow ? "Window" : type is ControlType ? ((ControlType)type).ProgrammaticName.Replace("ControlType.", "") : "Unknown" },
            { "label", name as string ?? "" },
            { "x", empty ? 0 : (rect.X - client.X) / scale }, { "y", empty ? 0 : (rect.Y - client.Y) / scale },
            { "w", empty ? 0 : rect.Width / scale }, { "h", empty ? 0 : rect.Height / scale },
            { "showing", showing }, { "visible", showing },
            { "on", (toggle is ToggleState && (ToggleState)toggle == ToggleState.On) || (selected is bool && (bool)selected) },
        };
    }

    static void Foreground(IntPtr window)
    {
        for (int attempt = 0; attempt < 20 && Native.GetForegroundWindow() != window; attempt++)
        {
            if (attempt > 0) Input(Key(0x12, false), Key(0x12, true));
            Native.SetForegroundWindow(window);
            Native.BringWindowToTop(window);
            Thread.Sleep(100);
        }
    }

    static void Focused(int pid, IntPtr window)
    {
        Foreground(window);
        uint owner;
        Native.GetWindowThreadProcessId(Native.GetForegroundWindow(), out owner);
        if (owner != pid) throw new DriverError("Another app has the keyboard");
    }

    static void Uncovered(int pid, IntPtr window, Point point)
    {
        for (int attempt = 0; attempt < 20; attempt++)
        {
            Native.POINT at = new Native.POINT { X = point.X, Y = point.Y };
            uint owner;
            Native.GetWindowThreadProcessId(Native.GetAncestor(Native.WindowFromPoint(at), 2), out owner);
            if (owner == pid) return;
            Foreground(window);
            Thread.Sleep(100);
        }
        throw new DriverError("Another window covers the app at " + point);
    }

    static Point Desktop(IntPtr window, ArrayList point, bool outside)
    {
        double x = Convert.ToDouble(point[0]), y = Convert.ToDouble(point[1]);
        double scale = Scale(window);
        Rectangle client = Client(window);
        if (!outside && (x < 0 || y < 0 || x * scale >= client.Width || y * scale >= client.Height))
            throw new DriverError("Point outside window: [" + x + ", " + y + "]");
        return new Point(client.X + (int)Math.Round(x * scale), client.Y + (int)Math.Round(y * scale));
    }

    static Native.INPUT Key(ushort key, bool up)
    {
        Native.INPUT input = new Native.INPUT { Type = 1 };
        input.Keyboard.Key = key;
        input.Keyboard.Flags = (up ? 0x2u : 0u) | (extended.Contains(key) ? 0x1u : 0u);
        return input;
    }

    static Native.INPUT Unicode(char unit, bool up)
    {
        Native.INPUT input = new Native.INPUT { Type = 1 };
        input.Keyboard.Scan = unit;
        input.Keyboard.Flags = 0x4u | (up ? 0x2u : 0u);
        return input;
    }

    static Native.INPUT Mouse(Point at, uint flags, int data)
    {
        int left = Native.GetSystemMetrics(76), top = Native.GetSystemMetrics(77);
        int width = Native.GetSystemMetrics(78), height = Native.GetSystemMetrics(79);
        Native.INPUT input = new Native.INPUT { Type = 0 };
        input.Mouse.X = (int)Math.Round((at.X - left) * 65535.0 / (width - 1));
        input.Mouse.Y = (int)Math.Round((at.Y - top) * 65535.0 / (height - 1));
        input.Mouse.Data = data;
        input.Mouse.Flags = flags | 0x1u | 0x8000u | 0x4000u;
        return input;
    }

    static void Input(params Native.INPUT[] inputs)
    {
        if (Native.SendInput((uint)inputs.Length, inputs, Marshal.SizeOf(typeof(Native.INPUT))) != inputs.Length)
            throw new DriverError("Windows refused the input");
    }

    static ushort VirtualKey(string name)
    {
        ushort key;
        if (keys.TryGetValue(name, out key)) return key;
        if (name.Length == 1) return (ushort)(Native.VkKeyScan(name[0]) & 0xFF);
        throw new DriverError("Unknown key " + name);
    }

    static void Send(int pid, IntPtr window, Dictionary<string, object> action)
    {
        if (action.ContainsKey("wait_ms")) { Thread.Sleep((int)Convert.ToDouble(action["wait_ms"])); return; }
        if (action.ContainsKey("key"))
        {
            Focused(pid, window);
            ushort key = VirtualKey((string)action["key"]);
            bool down = !action.ContainsKey("down") || (bool)action["down"];
            List<ushort> held = new List<ushort>();
            if (action.ContainsKey("modifiers") && action["modifiers"] != null)
                foreach (object name in (ArrayList)action["modifiers"])
                {
                    ushort modifier;
                    if (!modifiers.TryGetValue((string)name, out modifier)) throw new DriverError("Unknown modifier " + name);
                    held.Add(modifier);
                }
            List<Native.INPUT> inputs = new List<Native.INPUT>();
            if (down) { foreach (ushort modifier in held) inputs.Add(Key(modifier, false)); inputs.Add(Key(key, false)); }
            else { inputs.Add(Key(key, true)); for (int i = held.Count - 1; i >= 0; i--) inputs.Add(Key(held[i], true)); }
            Input(inputs.ToArray());
            return;
        }
        if (action.ContainsKey("text"))
        {
            Focused(pid, window);
            foreach (char unit in (string)action["text"]) { Input(Unicode(unit, false), Unicode(unit, true)); Thread.Sleep(8); }
            return;
        }
        if (!action.ContainsKey("point")) throw new DriverError("Unknown event");
        string mouse = action.ContainsKey("mouse") ? (string)action["mouse"] : null;
        bool wheel = action.ContainsKey("wheel");
        Point at = Desktop(window, (ArrayList)action["point"], mouse == "move" && !wheel);
        if (wheel)
        {
            Uncovered(pid, window, at);
            Input(Mouse(at, 0x800u, -(int)Math.Round(Convert.ToDouble(action["wheel"]) * 120)));
            return;
        }
        bool right = action.ContainsKey("button") && (string)action["button"] == "right";
        uint flags;
        switch (mouse)
        {
            case "down": flags = right ? 0x8u : 0x2u; break;
            case "up": flags = right ? 0x10u : 0x4u; break;
            case "drag": case "move": flags = 0; break;
            default: throw new DriverError("Unknown mouse event");
        }
        if (mouse == "down" || mouse == "up") Uncovered(pid, window, at);
        Input(Mouse(at, flags, 0));
    }

    static Bitmap Grab(Rectangle area)
    {
        Bitmap image = new Bitmap(area.Width, area.Height, PixelFormat.Format32bppArgb);
        using (Graphics graphics = Graphics.FromImage(image))
        {
            IntPtr target = graphics.GetHdc(), screen = Native.GetDC(IntPtr.Zero);
            try { Native.BitBlt(target, 0, 0, area.Width, area.Height, screen, area.X, area.Y, 0x00CC0020u | 0x40000000u); }
            finally { Native.ReleaseDC(IntPtr.Zero, screen); graphics.ReleaseHdc(target); }
        }
        return image;
    }

    static byte[] Pixels(Bitmap image)
    {
        BitmapData data = image.LockBits(new Rectangle(0, 0, image.Width, image.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        byte[] bytes = new byte[data.Stride * image.Height];
        Marshal.Copy(data.Scan0, bytes, 0, bytes.Length);
        image.UnlockBits(data);
        return bytes;
    }

    static void Behind(IntPtr window, Color color, Rectangle area, bool visible)
    {
        backdrop.Invoke((MethodInvoker)delegate
        {
            backdrop.BackColor = color;
            Native.SetWindowPos(backdrop.Handle, window, area.X, area.Y, area.Width, area.Height, NoActivate | (visible ? Show : Hide));
            backdrop.Refresh();
        });
        Native.DwmFlush();
        Thread.Sleep(120);
        Native.DwmFlush();
    }

    static object Capture(IntPtr window, string file, bool validate)
    {
        double scale = Scale(window);
        Rectangle client = Client(window);
        Dictionary<string, object> result = new Dictionary<string, object> {
            { "windowSize", new[] { Math.Round(client.Width / scale), Math.Round(client.Height / scale) } },
        };
        if (!validate)
        {
            using (Bitmap image = Grab(client))
            using (SHA1 sha = SHA1.Create())
                result["hash"] = BitConverter.ToString(sha.ComputeHash(Pixels(image))).Replace("-", "");
            return result;
        }
        Rectangle frame = Frame(window);
        Rectangle monitor = Screen.FromHandle(window).Bounds;
        int margin = (int)Math.Round(64 * scale);
        Rectangle area = Rectangle.Intersect(Rectangle.Inflate(frame, margin, margin), Screen.FromHandle(window).WorkingArea);
        Behind(window, Color.Black, monitor, true);
        byte[] black, white;
        using (Bitmap image = Grab(area)) black = Pixels(image);
        Behind(window, Color.White, monitor, true);
        using (Bitmap image = Grab(area)) white = Pixels(image);
        Behind(window, Color.Black, monitor, false);
        int width = area.Width, height = area.Height;
        byte[] matte = new byte[black.Length];
        for (int i = 0; i < black.Length; i += 4)
        {
            int spread = (white[i] - black[i]) + (white[i + 1] - black[i + 1]) + (white[i + 2] - black[i + 2]);
            double alpha = Math.Max(0, Math.Min(1, 1 - spread / 765.0));
            if (alpha <= 0) continue;
            for (int c = 0; c < 3; c++) matte[i + c] = (byte)Math.Min(255, Math.Round(black[i + c] / alpha));
            matte[i + 3] = (byte)Math.Round(alpha * 255);
        }
        Func<int, int, int> alphaAt = (x, y) => matte[(y * width + x) * 4 + 3];
        int edge = 0;
        for (int x = 0; x < width; x++) edge = Math.Max(edge, Math.Max(alphaAt(x, 0), alphaAt(x, height - 1)));
        for (int y = 0; y < height; y++) edge = Math.Max(edge, Math.Max(alphaAt(0, y), alphaAt(width - 1, y)));
        if (file != null)
        {
            Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(file)));
            using (Bitmap image = new Bitmap(width, height, PixelFormat.Format32bppArgb))
            {
                BitmapData data = image.LockBits(new Rectangle(0, 0, width, height), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
                Marshal.Copy(matte, 0, data.Scan0, matte.Length);
                image.UnlockBits(data);
                image.Save(file, ImageFormat.Png);
            }
        }
        result["width"] = width;
        result["height"] = height;
        result["corners"] = new[] { alphaAt(0, 0), alphaAt(width - 1, 0), alphaAt(0, height - 1), alphaAt(width - 1, height - 1) };
        result["edge"] = edge;
        result["shadowMargin"] = area.Left < frame.Left && area.Top < frame.Top && area.Right > frame.Right && area.Bottom > frame.Bottom;
        return result;
    }
}
