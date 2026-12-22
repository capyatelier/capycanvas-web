# iOS store screenshot capture

Run on an Apple Silicon Mac with Xcode, an installed iOS Simulator runtime,
Python 3.11+ and Rust's aarch64-apple-ios-sim target. The first cargo on PATH
must meet the app's rust-version: if mise or Homebrew provides an older Rust,
put rustup's ~/.cargo/bin first. The app source must contain
apps/layer-apple-gpu/bundle.sh. The harness is independent of the app
repository and uses the private development bundle art.capycanvas.storecapture.

    ./capture.sh --app-repo ~/code/capycanvas \
      --app-commit origin/main --device "iPhone 18 Pro Max" --runtime 27.0 \
      --appearance dark --orientation portrait \
      --files samples --folder Artwork --folder-mode import --steps steps/first-phone.json \
      --out out/phone

For an iPad, use --device "iPad Pro 13-inch (M5)" and --orientation landscape.
Orientation defaults to portrait for iPhone and landscape for iPad. Appearance
defaults to dark. --runtime accepts the installed runtime's version, name or
identifier. With no explicit runtime, the harness chooses the newest
compatible one. The first verified phone and iPad runs use iOS 26.5. Device type names and identifiers are accepted. The output
directory must be new or empty.

The script fetches main, resolves the requested commit, builds a Release
simulator binary in its own detached worktree beside the app repository, and
packages it with the harness bundle ID. It never checks out the shared source
tree. The build and XCTest products are cached by revision and runner sources
under .build (or --cache-dir). Retain that cache for repeated scenes, or
remove it when finished. The app worktree is removed after the build.

Each invocation creates, boots and eventually deletes a uniquely named
simulator. An iPad simulator is switched to Full Screen Apps (SpringBoard's
SBMedusaMultitaskingEnabled and SBChamoisWindowingEnabled off) and booted again,
because in Windowed Apps a drag that starts near a screen corner resizes the app.
The recipe runs in English in a fresh CAPY_STORAGE_DIR inside the simulator
app's container. The status bar override is 9:41, Wi-Fi and cellular
signal full, battery 100%, carrier blank. The app itself may hide the bar.

## Samples

With --folder-mode import and --files, the harness creates the named folder in the private gallery and
copies the source files to the simulator app's Files-visible Documents/Capture
Sources directory. XCTest opens the gallery folder, selects the samples from
the native document picker (with Select All once the picker offers it) and waits for the app's import summary and gallery
tiles. Steps begin inside the populated folder. The app performs the format
conversion and writes the drawings; original sample paths are unchanged.
The phone setup initiates a harmless contact in the otherwise empty root gallery and logs bounded reattempts only if the gallery remains unchanged after a cold simulator touch. Capy popup leaves may be absent from accessibility; setup uses measured popup positions for Import and Files. The fresh Files keyboard introduction is acknowledged when present. Omit --files for an ordinary fresh app launch. Include only the intended
drawing and image files in the sample directory.

## Recipe format

A JSON array of objects (or an object with a steps array). Coordinates are
screen points in the selected orientation. Use the tree frames to find the
points. Regexes search the label, with identifier as fallback when the label
is empty. Anchors such as ^ and $ give exact matching. Taps prefer the first hittable match, with a frame-based fallback for
visible controls. Holds and drags use measured frames; use a sufficiently
specific regex.

| Step | Example |
| --- | --- |
| Tap | {"tap":"^Gallery$"} |
| Long press | {"longPress":"^Pencil$","seconds":0.8} |
| Coordinate tap | {"tapAt":[100,200]} |
| Drag element | {"drag":"^Layer 1$","to":[200,450],"hold":0.5} |
| Drag points | {"drag":[100,200],"to":[200,450],"seconds":0.6} |
| Swipe | {"swipe":[310,105,40,105],"seconds":0.3} |
| Pinch | {"pinch":[220,420],"scale":1.5} |
| Two-finger pan | {"pan":[220,420],"to":[250,490],"seconds":0.6} |
| Type | {"type":"stone"} |
| Key | {"key":"k","modifiers":["command"]} |
| Wait | {"wait":"^Drawing canvas$","timeout":60} |
| Gone | {"gone":"^Import Report$","timeout":20} |
| Still | {"still":true,"timeout":60} |
| Shot | {"shot":"editor"} |
| Tree | {"tree":"editor"} |

Drag starts with a 0.5 s hold before movement (override hold). Its seconds
sets movement duration, default 0.6 s. Swipe has no initial hold. Pinch and
pan use two simultaneous simulator fingers. These gestures use the
simulator-only XCTest touch synthesis helper from the application's smoke
fixture. The keyboard operator uses XCTest's key modifier API. Type sends a direct simulator text event to the focused control. Tap an editable field before typing; on the verified M5 iPad, Command-K opens Search commands and a tap at its tree frame center (667, 221 in that scene) activates native text entry. The verify-text recipe demonstrates this with a real field value. Supported
modifier names are command, shift, option, control, function, capsLock.
Special keys include return, escape, tab, delete, left, right, up, down.

Use explicit wait/gone to assert UI state and still before each shot. Still
samples consecutive full-screen pixel buffers until they agree for one second. The timeout
is a deadline. Shot writes a PNG at the native screenshot pixel size (rotated
to the requested orientation when necessary). Tree produces a JSON array
including type, typeID, identifier, label, value when provided, screen frame and enabled. Use tapAt for visible controls with missing accessibility labels.

XCTest waits up to 60 seconds for the app to go idle before each action. A
canvas selection's moving outline keeps the app busy, so while one is showing
every action takes a minute. Each scene may run for an hour before XCTest
stops it.

A failing step stops the test, writes failure.png and failure.json when the UI
is queryable, and preserves the log and XCTest result bundle. The simulator
is cleaned up even after a failure. The manifest records the resolved SHA,
build hash, model, runtime, output PNG dimensions and simulator cleanup.


## Ordered files, linked galleries and batch scenes (Part 2)

Use a directory for --files as before, or pass an ordered JSON file containing
the source and display filename for each sample. Paths in that file are
relative to the JSON file (absolute paths also work). A display filename may
omit the extension; the original extension is appended in that case. The
harness copies each original with the given name, then sets modification times
one minute apart, with the first file newest.

    [
      {"file":"../samples/Misty Island.capy","name":"Misty Island.capy"},
      {"file":"../samples/green-valley.clip","name":"Green Valley.clip"},
      {"file":"../samples/stone-and-fern.psd","name":"Stone and Fern.psd"},
      {"file":"../samples/young-hare.procreate","name":"Young Hare.procreate"}
    ]

--folder-mode auto (the default) links the folder in the simulator app's
Files-visible Documents directory via the app's Add folder control and native
folder picker. Original artwork stays original, including foreign file
badges. If link setup fails before a scene starts, the harness records that
attempt and stages fresh originals for a native import; remaining scenes use
import. --folder-mode link requires a linked folder. --folder-mode import
forces the earlier import workflow; use it for the Part 1 recipes that expect
converted native drawings. The linked folder's name comes from --folder.
Original files outside the simulator remain untouched.

Batch example, using the verified runtime:

    ./capture.sh --device "iPad Pro 13-inch (M5)" --runtime 26.5 \
      --appearance dark --files steps/samples-part2.json --folder Artwork \
      --scenes steps/part2-ipad-scenes.json --out out/new-batch

The sample iPad verification batch intentionally includes `expected-failure`
to demonstrate failure capture and continuing to the next scene. Replace its
recipe file with your own production scenes.

A scenes file maps an output name to a primitive array. Exactly one simulator
is created and installed for the batch. Before each scene its app is
relaunched with a new private CAPY_STORAGE_DIR and a fresh copy of the sample
files with matching names and modification times. When the native folder link
was established, the same folder inode is preserved and only its saved link
and gallery route are seeded into the next private state. The runner checks
that the fresh gallery resolves that link; if it does not, it opens the Files
picker again. The runner appends a pixel-stability check, final screenshot
and tree to each successful scene. Screenshots reject an app that is not
full-screen; failure evidence still captures the visible screen.
The top-level outputs are scene.png and scene.json. A failed scene saves
scene-failure.png and scene-failure.json, then the batch proceeds to the
remaining scenes and returns nonzero if any failed. Scene logs, explicit
shots and trees, and fallback-link evidence are in scenes/scene/. Names must
be single filenames and must not collide with other scene output names.

### Additional primitives

Match selectors on tap, longPress, drag and wait accept "choose": "last",
"largest", "smallest", "top", or a zero-based integer index. The default is
the first match. Area is measured from element frames, and top means the
smallest screen y. Action steps select among matches with onscreen frame centers. Tap prefers a
hittable match by default; frame-based input also supports buttons and
bubble groups whose accessibility nodes are not marked hittable.

| Step | Example |
| --- | --- |
| Choose match | {"tap":"^Layers$","choose":"top"} |
| Choose by zero-based index | {"wait":"Brush color","choose":1} |
| Hold rim | {"longPress":"Brush color","choose":"largest","rim":true,"seconds":0.8} |
| Conditional branch | {"ifHas":"^Layers$","then":[{"tap":"^Layers$"}],"else":[{"tree":"no-layers"}]} |
| Closed polygon | {"polygon":[[200,300],[290,300],[245,390]]} |
| Stroke | {"stroke":[200,300,290,390]} |
| Reveal in scroll area | {"reveal":"^Oil Paint$","near":"^Brushes$"} |
| Reveal in the middle of the screen | {"reveal":"^Oil Paint$"} |

ifHas evaluates the current accessibility snapshot and supports nested
branches. Polygon uses one continuous touch with twelve evenly spaced moves
per side, approximately 1.2 seconds total. Stroke is a 0.3-second drag with
no hold. Drag accepts hold: 0 for immediate take-out gestures.
Reveal checks the matching frame against screen bounds and makes up to
twenty upward swipes, settling each before checking again. An accessibility
frame shortened at an ancestor viewport boundary relative to comparable
sibling frames is treated as clipped and requires another swipe. With near,
the swipe is 120 points centered on the anchor; otherwise it is 35% of the
screen height centered at 60% of the screen height.

