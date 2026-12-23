import XCTest
import UIKit
import CoreFoundation

private struct CaptureError: LocalizedError {
    let detail: String
    var errorDescription: String? { detail }
}

private enum Choice {
    case first, last, largest, smallest, top, index(Int)

    init(_ value: Any?) throws {
        guard let value else { self = .first; return }
        if let numeric = value as? NSNumber, CFGetTypeID(numeric) != CFBooleanGetTypeID(),
           let index = value as? Int, index >= 0, Double(index) == numeric.doubleValue {
            self = .index(index)
            return
        }
        switch value as? String {
        case "first": self = .first
        case "last": self = .last
        case "largest": self = .largest
        case "smallest": self = .smallest
        case "top": self = .top
        default: throw CaptureError(detail: "Invalid choose: \(value)")
        }
    }

    @MainActor func select(_ elements: [XCUIElement]) -> XCUIElement? {
        switch self {
        case .first: return elements.first
        case .last: return elements.last
        case .index(let index): return elements.indices.contains(index) ? elements[index] : nil
        case .largest, .smallest, .top:
            let measured = elements.map { element in
                let frame = element.frame
                let area = frame.width * frame.height
                let rank: CGFloat
                switch self {
                case .largest: rank = -area
                case .smallest: rank = area
                default: rank = frame.minY
                }
                return (element, rank.isFinite ? rank : .infinity)
            }
            return measured.min { $0.1 < $1.1 }?.0
        }
    }
}

private struct TreeRow: Codable {
    let type: String
    let typeID: UInt
    let identifier: String
    let label: String
    let value: String?
    let frame: [String: Double?]
    let enabled: Bool
}

final class CaptureTests: XCTestCase {
    private var app: XCUIApplication!
    private var destination: URL!
    private var context = "setup"
    private var orientation: UIDeviceOrientation = .portrait
    private var fileApp: XCUIApplication { XCUIApplication(bundleIdentifier: "com.apple.DocumentsApp") }

    @MainActor func testCapture() throws {
        continueAfterFailure = false
        let configText = try XCTUnwrap(ProcessInfo.processInfo.environment["CAPTURE_CONFIG"])
        let config = try XCTUnwrap(JSONSerialization.jsonObject(with: Data(configText.utf8)) as? [String: Any])
        destination = try FileManager.default.url(for: .documentDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
            .appendingPathComponent(try safeName(config["capture_dir"] as? String ?? "captures"), isDirectory: true)
        try FileManager.default.createDirectory(at: destination, withIntermediateDirectories: true)
        app = XCUIApplication(bundleIdentifier: try string(config, "bundle"))
        orientation = try string(config, "orientation") == "landscape" ? .landscapeLeft : .portrait
        XCUIDevice.shared.orientation = orientation
        app.launchEnvironment = ["CAPY_STORAGE_DIR": try string(config, "storage"), "CAPY_CAPTURE_LANGUAGE_KEY": "1"]
        app.launchArguments = ["-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        addTeardownBlock { [weak self] in
            await MainActor.run {
                guard let self, (self.testRun?.failureCount ?? 0) > 0 else { return }
                if !FileManager.default.fileExists(atPath: self.destination.appendingPathComponent("failure.png").path) {
                    try? self.write(Data("\(self.context): XCTest recorded a failure\n".utf8), name: "failure.txt")
                    try? self.shot("failure")
                    try? self.tree("failure")
                }
            }
        }
        do {
            if app.state == .notRunning { app.launch() } else { app.activate() }
            XCUIDevice.shared.orientation = orientation
            try awaitCondition("app in foreground", timeout: 60) { self.app.state == .runningForeground }
            try awaitCondition("full-screen app", timeout: 20) { self.fullScreen(try self.image()) }
            if let names = config["files"] as? [String], !names.isEmpty {
                let folder = try string(config, "folder")
                if config["folder_mode"] as? String == "link" {
                    if config["reuse_link"] as? Bool == true {
                        try verifyLinkedGallery(folder:folder, files:names)
                    } else { try linkGallery(folder: folder, files: names) }
                } else {
                    try prepareGallery(folder: folder, files: names)
                    if let times = config["sample_times"] as? [String: Double] {
                        try orderImportedFiles(folder:folder, files:names, storage:try string(config,"storage"), times:times)
                    }
                }
                try tree("setup-gallery")
            }
            try write(Data("ok\n".utf8), name: "setup-complete.txt")
            let steps = try XCTUnwrap(config["steps"] as? [[String: Any]])
            try runSteps(steps, prefix: "")
            try write(Data("ok\n".utf8), name: "success.txt")
        } catch {
            print("CAPTURE FAILED \(context): \(error.localizedDescription)")
            try? write(Data("\(context): \(error.localizedDescription)\n".utf8), name: "failure.txt")
            try? shot("failure")
            try? tree("failure")
            XCTFail("\(context): \(error.localizedDescription)")
        }
    }

    @MainActor private func runSteps(_ steps: [[String: Any]], prefix: String) throws {
        for (index, step) in steps.enumerated() {
            context = "\(prefix)step-\(index + 1)"
            print("CAPTURE \(context): \(step)")
            try execute(step)
        }
    }

    private func string(_ dict: [String: Any], _ key: String) throws -> String {
        guard let text = dict[key] as? String, !text.isEmpty else { throw CaptureError(detail: "Expected nonempty \(key)") }
        return text
    }

    private func number(_ dict: [String: Any], _ key: String, default fallback: Double, allowZero: Bool = false) throws -> Double {
        guard let value = dict[key] else { return fallback }
        guard let n = value as? Double, n.isFinite, allowZero ? n >= 0 : n > 0 else { throw CaptureError(detail: "Invalid \(key)") }
        return n
    }

    private func point(_ value: Any?) throws -> CGPoint {
        guard let values = value as? [Double], values.count == 2, values.allSatisfy({ $0.isFinite }) else {
            throw CaptureError(detail: "Expected [x, y] in screen points")
        }
        return CGPoint(x: values[0], y: values[1])
    }

    private func safeName(_ name: String) throws -> String {
        guard !name.isEmpty, name != ".", name != "..", !name.contains("/"), !name.contains("\\") else {
            throw CaptureError(detail: "Invalid output name: \(name)")
        }
        return name
    }

    private func write(_ data: Data, name: String) throws {
        try data.write(to: destination.appendingPathComponent(try safeName(name)), options: .atomic)
    }

    @MainActor private func awaitCondition(_ description: String, timeout: Double, _ predicate: () throws -> Bool) throws {
        let deadline = Date().addingTimeInterval(timeout)
        repeat {
            if try predicate() { return }
            RunLoop.current.run(until: Date().addingTimeInterval(0.2))
        } while Date() < deadline
        throw CaptureError(detail: "Timed out waiting for \(description) (\(timeout)s)")
    }

    @MainActor private func activeApps() -> [XCUIApplication] {
        var apps = [app!]
        if fileApp.state == .runningForeground { apps.append(fileApp) }
        return apps
    }

    @MainActor private func matches(_ regex: String) throws -> [XCUIElement] {
        _ = try NSRegularExpression(pattern: regex)
        let search = "(?s).*(?:\(regex)).*"
        let predicate = NSPredicate(format: "label MATCHES %@ OR (label == '' AND identifier MATCHES %@)", search, search)
        return activeApps().flatMap { $0.descendants(matching: .any).matching(predicate).allElementsBoundByIndex }
    }

    @MainActor private func find(_ regex: String, timeout: Double = 20, hittable: Bool = false, choice: Choice = .first, frameTarget: Bool = false) throws -> XCUIElement {
        var found: XCUIElement?
        try awaitCondition(regex, timeout: timeout) {
            let matches = try self.matches(regex).filter { $0.exists }
            if frameTarget {
                let screen = self.app.frame
                let framed = matches.filter { element in
                    let frame = element.frame
                    return !frame.isEmpty && screen.contains(CGPoint(x:frame.midX,y:frame.midY))
                }
                if hittable, case .first = choice {
                    found = choice.select(framed.filter { $0.isHittable }) ?? choice.select(framed)
                } else { found = choice.select(framed) }
            } else {
                found = choice.select(matches.filter { !hittable || $0.isHittable })
            }
            return found != nil
        }
        return found!
    }

    @MainActor private func visible(_ regex: String) throws -> XCUIElement? {
        try matches(regex).first { $0.exists && $0.isHittable }
    }

    @MainActor private func tap(_ regex: String, timeout: Double = 20, choice: Choice = .first) throws {
        let element = try find(regex, timeout: timeout, hittable: true, choice: choice, frameTarget: true)
        if element.identifier.hasPrefix("gallery-item-") {
            let frame = element.frame
            let x = Double(frame.midX), y = Double(frame.minY+frame.height*0.35)
            try touches([[[0, x, y], [0.12, x, y]]])
        } else if element.isHittable { element.tap() }
        else {
            let frame = element.frame
            try coordinate(CGPoint(x:frame.midX,y:frame.midY)).tap()
        }
    }

    @MainActor private func coordinate(_ point: CGPoint) throws -> XCUICoordinate {
        let frame = app.frame
        guard frame.contains(point) else { throw CaptureError(detail: "Point \(point) outside app frame \(frame)") }
        return app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: point.x-frame.minX, dy: point.y-frame.minY))
    }

    private func path(from a: CGPoint, to b: CGPoint, hold: Double, duration: Double) -> [[Double]] {
        var samples = [[0, Double(a.x), Double(a.y)]]
        if hold > 0 { samples.append([hold, Double(a.x), Double(a.y)]) }
        let count = max(2, Int(ceil(duration * 60)))
        for index in 1...count {
            let t = Double(index) / Double(count)
            samples.append([hold + duration*t, Double(a.x)+(Double(b.x-a.x)*t), Double(a.y)+(Double(b.y-a.y)*t)])
        }
        return samples
    }

    @MainActor private func touches(_ paths: [[[Double]]]) throws {
        let frame = app.frame
        for p in paths.flatMap({ $0 }) {
            guard frame.contains(CGPoint(x: p[1], y: p[2])) else { throw CaptureError(detail: "Touch outside screen: \(p)") }
        }
        let eventFrame = CGRect(origin: .zero, size: orientation.isLandscape
                                ? CGSize(width:frame.height,height:frame.width) : frame.size)
        let contacts = paths.map { contact in contact.map { p in
            let x = p[1]-frame.minX, y = p[2]-frame.minY
            let position = orientation == .landscapeLeft ? CGPoint(x:frame.height-y,y:x) : CGPoint(x:x,y:y)
            return [NSNumber(value: p[0]), NSNumber(value: position.x/eventFrame.width), NSNumber(value: position.y/eventFrame.height)]
        }}
        let done = expectation(description: "touch synthesis")
        var eventError: Error?
        ReplayTouches(app!, contacts, eventFrame) { error in
            eventError = error
            done.fulfill()
        }
        wait(for: [done], timeout: 20)
        if let eventError { throw eventError }
    }

    @MainActor private func execute(_ step: [String: Any]) throws {
        let operators = ["tap", "longPress", "tapAt", "tapOutside", "drag", "swipe", "stroke", "polygon", "reveal", "ifHas", "pinch", "pan", "twoFingerPan", "type", "key", "wait", "gone", "still", "shot", "tree"]
        let selected = operators.filter { step[$0] != nil }
        guard selected.count == 1, let op = selected.first else { throw CaptureError(detail: "Expected exactly one step operator") }
        let timeout = try number(step, "timeout", default: 20)
        let choice = try Choice(step["choose"])
        switch op {
        case "tap": try tap(string(step, op), timeout: timeout, choice: choice)
        case "longPress":
            let rim = step["rim"] as? Bool == true
            let element = try find(string(step, op), timeout: timeout, choice: choice, frameTarget: true)
            let duration = try number(step, "seconds", default: 0.8)
            let frame = element.frame
            try coordinate(CGPoint(x:frame.midX,y:rim ? frame.minY+5 : frame.midY)).press(forDuration:duration)
        case "tapAt": try coordinate(point(step[op])).tap()
        case "tapOutside": try tapOutside(string(step, op), timeout: timeout)
        case "drag":
            let start: CGPoint
            if step[op] is String {
                let frame = try find(string(step, op), timeout: timeout, choice: choice, frameTarget: true).frame
                start = CGPoint(x: frame.midX, y: frame.midY)
            } else { start = try point(step[op]) }
            try touches([path(from: start, to: point(step["to"]), hold: number(step, "hold", default: 0.5, allowZero: true), duration: number(step, "seconds", default: 0.6))])
        case "swipe", "stroke":
            guard let p = step[op] as? [Double], p.count == 4, p.allSatisfy({ $0.isFinite }) else { throw CaptureError(detail: "Expected [x1, y1, x2, y2]") }
            let duration = op == "stroke" ? 0.3 : try number(step,"seconds",default:0.3)
            try touches([path(from: CGPoint(x:p[0], y:p[1]), to: CGPoint(x:p[2], y:p[3]), hold: 0, duration: duration)])
        case "polygon":
            guard let corners = step[op] as? [[Double]], corners.count >= 3 else { throw CaptureError(detail: "Expected at least three polygon corners") }
            var vertices = try corners.map { try point($0) }
            if vertices.last == vertices.first { vertices.removeLast() }
            guard vertices.count >= 3 else { throw CaptureError(detail: "Expected at least three polygon corners") }
            var samples = [[0, Double(vertices[0].x), Double(vertices[0].y)]]
            for index in vertices.indices {
                let a = vertices[index], b = vertices[(index+1)%vertices.count]
                for move in 1...12 {
                    let t = Double(move)/12
                    let elapsed = 1.2*Double(index*12+move)/Double(vertices.count*12)
                    samples.append([elapsed, a.x+(b.x-a.x)*t, a.y+(b.y-a.y)*t])
                }
            }
            try touches([samples])
        case "ifHas":
            let regex = try string(step, op)
            let branch = try matches(regex).contains { $0.exists } ? "then" : "else"
            guard let steps = step[branch] as? [[String: Any]] else { throw CaptureError(detail: "Expected \(branch) steps array") }
            try runSteps(steps, prefix: context+"."+branch+".")
        case "reveal": try reveal(string(step, op), near: step["near"] == nil ? nil : string(step, "near"), timeout: timeout)
        case "pinch":
            let center = try point(step[op]); let scale = try number(step, "scale", default: 1.5)
            let frame = app.frame
            let edge = min(center.x-frame.minX, frame.maxX-center.x)
            let radius = min(100, edge*0.8/max(1,scale))
            guard radius > 8 else { throw CaptureError(detail: "Pinch center/scale leaves insufficient room for two touches") }
            let duration = try number(step,"seconds",default:0.6)
            try touches([-1.0, 1.0].map { sign in
                path(from: CGPoint(x: center.x+sign*radius, y:center.y), to: CGPoint(x:center.x+sign*radius*scale, y:center.y), hold: 0.1, duration: duration)
            })
        case "pan", "twoFingerPan":
            let start = try point(step[op]), end = try point(step["to"])
            let duration = try number(step,"seconds",default:0.6)
            try touches([-24.0,24.0].map { dx in path(from: CGPoint(x:start.x+dx,y:start.y), to: CGPoint(x:end.x+dx,y:end.y), hold:0.1,duration:duration) })
        case "type":
            let text = try string(step, op)
            let done = expectation(description: "text synthesis")
            var eventError: Error?
            ReplayText(app!, text) { error in
                eventError = error
                done.fulfill()
            }
            wait(for:[done], timeout:30)
            if let eventError { throw eventError }
        case "key":
            let key = try string(step, op)
            let names: [String: XCUIElement.KeyModifierFlags] = ["command":.command,"shift":.shift,"option":.option,"alt":.option,"control":.control,"function":.function,"capsLock":.capsLock]
            var flags: XCUIElement.KeyModifierFlags = []
            for name in step["modifiers"] as? [String] ?? [] {
                guard let flag = names[name] else { throw CaptureError(detail: "Unknown key modifier: \(name)") }
                flags.insert(flag)
            }
            let special: [String:String] = ["return":XCUIKeyboardKey.return.rawValue,"escape":XCUIKeyboardKey.escape.rawValue,"tab":XCUIKeyboardKey.tab.rawValue,"delete":XCUIKeyboardKey.delete.rawValue,"left":XCUIKeyboardKey.leftArrow.rawValue,"right":XCUIKeyboardKey.rightArrow.rawValue,"up":XCUIKeyboardKey.upArrow.rawValue,"down":XCUIKeyboardKey.downArrow.rawValue]
            app.typeKey(special[key] ?? key, modifierFlags: flags)
        case "wait": _ = try find(string(step, op), timeout: timeout, choice: choice)
        case "gone":
            let regex = try string(step, op)
            try awaitCondition("gone: \(regex)",timeout:timeout) { try self.matches(regex).allSatisfy { !$0.exists } }
        case "still":
            guard step[op] as? Bool == true else { throw CaptureError(detail: "still must be true") }
            try still(timeout: timeout)
        case "shot": try shot(string(step, op))
        case "tree": try tree(string(step, op))
        default: throw CaptureError(detail: "Unknown step: \(op)")
        }
    }

    @MainActor private func fullyVisible(_ expression: NSRegularExpression, screen: CGRect) throws -> Bool {
        @MainActor func contains(_ node: any XCUIElementSnapshot, ancestors: [CGRect], siblings: [any XCUIElementSnapshot]) -> Bool {
            let frame = node.frame
            let label = node.label.isEmpty ? node.identifier : node.label
            let range = NSRange(label.startIndex..<label.endIndex, in:label)
            if !frame.isEmpty, screen.contains(frame), expression.firstMatch(in:label, range:range) != nil {
                let onBoundary = ancestors.contains { parent in
                    parent.height > frame.height+1 && (abs(frame.minY-parent.minY) < 1 || abs(frame.maxY-parent.maxY) < 1)
                }
                let shorterThanPeer = siblings.contains { peer in
                    peer.elementType == node.elementType && abs(peer.frame.width-frame.width) < 1 && peer.frame.height > frame.height+1
                }
                if !onBoundary || !shorterThanPeer { return true }
            }
            let children = node.children
            return children.contains { contains($0, ancestors:ancestors+[frame], siblings:children) }
        }
        for target in activeApps() {
            if contains(try target.snapshot(), ancestors:[screen], siblings:[]) { return true }
        }
        return false
    }

    @MainActor private func tapOutside(_ regex: String, timeout: Double) throws {
        let expression = try NSRegularExpression(pattern: regex)
        let screen = app.frame
        var popup: CGRect?
        var controls: [CGRect] = []
        @MainActor func visit(_ node: any XCUIElementSnapshot, ancestors: [CGRect]) {
            let frame = node.frame
            let label = node.label.isEmpty ? node.identifier : node.label
            if popup == nil, expression.firstMatch(in: label, range: NSRange(label.startIndex..<label.endIndex, in: label)) != nil {
                popup = ancestors.last { $0.contains(frame) && $0.width < screen.width && $0.height < screen.height } ?? frame
            }
            if !frame.isEmpty, frame.width < screen.width || frame.height < screen.height { controls.append(frame) }
            for child in node.children { visit(child, ancestors: ancestors + [frame]) }
        }
        visit(try app.snapshot(), ancestors: [])
        guard let popup else { throw CaptureError(detail: "No open popup matches \(regex)") }
        let gap = { (p: CGPoint) -> CGFloat in
            let dx = max(popup.minX - p.x, 0, p.x - popup.maxX), dy = max(popup.minY - p.y, 0, p.y - popup.maxY)
            return (dx*dx + dy*dy).squareRoot()
        }
        let margin: CGFloat = 48
        let spots = stride(from: screen.minX + margin, through: screen.maxX - margin, by: 16).flatMap { x in
            stride(from: screen.minY + margin, through: screen.maxY - margin, by: 16).map { CGPoint(x: x, y: $0) }
        }
        guard let spot = spots.filter({ p in gap(p) >= 60 && !controls.contains { $0.insetBy(dx: -24, dy: -24).contains(p) } })
            .min(by: { gap($0) < gap($1) }) else { throw CaptureError(detail: "No empty canvas outside \(regex)") }
        try coordinate(spot).tap()
        try awaitCondition("closed: \(regex)", timeout: timeout) { try self.matches(regex).allSatisfy { !$0.exists } }
    }

    @MainActor private func reveal(_ regex: String, near: String?, timeout: Double) throws {
        let expression = try NSRegularExpression(pattern:regex)
        for attempt in 0...20 {
            let screen = app.frame
            if try fullyVisible(expression, screen:screen) { return }
            if attempt == 20 { break }
            let length: CGFloat = near == nil ? screen.height*0.35 : min(120, screen.height-2)
            var center = CGPoint(x:screen.midX, y:screen.minY+screen.height*0.6)
            if let near {
                let frame = try find(near, timeout: timeout).frame.intersection(screen)
                guard !frame.isEmpty else { throw CaptureError(detail: "Reveal anchor is off-screen: \(near)") }
                center = CGPoint(x:frame.midX,y:frame.midY)
            }
            center.y = min(screen.maxY-length/2-1, max(screen.minY+length/2+1, center.y))
            let end = CGPoint(x:center.x,y:center.y-length/2)
            try touches([path(from:CGPoint(x:center.x,y:center.y+length/2), to:end, hold:0,duration:0.5) + [[0.7, Double(end.x), Double(end.y)]]])
            try still(timeout: timeout)
        }
        throw CaptureError(detail: "Couldn't reveal \(regex) after 20 swipes")
    }

    @MainActor private func image() throws -> UIImage {
        let source = XCUIScreen.main.screenshot().image
        guard let raw = source.cgImage else { throw CaptureError(detail:"Screenshot has no pixels") }
        var rotation = source.imageOrientation
        if rotation == .up && raw.width < raw.height && orientation.isLandscape { rotation = .left }
        if rotation == .up { return source }
        let oriented = UIImage(cgImage: raw, scale: 1, orientation: rotation)
        let format = UIGraphicsImageRendererFormat(); format.scale = 1; format.opaque = true
        return UIGraphicsImageRenderer(size: oriented.size, format: format).image { _ in
            oriented.draw(in: CGRect(origin: .zero, size: oriented.size))
        }
    }

    @MainActor private func still(timeout: Double) throws {
        var previous: Data?
        var consecutive = 0
        var stableSince = Date()
        try awaitCondition("unchanged full-screen pixels for one second", timeout: timeout) {
            let frame = try self.image()
            guard let data = frame.cgImage?.dataProvider?.data else { throw CaptureError(detail: "Cannot read screenshot pixels") }
            let pixels = data as Data
            if previous == pixels { consecutive += 1 }
            else { consecutive = 0; stableSince = Date() }
            previous = pixels
            return consecutive >= 2 && Date().timeIntervalSince(stableSince) >= 1
        }
    }

    @MainActor private func fullScreen(_ image: UIImage) -> Bool {
        guard let pixels = image.cgImage else { return false }
        let scale = UIScreen.main.scale
        return abs(app.frame.width - CGFloat(pixels.width)/scale) < 2
            && abs(app.frame.height - CGFloat(pixels.height)/scale) < 2
    }

    @MainActor private func shot(_ name: String) throws {
        let frame = try image()
        guard name == "failure" || fullScreen(frame) else {
            throw CaptureError(detail: "App is not full-screen: \(app.frame)")
        }
        guard let data = frame.pngData() else { throw CaptureError(detail: "Unable to encode PNG") }
        try write(data, name: "\(name).png")
        let attachment = XCTAttachment(data: data, uniformTypeIdentifier: "public.png")
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }

    private func finite(_ value: CGFloat) -> Double? { value.isFinite ? Double(value) : nil }

    @MainActor private func row(_ element: any XCUIElementSnapshot) -> TreeRow {
        let frame = element.frame
        return TreeRow(type: String(describing: element.elementType), typeID: element.elementType.rawValue,
                       identifier: element.identifier, label: element.label, value: element.value.map { String(describing: $0) },
                       frame: ["x": finite(frame.minX), "y": finite(frame.minY), "width": finite(frame.width), "height": finite(frame.height)], enabled: element.isEnabled)
    }

    @MainActor private func tree(_ name: String) throws {
        var rows: [TreeRow] = []
        func collect(_ snapshot: any XCUIElementSnapshot) {
            rows.append(row(snapshot))
            for child in snapshot.children { collect(child) }
        }
        for target in activeApps() { collect(try target.snapshot()) }
        let encoder = JSONEncoder(); encoder.outputFormatting = [.prettyPrinted,.sortedKeys]
        try write(encoder.encode(rows), name: "\(name).json")
    }

    @MainActor private func popupFrame(near anchor: CGRect, excluding previous: CGRect? = nil) throws -> CGRect {
        var found: CGRect?
        try awaitCondition("rendered gallery popup", timeout: 10) {
            var candidates: [CGRect] = []
            func collect(_ node: any XCUIElementSnapshot) {
                let frame = node.frame
                if node.elementType == .other && node.identifier.isEmpty && ["", "More", "Import"].contains(node.label) &&
                    frame.width >= 60 && frame.height >= 45 && frame.width < min(380, self.app.frame.width*0.9) &&
                    frame.height < 240 && frame != previous && frame.intersects(anchor.insetBy(dx: -250, dy: -140)) {
                    candidates.append(frame)
                }
                for child in node.children { collect(child) }
            }
            collect(try self.app.snapshot())
            found = candidates.last
            return found != nil
        }
        return found!
    }

    @MainActor private func popupRow(_ frame: CGRect, index: Int, count: Int) throws -> CGPoint {
        let point = CGPoint(x: frame.midX, y: frame.minY+frame.height*(CGFloat(index)+0.5)/CGFloat(count))
        try coordinate(point).tap()
        return point
    }

    @MainActor private func pickerDirectory(_ name: String) throws -> CGRect? {
        let escaped = NSRegularExpression.escapedPattern(for:name)
        let source = "^\(escaped)(?:, (?!Actions Menu).*)?$"
        let title = "^\(escaped), Actions Menu$"
        let local = "^On My (?:iPhone|iPad)$"
        let provider = "^Capy GPU(?:, (?!Actions Menu).*)?$"
        let intro = app.descendants(matching: .any).matching(identifier: "UIContinuousPathIntroductionView").firstMatch
        var opened = false
        var confirmation: CGRect?
        for _ in 0..<8 {
            try awaitCondition("Files picker navigation", timeout:90) {
                if intro.exists { return true }
                return !(try self.matches("(?:\(source))|(?:\(title))|(?:\(local))|(?:\(provider))|(?:^Browse$)")).isEmpty
            }
            if let open = try matches("^Open$").first(where: { $0.exists && !$0.frame.isEmpty && self.app.frame.contains($0.frame) }) { confirmation = open.frame }
            if intro.exists {
                let next = try find("^Continue$",timeout:10)
                let frame = next.frame
                try coordinate(CGPoint(x:frame.midX,y:frame.midY)).tap()
                try awaitCondition("keyboard introduction dismissed",timeout:20) { !intro.exists }
            } else if !(try matches(title)).isEmpty || app.navigationBars.matching(NSPredicate(format:"label == %@",name)).firstMatch.exists {
                return confirmation
            } else if let tile = try visible(source) {
                tile.tap()
                opened = true
                break
            } else if let tile = try visible(provider) { tile.tap() }
            else if let location = try visible(local) { location.tap() }
            else {
                let browse = app.buttons.matching(NSPredicate(format: "label == %@", "Browse")).firstMatch
                guard browse.waitForExistence(timeout:20) else { throw CaptureError(detail: "Files Browse tab missing") }
                let frame = browse.frame
                try coordinate(CGPoint(x:frame.midX,y:frame.midY)).tap()
            }
            try still(timeout:30)
        }
        guard opened else { throw CaptureError(detail: "Couldn't open \(name) in Files") }
        try still(timeout:30)
        if let open = try matches("^Open$").first(where: { $0.exists && !$0.frame.isEmpty && self.app.frame.contains($0.frame) }) { confirmation = open.frame }
        return confirmation
    }

    @MainActor private func linkGallery(folder: String, files: [String]) throws {
        context = "link-gallery-sidebar"
        let gallery = app.descendants(matching:.any).matching(identifier:"gallery-screen").firstMatch
        guard gallery.waitForExistence(timeout:60) else { throw CaptureError(detail:"Gallery did not appear") }
        try still(timeout:30)
        let add = app.buttons.matching(identifier:"gallery-sidebar-add-folder").firstMatch
        if UIDevice.current.userInterfaceIdiom == .phone {
            let frame = app.frame
            try coordinate(CGPoint(x:frame.midX,y:frame.minY+frame.height*0.86)).tap()
            try still(timeout:30)
            let capy = app.buttons.matching(identifier:"gallery-capy").firstMatch
            guard capy.exists else { throw CaptureError(detail:"Gallery sidebar control missing") }
            for attempt in 1...3 {
                if add.exists && add.isHittable { break }
                let f = capy.frame
                try touches([[[0,f.midX,f.midY],[0.12,f.midX,f.midY]]])
                if add.waitForExistence(timeout:5) { break }
                guard attempt < 3, gallery.label == "Capy Canvas" else { throw CaptureError(detail:"Gallery sidebar did not open") }
                print("CAPTURE setup: sidebar contact \(attempt) left the root unchanged")
            }
        }
        guard add.waitForExistence(timeout:20) else { throw CaptureError(detail:"Add folder control missing") }
        add.tap()
        try still(timeout:30)
        context = "link-folder-picker"
        let confirmation = try pickerDirectory(folder)
        context = "link-confirm-folder"
        let open = try matches("^Open$").first(where: { $0.exists && !$0.frame.isEmpty && self.app.frame.contains($0.frame) })
        if let frame = open?.frame ?? confirmation {
            try coordinate(CGPoint(x:frame.midX,y:frame.midY)).tap()
        } else {
            let screen = app.frame
            guard orientation == .landscapeLeft, screen.width == 1376, screen.height == 1032 else {
                throw CaptureError(detail:"Files did not expose the folder confirmation control")
            }
            try coordinate(CGPoint(x:1037,y:229)).tap()
        }
        try verifyLinkedGallery(folder:folder, files:files)
    }

    @MainActor private func verifyLinkedGallery(folder: String, files: [String]) throws {
        context = "link-verify-originals"
        let gallery = app.descendants(matching:.any).matching(identifier:"gallery-screen").firstMatch
        try awaitCondition("linked folder \(folder)",timeout:60) { gallery.exists && gallery.label == folder }
        let drawings = files.filter { ($0 as NSString).pathExtension.lowercased() == "capy" }
        let labels = drawings.map { ($0 as NSString).deletingPathExtension } + files.filter { !drawings.contains($0) }
        try verifyOrderedTiles(labels)
        try tree("linked-folder")
    }

    @MainActor private func orderImportedFiles(folder: String, files: [String], storage: String, times: [String: Double]) throws {
        context = "order-imported-drawings"
        let directory = URL(fileURLWithPath:storage).appendingPathComponent("gallery").appendingPathComponent(folder)
        app.terminate()
        for name in files {
            let native = (name as NSString).deletingPathExtension+".capy"
            guard let time = times[name] else { throw CaptureError(detail:"Missing sample time: \(name)") }
            try FileManager.default.setAttributes([.modificationDate:Date(timeIntervalSince1970:time)], ofItemAtPath:directory.appendingPathComponent(native).path)
        }
        app.launch()
        XCUIDevice.shared.orientation = orientation
        let gallery = app.descendants(matching:.any).matching(identifier:"gallery-screen").firstMatch
        try awaitCondition("reopened imported gallery \(folder)",timeout:60) { gallery.exists && gallery.label == folder }
        try verifyOrderedTiles(files.map { ($0 as NSString).deletingPathExtension })
    }

    @MainActor private func verifyOrderedTiles(_ labels: [String]) throws {
        let first = NSRegularExpression.escapedPattern(for:labels[0])
        _ = try find("^\(first)(?:,.*)?$", timeout:40)
        try still(timeout:60)
        let tiles = app.descendants(matching:.any).matching(NSPredicate(format:"identifier BEGINSWITH %@", "gallery-item-")).allElementsBoundByIndex
        var verified = 0
        for tile in tiles {
            guard let index = Int(tile.identifier.dropFirst("gallery-item-".count)) else { continue }
            guard labels.indices.contains(index), tile.label == labels[index] || tile.label.hasPrefix(labels[index]+",") else {
                throw CaptureError(detail:"Unexpected gallery tile \(tile.identifier): \(tile.label)")
            }
            verified += 1
        }
        guard verified > 0 else { throw CaptureError(detail:"No gallery tiles exposed") }
    }

    @MainActor private func prepareGallery(folder: String, files: [String]) throws {
        context = "open-gallery-folder"
        let folderRegex = "^\(NSRegularExpression.escapedPattern(for: folder))(?:,.*)?$"
        _ = try find(folderRegex, timeout: 60, hittable: true)
        try still(timeout: 30)
        let gallery = app.descendants(matching: .any).matching(identifier: "gallery-screen").firstMatch
        if UIDevice.current.userInterfaceIdiom == .phone {
            let frame = app.frame
            try coordinate(CGPoint(x:frame.midX, y:frame.minY+frame.height*0.65)).tap()
            try still(timeout:30)
            for attempt in 1...3 {
                try tap(folderRegex, timeout:20)
                do {
                    try awaitCondition("gallery route \(folder)", timeout:5) { gallery.exists && gallery.label == folder }
                    break
                } catch {
                    guard attempt < 3, gallery.exists, gallery.label == "Capy Canvas", try visible(folderRegex) != nil else { throw error }
                    print("CAPTURE setup: folder contact \(attempt) left the root gallery unchanged; reattempting cold simulator contact")
                }
            }
        } else {
            let sidebar = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@ AND label == %@", "gallery-sidebar-entry-", folder)).firstMatch
            guard sidebar.waitForExistence(timeout: 20) else { throw CaptureError(detail: "Folder missing from gallery sidebar") }
            sidebar.tap()
        }
        try awaitCondition("gallery route \(folder)", timeout: 20) { gallery.exists && gallery.label == folder }
        try still(timeout: 30)
        context = "open-import-picker"
        let importLabel = "^Import(?:…|\\.\\.\\.)?$"
        var anchor: CGRect
        var parentPopup: CGRect?
        if let control = try visible(importLabel) {
            anchor = control.frame
            control.tap()
        } else {
            let more = try find("^More$", timeout: 20, hittable: true)
            anchor = more.frame
            more.tap()
            try still(timeout: 30)
            if let control = try visible(importLabel) { anchor = control.frame; control.tap() }
            else {
                let popup = try popupFrame(near: anchor)
                parentPopup = popup
                let point = try popupRow(popup, index: 0, count: 3)
                anchor = CGRect(x: point.x, y: point.y, width: 1, height: 1)
            }
        }
        try still(timeout: 30)
        if let filesMenu = try visible("^Files$") { filesMenu.tap() }
        else if let parent = parentPopup {
            let x = parent.minX >= 120 ? parent.minX-60 : parent.maxX+60
            try coordinate(CGPoint(x:x,y:parent.minY+parent.height/2)).tap()
        } else {
            let popup = try popupFrame(near: anchor)
            _ = try popupRow(popup, index: 1, count: 2)
        }
        try still(timeout: 30)
        context = "locate-sources-in-files"
        _ = try pickerDirectory("Capture Sources")
        context = "select-samples-in-files"
        if let selectAll = try visible("^Select All$") { selectAll.tap() }
        else {
            if let select = try visible("^Select$") { select.tap() }
            if let selectAll = try visible("^Select All$") { selectAll.tap() }
            else {
                for name in files {
                    if let selectAll = try visible("^Select All$") { selectAll.tap(); break }
                    let stem = (name as NSString).deletingPathExtension
                    try tap("^\(NSRegularExpression.escapedPattern(for: stem))(?:\\.[^,]+)?(?:,.*)?$", timeout: 20)
                    try still(timeout: 30)
                }
            }
        }
        context = "confirm-import"
        if let open = try visible("^Open$") { open.tap() }
        else { try tap("^(?:Open|Import|Done)$", timeout: 20) }
        context = "wait-import-summary"
        if files.count > 1 {
            _ = try find("^Imported \(files.count) drawings?$", timeout: 180)
            try still(timeout: 60)
            try tree("import-summary")
            let done = try find("^(?:Done|Close)$", timeout: 20)
            let frame = done.frame
            try coordinate(CGPoint(x:frame.midX,y:frame.midY)).tap()
            try awaitCondition("import summary dismissed", timeout:20) {
                try self.matches("^Imported [0-9]+ drawings?$").allSatisfy { !$0.exists }
            }
        } else {
            let stem = (files[0] as NSString).deletingPathExtension
            let drawing = "^\(NSRegularExpression.escapedPattern(for: stem))(?:,.*)?$"
            _ = try find("(?:\(drawing))|(?:^Drawing canvas$)", timeout: 180)
            if try visible("^Drawing canvas$") != nil { try tap("^Gallery$", timeout: 20) }
        }
        context = "verify-gallery-drawings"
        let names = files.map { NSRegularExpression.escapedPattern(for:($0 as NSString).deletingPathExtension) }
        _ = try find("^(?:\(names.joined(separator:"|")))(?:,.*)?$", timeout:60)
        try still(timeout: 60)
    }
}

