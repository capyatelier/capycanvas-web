import AppKit
import ApplicationServices
import CryptoKit
import ImageIO

struct DriverError: LocalizedError {
    let message: String
    init(_ message: String) { self.message = message }
    var errorDescription: String? { message }
}

struct Event: Decodable {
    let point: [Double]?
    let mouse: String?
    let button: String?
    let key: String?
    let down: Bool?
    let modifiers: [String]?
    let text: String?
    let wheel: Int32?
    let wait_ms: Double?
    let pen: Bool?
}

struct Request: Decodable {
    let op: String
    let pid: pid_t?
    let size: [Double]?
    let events: [Event]?
    let file: String?
    let validate: Bool?
}

func attribute<T>(_ node: AXUIElement, _ name: String) -> T? {
    var value: CFTypeRef?
    guard AXUIElementCopyAttributeValue(node, name as CFString, &value) == .success else { return nil }
    return value as? T
}

func bounds(_ node: AXUIElement) -> CGRect? {
    guard let position: AXValue = attribute(node, kAXPositionAttribute),
          let size: AXValue = attribute(node, kAXSizeAttribute) else { return nil }
    var point = CGPoint.zero
    var extent = CGSize.zero
    guard AXValueGetValue(position, .cgPoint, &point),
          AXValueGetValue(size, .cgSize, &extent) else { return nil }
    return CGRect(origin: point, size: extent)
}

func put(_ node: AXUIElement, _ name: String, _ value: AXValue?) throws {
    guard let wrapped = value else { throw DriverError("Cannot create \(name)") }
    let result = AXUIElementSetAttributeValue(node, name as CFString, wrapped)
    guard result == .success else { throw DriverError("Cannot set \(name): AX error \(result.rawValue)") }
}

func window(_ pid: pid_t) -> AXUIElement? {
    let app = AXUIElementCreateApplication(pid)
    AXUIElementSetMessagingTimeout(app, 2)
    if let main: AXUIElement = attribute(app, kAXMainWindowAttribute) { return main }
    let windows: [AXUIElement] = attribute(app, kAXWindowsAttribute) ?? []
    return windows.max {
        let a = bounds($0) ?? .zero, b = bounds($1) ?? .zero
        return a.width * a.height < b.width * b.height
    }
}

func windowID(_ pid: pid_t, _ frame: CGRect) throws -> CGWindowID {
    let windows = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]] ?? []
    for info in windows {
        guard info[kCGWindowOwnerPID as String] as? Int32 == pid,
              info[kCGWindowLayer as String] as? Int == 0,
              let rawBounds = info[kCGWindowBounds as String] as? [String: Any],
              let rect = CGRect(dictionaryRepresentation: rawBounds as CFDictionary),
              abs(rect.minX - frame.minX) <= 1, abs(rect.minY - frame.minY) <= 1,
              abs(rect.width - frame.width) <= 1, abs(rect.height - frame.height) <= 1,
              let number = info[kCGWindowNumber as String] as? CGWindowID else { continue }
        return number
    }
    throw DriverError("No onscreen window matches PID \(pid) and frame \(frame)")
}

func walk(_ node: AXUIElement, _ frame: CGRect, _ clip: CGRect, _ hidden: Bool, _ rows: inout [[String: Any]]) {
    let role: String = attribute(node, kAXRoleAttribute) ?? ""
    let label = [attribute(node, kAXTitleAttribute) as String?,
                 attribute(node, kAXDescriptionAttribute) as String?,
                 attribute(node, kAXPlaceholderValueAttribute) as String?,
                 attribute(node, kAXValueAttribute) as String?].compactMap { $0 }.first { !$0.isEmpty } ?? ""
    let concealed = hidden || (attribute(node, "AXHidden") as Bool? ?? false)
    let box = bounds(node)
    if let box, !label.isEmpty, box.width > 0, box.height > 0 {
        let selected: Bool = attribute(node, kAXSelectedAttribute) ?? false
        let checked: Bool = ["AXCheckBox", "AXRadioButton", "AXToggle"].contains(role) && (attribute(node, kAXValueAttribute) as Bool? ?? false)
        rows.append(["label": label, "type": role, "x": box.minX - frame.minX, "y": box.minY - frame.minY,
                     "w": box.width, "h": box.height, "on": selected || checked,
                     "showing": !concealed && clip.intersects(box), "visible": !concealed && clip.contains(box)])
    }
    let childClip = role == "AXScrollArea" ? clip.intersection(box ?? clip) : clip
    for child in attribute(node, kAXChildrenAttribute) as [AXUIElement]? ?? [] {
        walk(child, frame, childClip, concealed, &rows)
    }
}

func displayInfo() -> [[String: Any]] {
    NSScreen.screens.map {
        ["width": $0.frame.width, "height": $0.frame.height, "scale": $0.backingScaleFactor]
    }
}

func preflight() -> [String: Any] {
    ["accessibility": AXIsProcessTrusted(), "screenRecording": CGPreflightScreenCaptureAccess(),
     "postEvents": CGPreflightPostEventAccess(), "displays": displayInfo(),
     "pid": ProcessInfo.processInfo.processIdentifier,
     "executable": Bundle.main.executablePath ?? CommandLine.arguments[0]]
}

let keycodes: [String: CGKeyCode] = [
    "a": 0, "s": 1, "d": 2, "f": 3, "h": 4, "g": 5, "z": 6, "x": 7, "c": 8, "v": 9,
    "b": 11, "q": 12, "w": 13, "e": 14, "r": 15, "y": 16, "t": 17, "1": 18, "2": 19,
    "3": 20, "4": 21, "6": 22, "5": 23, "=": 24, "9": 25, "7": 26, "-": 27, "8": 28,
    "0": 29, "]": 30, "o": 31, "u": 32, "[": 33, "i": 34, "p": 35, "Enter": 36,
    "l": 37, "j": 38, "'": 39, "k": 40, ";": 41, "\\": 42, ",": 43, "/": 44, "n": 45,
    "m": 46, ".": 47, "Tab": 48, "Space": 49, "Back": 51, "Escape": 53, "Delete": 117,
    "Home": 115, "End": 119, "Left": 123, "Right": 124, "Down": 125, "Up": 126
]
let modifiers: [String: CGEventFlags] = ["command": .maskCommand, "control": .maskControl,
                                        "shift": .maskShift, "alt": .maskAlternate, "option": .maskAlternate]
let source = CGEventSource(stateID: .privateState)

func owner(at point: CGPoint) -> pid_t? {
    let windows = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]] ?? []
    for window in windows where window[kCGWindowLayer as String] as? Int == 0 {
        guard let bounds = window[kCGWindowBounds as String] as? NSDictionary,
              let rect = CGRect(dictionaryRepresentation: bounds), rect.contains(point) else { continue }
        return window[kCGWindowOwnerPID as String] as? pid_t
    }
    return nil
}

func uncovered(_ pid: pid_t, _ point: CGPoint) throws {
    for _ in 0..<20 where owner(at: point) != pid {
        NSRunningApplication(processIdentifier: pid)?.activate()
        Thread.sleep(forTimeInterval: 0.1)
    }
    guard owner(at: point) == pid else {
        throw DriverError("Another window covers the app at \(point)")
    }
}

func focused(_ pid: pid_t) throws {
    func focusedApplication() -> pid_t? {
        var value: CFTypeRef?
        guard AXUIElementCopyAttributeValue(AXUIElementCreateSystemWide(), kAXFocusedApplicationAttribute as CFString, &value) == .success,
              let app = value, CFGetTypeID(app) == AXUIElementGetTypeID() else { return nil }
        var owner: pid_t = 0
        AXUIElementGetPid(app as! AXUIElement, &owner)
        return owner
    }
    func frontWindowOwner() -> pid_t? {
        let windows = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]] ?? []
        return windows.first { $0[kCGWindowLayer as String] as? Int == 0 }?[kCGWindowOwnerPID as String] as? pid_t
    }
    func holder() -> pid_t? { focusedApplication() ?? frontWindowOwner() }
    for _ in 0..<20 where holder() != pid {
        NSRunningApplication(processIdentifier: pid)?.activate()
        Thread.sleep(forTimeInterval: 0.1)
    }
    let current = holder()
    guard current == pid else {
        let name = current.flatMap { NSRunningApplication(processIdentifier: $0)?.localizedName } ?? "no app"
        throw DriverError("Another app has the keyboard: \(name)")
    }
}

func desktop(_ point: [Double], _ frame: CGRect, outside: Bool = false) throws -> CGPoint {
    guard point.count == 2, outside || (point[0] >= 0 && point[1] >= 0 && point[0] < frame.width && point[1] < frame.height) else {
        throw DriverError("Point outside window: \(point) in \(frame.size)")
    }
    return CGPoint(x: frame.minX + point[0], y: frame.minY + point[1])
}

func send(_ pid: pid_t, _ frame: CGRect, _ events: [Event]) throws {
    let number = Int64(try windowID(pid, frame))
    for action in events {
        if let wait = action.wait_ms {
            Thread.sleep(forTimeInterval: wait / 1000)
        } else if let name = action.key {
            guard let code = keycodes[name] ?? keycodes[name.lowercased()],
                  let event = CGEvent(keyboardEventSource: source, virtualKey: code, keyDown: action.down ?? true) else {
                throw DriverError("Unknown key \(name)")
            }
            var flags: CGEventFlags = []
            for name in action.modifiers ?? [] {
                guard let flag = modifiers[name] else { throw DriverError("Unknown modifier \(name)") }
                flags.insert(flag)
            }
            event.flags = flags
            try focused(pid)
            event.post(tap: .cghidEventTap)
        } else if let text = action.text {
            try focused(pid)
            for char in text {
                let units = Array(String(char).utf16)
                let name = char == " " ? "Space" : String(char).lowercased()
                let code = keycodes[name] ?? 0
                for down in [true, false] {
                    guard let event = CGEvent(keyboardEventSource: source, virtualKey: code, keyDown: down) else {
                        throw DriverError("Cannot create keyboard event")
                    }
                    event.flags = char.isUppercase ? .maskShift : []
                    event.keyboardSetUnicodeString(stringLength: units.count, unicodeString: units)
                    event.post(tap: .cghidEventTap)
                }
            }
        } else if let point = action.point {
            let at = try desktop(point, frame, outside: action.mouse == "move" && action.wheel == nil)
            if let wheel = action.wheel {
                guard let event = CGEvent(scrollWheelEvent2Source: source, units: .line, wheelCount: 1,
                                          wheel1: -wheel, wheel2: 0, wheel3: 0) else {
                    throw DriverError("Cannot create scroll event")
                }
                try uncovered(pid, at)
                event.location = at
                event.setIntegerValueField(.mouseEventWindowUnderMousePointer, value: number)
                event.setIntegerValueField(.mouseEventWindowUnderMousePointerThatCanHandleThisEvent, value: number)
                event.post(tap: .cghidEventTap)
            } else {
                let right = action.button == "right"
                let phase: CGEventType
                switch action.mouse {
                case "down": phase = right ? .rightMouseDown : .leftMouseDown
                case "up": phase = right ? .rightMouseUp : .leftMouseUp
                case "drag": phase = right ? .rightMouseDragged : .leftMouseDragged
                case "move": phase = .mouseMoved
                default: throw DriverError("Unknown mouse event")
                }
                if [.leftMouseDown, .leftMouseUp, .rightMouseDown, .rightMouseUp].contains(phase) { try uncovered(pid, at) }
                guard let event = CGEvent(mouseEventSource: source, mouseType: phase, mouseCursorPosition: at,
                                          mouseButton: right ? .right : .left) else {
                    throw DriverError("Cannot create mouse event")
                }
                event.setIntegerValueField(.mouseEventClickState, value: 1)
                let pressing = [.leftMouseDown, .leftMouseDragged, .rightMouseDown, .rightMouseDragged].contains(phase)
                event.setDoubleValueField(.mouseEventPressure, value: pressing ? 1 : 0)
                if action.pen == true {
                    event.setIntegerValueField(.mouseEventSubtype, value: Int64(CGEventMouseSubtype.tabletPoint.rawValue))
                    event.setDoubleValueField(.mouseEventPressure, value: pressing ? 0.6 : 0)
                    event.setDoubleValueField(.tabletEventPointPressure, value: pressing ? 0.6 : 0)
                    event.setDoubleValueField(.tabletEventTiltX, value: 0)
                    event.setDoubleValueField(.tabletEventTiltY, value: 0)
                }
                event.setIntegerValueField(.mouseEventWindowUnderMousePointer, value: number)
                event.setIntegerValueField(.mouseEventWindowUnderMousePointerThatCanHandleThisEvent, value: number)
                event.post(tap: .cghidEventTap)
            }
        } else {
            throw DriverError("Unknown event")
        }
    }
}

func capture(_ pid: pid_t, _ frame: CGRect, _ file: String, _ validate: Bool) throws -> [String: Any] {
    let id = try windowID(pid, frame)
    let process = Process()
    process.executableURL = URL(fileURLWithPath: "/usr/sbin/screencapture")
    process.arguments = ["-x", "-t", "png", "-l", String(id), file]
    process.standardOutput = FileHandle.standardError
    try process.run()
    process.waitUntilExit()
    guard process.terminationStatus == 0,
          let imageSource = CGImageSourceCreateWithURL(URL(fileURLWithPath: file) as CFURL, nil),
          let image = CGImageSourceCreateImageAtIndex(imageSource, 0, nil),
          let data = image.dataProvider?.data else {
        throw DriverError("Window capture failed for ID \(id)")
    }
    let hash = SHA256.hash(data: data as Data).map { String(format: "%02x", $0) }.joined()
    var result: [String: Any] = ["hash": hash, "window": id, "width": image.width, "height": image.height,
                                 "windowSize": [frame.width, frame.height]]
    if validate {
        let width = image.width, height = image.height
        guard let context = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4,
                                      space: CGColorSpaceCreateDeviceRGB(),
                                      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue | CGBitmapInfo.byteOrder32Big.rawValue),
              let bytes = context.data?.assumingMemoryBound(to: UInt8.self) else {
            throw DriverError("Cannot inspect capture alpha")
        }
        context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
        let alpha = { (x: Int, y: Int) in Int(bytes[(y * width + x) * 4 + 3]) }
        let corners = [alpha(0, 0), alpha(width - 1, 0), alpha(0, height - 1), alpha(width - 1, height - 1)]
        let horizontal = (0..<width).map { max(alpha($0, 0), alpha($0, height - 1)) }.max() ?? 0
        let vertical = (0..<height).map { max(alpha(0, $0), alpha(width - 1, $0)) }.max() ?? 0
        result["corners"] = corners
        result["edge"] = max(horizontal, vertical)
        result["shadowMargin"] = width > Int(frame.width * 2) && height > Int(frame.height * 2)
    }
    return result
}

func handle(_ request: Request) throws -> [String: Any] {
    if request.op == "preflight" { return preflight() }
    guard AXIsProcessTrusted() else { throw DriverError("Accessibility permission is missing for this driver") }
    guard let pid = request.pid else { throw DriverError("Missing app PID") }
    guard let window = window(pid), let frame = bounds(window), !frame.isEmpty else {
        if request.op == "tree" { return ["found": false, "rows": []] }
        throw DriverError("No accessibility window for PID \(pid)")
    }
    switch request.op {
    case "tree":
        var rows: [[String: Any]] = []
        walk(window, frame, frame, false, &rows)
        return ["found": true, "rows": rows, "size": [frame.width, frame.height]]
    case "place":
        guard let size = request.size, size.count == 2,
              let screen = NSScreen.screens.first, screen.frame.width == 1440, screen.frame.height == 900,
              screen.backingScaleFactor == 2 else { throw DriverError("Expected a 1440 × 900 point Retina display") }
        var extent = CGSize(width: size[0], height: size[1])
        let display = CGDisplayBounds(CGMainDisplayID())
        var position = CGPoint(x: display.midX - extent.width / 2, y: display.midY - extent.height / 2)
        try put(window, kAXSizeAttribute, AXValueCreate(.cgSize, &extent))
        try put(window, kAXPositionAttribute, AXValueCreate(.cgPoint, &position))
        AXUIElementSetAttributeValue(AXUIElementCreateApplication(pid), kAXFrontmostAttribute as CFString, kCFBooleanTrue)
        AXUIElementSetAttributeValue(window, kAXMainAttribute as CFString, kCFBooleanTrue)
        return [:]
    case "input":
        guard CGPreflightPostEventAccess() else { throw DriverError("Post Events permission is missing for this driver") }
        try send(pid, frame, request.events ?? [])
        return [:]
    case "capture":
        guard CGPreflightScreenCaptureAccess(), let file = request.file else {
            throw DriverError("Screen Recording permission or capture path is missing")
        }
        return try capture(pid, frame, file, request.validate ?? false)
    default:
        throw DriverError("Unknown request \(request.op)")
    }
}

while let line = readLine() {
    let result: [String: Any]
    do {
        result = try handle(JSONDecoder().decode(Request.self, from: Data(line.utf8)))
    } catch {
        result = ["error": error.localizedDescription]
    }
    do {
        let data = try JSONSerialization.data(withJSONObject: result, options: [.sortedKeys])
        print(String(decoding: data, as: UTF8.self))
    } catch {
        print("{\"error\":\"Cannot encode response\"}")
    }
    fflush(stdout)
}
