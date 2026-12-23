#!/usr/bin/env python3
"""Build a Capy iOS simulator app and run a JSON capture recipe."""
import argparse
import contextlib
import fcntl
import hashlib
import json
import os
from pathlib import Path
import plistlib
import shutil
import signal
import struct
import subprocess
import sys
import tempfile
import uuid
import time
from dataclasses import dataclass

HERE = Path(__file__).resolve().parent
BUNDLE = "art.capycanvas.storecapture"
RUNNER_BUNDLE = BUNDLE + ".fixture.tests.xctrunner"
EXTENSIONS = {".capy", ".psd", ".psb", ".clip", ".procreate", ".jpg", ".jpeg", ".png", ".tif", ".tiff", ".heic", ".heif", ".webp", ".avif", ".bmp", ".gif", ".tga", ".exr"}
ENV = dict(os.environ)
ENV.setdefault("DEVELOPER_DIR", "/Applications/Xcode.app/Contents/Developer")
ENV.setdefault("IPHONEOS_DEPLOYMENT_TARGET", "17.5")
ENV.setdefault("CARGO_BUILD_JOBS", "2")
ENV["CARGO_TERM_COLOR"] = "never"


def run(args, *, log=None, cwd=None, env=ENV, check=True):
    args = [str(arg) for arg in args]
    if log is None:
        return subprocess.run(args, cwd=cwd, env=env, check=check, text=True, stdout=subprocess.PIPE).stdout.strip()
    with Path(log).open("a") as stream:
        stream.write("\n$ " + subprocess.list2cmdline(args) + "\n")
        stream.flush()
        result = subprocess.run(args, cwd=cwd, env=env, check=False, stdout=stream, stderr=subprocess.STDOUT)
    if check and result.returncode:
        raise RuntimeError(f"Command failed ({result.returncode}), see {log}")
    return result.returncode


def sim(*args, **kwargs):
    return run(["xcrun", "simctl", *args], **kwargs)


@contextlib.contextmanager
def locked(path):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        yield


def revision(repo, requested, out):
    run(["git", "-C", repo, "fetch", "origin", "main"], log=out/"fetch.log")
    try:
        return run(["git", "-C", repo, "rev-parse", "--verify", requested + "^{commit}"])
    except subprocess.CalledProcessError:
        run(["git", "-C", repo, "fetch", "origin", requested], log=out/"fetch.log")
        return run(["git", "-C", repo, "rev-parse", "--verify", "FETCH_HEAD^{commit}"])


def build_app(repo, pin, cache):
    build = cache / pin
    build.mkdir(parents=True, exist_ok=True)
    app = build / "CapyGPU.app"
    receipt = build / "commit.txt"
    with locked(build/"build.lock"):
        if receipt.is_file() and receipt.read_text().strip() == pin and app.is_dir():
            info = plistlib.loads((app/"Info.plist").read_bytes())
            if info["CFBundleIdentifier"] != BUNDLE:
                raise RuntimeError("Invalid cached bundle identifier")
            run(["codesign", "--verify", "--strict", app])
            return app
        source = Path(tempfile.mkdtemp(prefix="store-ios-worktree.", dir=repo.parent))
        added = False
        try:
            run(["git", "-C", repo, "worktree", "add", "--detach", source, pin], log=build/"checkout.log")
            added = True
            env = dict(ENV, CARGO_TARGET_DIR=str(build/"target"))
            print(f"Building {pin[:10]} (log: {build/'cargo.log'})", flush=True)
            run(["cargo", "build", "--locked", "--release", "--target", "aarch64-apple-ios-sim", "-p", "layer-apple-gpu", "--bin", "layer-apple-gpu"], cwd=source, env=env, log=build/"cargo.log")
            binary = build/"target/aarch64-apple-ios-sim/release/layer-apple-gpu"
            run(["sh", source/"apps/layer-apple-gpu/bundle.sh", "ios", binary, app, BUNDLE], cwd=source, log=build/"bundle.log")
            run(["codesign", "--verify", "--strict", app])
            receipt.write_text(pin+"\n")
        finally:
            if added:
                run(["git", "-C", repo, "worktree", "remove", source], log=build/"checkout.log")
            elif source.is_dir() and not any(source.iterdir()):
                source.rmdir()
    return app


def build_runner(cache):
    inputs = sorted((HERE/"runner").glob("*"))
    digest = hashlib.sha256()
    for path in inputs:
        if path.is_file():
            digest.update(path.name.encode())
            digest.update(path.read_bytes())
    digest.update(run(["xcodebuild", "-version"]).encode())
    build = cache/"runner"/"xcode"
    fingerprint = digest.hexdigest()
    build.mkdir(parents=True, exist_ok=True)
    products = build/"DerivedData/Build/Products"
    with locked(build/"build.lock"):
        if not (build/"complete").is_file() or (build/"complete").read_text() != fingerprint:
            run([sys.executable, HERE/"runner/project.py", build])
            print(f"Building XCTest runner (log: {build/'build.log'})", flush=True)
            run(["xcodebuild", "-project", build/"StoreCapture.xcodeproj", "-scheme", "CaptureFixture",
                 "-configuration", "Release", "-destination", "generic/platform=iOS Simulator",
                 "-derivedDataPath", build/"DerivedData", "-parallel-testing-enabled", "NO",
                 "-jobs", "1", "ARCHS=arm64", "build-for-testing"], log=build/"build.log")
            (build/"complete").write_text(fingerprint)
        templates = sorted(products.glob("*.xctestrun"))
        if len(templates) != 1:
            raise RuntimeError(f"Expected one xctestrun template in {products}: {templates}")
        return templates[0]


def make_run(template, config, out):
    def absolute(value):
        if isinstance(value, dict):
            return {k: absolute(v) for k, v in value.items()}
        if isinstance(value, list):
            return [absolute(v) for v in value]
        if isinstance(value, str):
            return value.replace("__TESTROOT__", str(template.parent))
        return value
    data = absolute(plistlib.loads(template.read_bytes()))
    target = data["CaptureTests"]
    target["EnvironmentVariables"]["CAPTURE_CONFIG"] = json.dumps(config, ensure_ascii=False, separators=(",", ":"))
    target.update(BundleIdentifiersForCrashReportEmphasis=[BUNDLE, RUNNER_BUNDLE],
                  UserAttachmentLifetime="keepAlways", PreferredScreenCaptureFormat="screenshot",
                  TestTimeoutsEnabled=True, DefaultTestExecutionTimeAllowance=3600)
    path = out/"Capture.xctestrun"
    path.write_bytes(plistlib.dumps(data))
    return path


def resolve_device(name, runtime):
    devices = json.loads(sim("list", "devicetypes", "-j"))["devicetypes"]
    selected = [d for d in devices if name in (d["name"], d["identifier"])]
    if len(selected) != 1:
        raise RuntimeError(f"Expected one simulator device type for {name!r}; use an exact name or identifier")
    device = selected[0]
    runtimes = json.loads(sim("list", "runtimes", "-j"))["runtimes"]
    compatible = [r for r in runtimes if r.get("isAvailable") and r["identifier"].startswith("com.apple.CoreSimulator.SimRuntime.iOS-") and
                  (not runtime or runtime in (r["identifier"], r["name"], r["version"]))]
    def version(value):
        return tuple((list(map(int, value.split("."))) + [0, 0])[:3])
    compatible = [r for r in compatible if version(r["version"]) >= version(device["minRuntimeVersionString"])
                  and (not r.get("supportedDeviceTypes") or any(d["identifier"] == device["identifier"] for d in r["supportedDeviceTypes"]))]
    if not compatible:
        raise RuntimeError(f"No installed compatible iOS runtime found for {name!r} ({runtime or 'latest'})")
    chosen = max(compatible, key=lambda r: version(r["version"]))
    return device, chosen


def get_container(udid, bundle):
    path = Path(sim("get_app_container", udid, bundle, "data"))
    if not path.is_dir():
        raise RuntimeError(f"Missing simulator app data container {path}")
    return path


def png_size(path):
    with path.open("rb") as stream:
        header = stream.read(24)
    if len(header) != 24 or header[:8] != b"\x89PNG\r\n\x1a\n" or header[12:16] != b"IHDR":
        raise ValueError(f"Not a PNG: {path}")
    return list(struct.unpack(">II", header[16:24]))


@dataclass(frozen=True)
class Sample:
    path: Path
    name: str


def safe_name(name):
    return isinstance(name, str) and bool(name) and name not in (".", "..") and "/" not in name and "\\" not in name and "\0" not in name


def read_samples(path):
    if path is None:
        return []
    if path.is_dir():
        items = [Sample(p, p.name) for p in sorted(path.iterdir()) if p.is_file() and not p.name.startswith(".")]
    else:
        data = json.loads(path.read_text())
        entries = data.get("files") if isinstance(data, dict) else data
        if not isinstance(entries, list):
            raise ValueError("--files JSON must be a list of {file, name} objects")
        items = []
        for entry in entries:
            if not isinstance(entry, dict):
                raise ValueError("Each sample must give a file and name")
            value = entry.get("file", entry.get("path"))
            name = entry.get("name")
            if not isinstance(value, str) or not safe_name(name):
                raise ValueError("Each sample must give a file and a single display filename")
            source = (path.parent/Path(value).expanduser()).resolve()
            if not Path(name).suffix:
                name += source.suffix
            elif Path(name).suffix.lower() != source.suffix.lower():
                raise ValueError(f"Display filename must preserve the source extension: {name}")
            items.append(Sample(source, name))
    if not items:
        raise ValueError("--files is empty")
    if any(not item.path.is_file() or item.path.suffix.lower() not in EXTENSIONS for item in items):
        raise ValueError("Every sample must be an existing supported drawing/image file")
    if len({item.name.casefold() for item in items}) != len(items):
        raise ValueError("Duplicate display filenames")
    return items


def validate_steps(steps):
    if not isinstance(steps, list) or any(not isinstance(step, dict) for step in steps):
        raise ValueError("Steps must be a JSON array of objects")
    for step in steps:
        for op in ("shot", "tree"):
            if op in step and not safe_name(step[op]):
                raise ValueError(f"Invalid {op} name")
        if "ifHas" in step:
            validate_steps(step.get("then"))
            validate_steps(step.get("else"))
    return steps


def stage_scene(udid, container, folder, samples, mode, timestamps, created, log, link_state=None):
    sim("terminate", udid, BUNDLE, log=log, check=False)
    source = container/"Documents"/(folder if mode == "link" else "Capture Sources") if samples else None
    for prior in created:
        if prior.is_symlink():
            raise RuntimeError(f"Unexpected symlink in harness-owned source path: {prior}")
        if prior == source and prior.is_dir():
            for child in prior.iterdir():
                if child.is_dir() and not child.is_symlink():
                    shutil.rmtree(child)
                else:
                    child.unlink()
        elif prior.is_dir():
            shutil.rmtree(prior)
    created.clear()
    storage = container/"tmp"/("store-capture-"+uuid.uuid4().hex)
    storage.mkdir(parents=True)
    if samples:
        if mode == "import":
            (storage/"gallery"/folder).mkdir(parents=True)
        source.mkdir(parents=True, exist_ok=True)
        created.add(source)
        for item in samples:
            dest = source/item.name
            shutil.copy2(item.path, dest)
            ns = timestamps[item.name]
            os.utime(dest, ns=(ns, ns))
        if link_state is not None:
            config = storage/"config"
            config.mkdir()
            (config/"settings.json").write_text(json.dumps(link_state)+"\n")
    return storage, source


def linked_settings(result, folder):
    if result.get("folder_mode") != "link" or not result.get("setup_complete"):
        return None
    path = Path(result["storage"])/"config/settings.json"
    if not path.is_file():
        return None
    try:
        settings = json.loads(path.read_text())
    except (OSError, ValueError):
        return None
    if not isinstance(settings, dict) or "version" not in settings:
        return None
    entries = settings.get("gallery_added_folders")
    if not isinstance(entries, list):
        return None
    entry = next((entry for entry in entries if isinstance(entry, dict) and entry.get("label") == folder and entry.get("id")), None)
    if entry is None:
        return None
    return {"version": settings["version"], "gallery_added_folders": [entry],
            "last_view": {"screen":"gallery", "location":entry["id"], "route":{"kind":"root"}}}


def expected_size(device, orientation):
    expected = {"iPhone 18 Pro Max":[1320,2868], "iPad Pro 13-inch (M5)":[2064,2752],
                "iPad Pro 13-inch (M5) (16GB)":[2064,2752]}.get(device["name"])
    return expected[::-1] if expected and orientation == "landscape" else expected


def attempt(args, udid, container, template, orientation, steps, samples, mode, timestamps, created, out, link_state=None):
    out.mkdir(parents=True, exist_ok=True)
    capture_dir = "captures-"+uuid.uuid4().hex
    storage, source = stage_scene(udid, container, args.folder, samples, mode, timestamps, created, out/"launch.log", link_state)
    config = {"bundle": BUNDLE, "orientation": orientation, "storage": str(storage),
              "folder": args.folder, "folder_mode": mode, "reuse_link": link_state is not None, "files": [item.name for item in samples],
              "sample_times": {name: time/1_000_000_000 for name, time in timestamps.items()},
              "capture_dir": capture_dir, "steps": steps}
    (out/"steps.json").write_text(json.dumps(steps, indent=2, ensure_ascii=False)+"\n")
    xctestrun = make_run(template, config, out)
    rc = 1
    try:
        launch_env = dict(ENV, SIMCTL_CHILD_CAPY_STORAGE_DIR=str(storage), SIMCTL_CHILD_CAPY_CAPTURE_LANGUAGE_KEY="1")
        sim("launch", "--terminate-running-process", udid, BUNDLE, "-AppleLanguages", "(en)", "-AppleLocale", "en_US",
            env=launch_env, log=out/"launch.log")
        print(f"Running {mode} capture recipe (log: {out/'test.log'})", flush=True)
        rc = run(["xcodebuild", "-xctestrun", xctestrun, "-destination", f"platform=iOS Simulator,id={udid}",
                  "-parallel-testing-enabled", "NO", "-resultBundlePath", out/"test.xcresult",
                  "-only-testing:CaptureTests/CaptureTests/testCapture", "test-without-building"],
                 log=out/"test.log", check=False)
    finally:
        try:
            runner = get_container(udid, RUNNER_BUNDLE)/"Documents"/capture_dir
            if runner.is_dir():
                for path in runner.iterdir():
                    if path.is_file():
                        shutil.copy2(path, out/path.name)
        except (OSError, RuntimeError, subprocess.CalledProcessError):
            pass
        if rc or not (out/"success.txt").is_file():
            if not (out/"failure.png").is_file():
                sim("io", udid, "screenshot", out/"failure.png", log=out/"failure-screenshot.log", check=False)
            if not (out/"failure.json").is_file():
                (out/"failure.json").write_text(json.dumps({"error": "XCTest could not capture an accessibility tree; see test.log."})+"\n")
            sim("spawn", udid, "log", "show", "--last", "3m", "--style", "compact", "--predicate",
                'process == "layer-apple-gpu"', log=out/"app.log", check=False)
    gallery = source if mode == "link" else storage/"gallery"/args.folder
    files = []
    if gallery is not None and gallery.is_dir():
        files = [{"name": path.name, "bytes": path.stat().st_size, "mtime_ns": path.stat().st_mtime_ns}
                 for path in sorted(gallery.iterdir()) if path.is_file() and path.suffix.lower() in EXTENSIONS]
    result = {"folder_mode": mode, "storage": str(storage), "reused_link": link_state is not None,
              "setup_complete": (out/"setup-complete.txt").is_file(),
              "test_exit": rc, "success": rc == 0 and (out/"success.txt").is_file(),
              "gallery_files": files,
              "screenshots": {p.name: png_size(p) for p in sorted(out.glob("*.png"))}}
    (out/"attempt.json").write_text(json.dumps(result, indent=2)+"\n")
    return result


def promote_attempt(path, destination):
    for file in path.iterdir():
        target = destination/file.name
        if target.exists():
            if file.name == "steps.json" and file.read_bytes() == target.read_bytes():
                file.unlink()
                continue
            raise RuntimeError(f"Attempt output collision: {target}")
        file.rename(target)
    path.rmdir()


def run_scene(args, udid, container, template, orientation, steps, samples, mode, timestamps, created, out, link_state=None):
    out.mkdir(parents=True, exist_ok=True)
    result = None
    if link_state is not None and mode in ("auto", "link") and samples:
        trial = out/"reused-link-attempt"
        result = attempt(args, udid, container, template, orientation, steps, samples, "link", timestamps, created, trial, link_state)
        if result["setup_complete"]:
            promote_attempt(trial, out)
        else:
            print(f"Saved folder link did not resolve; relinking via Files ({trial})", flush=True)
            result = None
    if result is None and mode == "auto" and samples:
        trial = out/"link-attempt"
        result = attempt(args, udid, container, template, orientation, steps, samples, "link", timestamps, created, trial)
        if result["setup_complete"]:
            promote_attempt(trial, out)
        else:
            print(f"Folder linking setup failed; retaining {trial} and using native import", flush=True)
            result = attempt(args, udid, container, template, orientation, steps, samples, "import", timestamps, created, out)
            result["link_fallback"] = True
    elif result is None:
        result = attempt(args, udid, container, template, orientation, steps, samples,
                         "import" if mode == "auto" else mode, timestamps, created, out)
    (out/"scene-result.json").write_text(json.dumps(result, indent=2)+"\n")
    return result


def capture(args, recipes, samples):
    out = args.out
    out.mkdir(parents=True, exist_ok=True)
    if any(out.iterdir()):
        raise RuntimeError(f"Output directory must be empty: {out}")
    cache = args.cache_dir
    pin = revision(args.app_repo, args.app_commit, out)
    device, runtime = resolve_device(args.device, args.runtime)
    orientation = args.orientation or ("landscape" if device["productFamily"] == "iPad" else "portrait")
    batch = args.scenes is not None
    base_time = time.time_ns()
    timestamps = {item.name: base_time-index*60_000_000_000 for index, item in enumerate(samples)}
    receipt = {"commit": pin, "bundle": BUNDLE, "device": device["name"], "device_type": device["identifier"],
               "runtime": runtime["identifier"], "orientation": orientation, "appearance": args.appearance,
               "samples": [item.name for item in samples], "sample_times_ns": timestamps, "folder": args.folder,
               "batch": batch}
    manifest = out/"manifest.json"
    manifest.write_text(json.dumps(receipt, indent=2)+"\n")
    (out/("scenes.json" if batch else "steps.json")).write_text(json.dumps(
        recipes if batch else next(iter(recipes.values())), indent=2, ensure_ascii=False)+"\n")
    app = build_app(args.app_repo, pin, cache)
    template = build_runner(cache)
    info = plistlib.loads((app/"Info.plist").read_bytes())
    executable = app/info["CFBundleExecutable"]
    with executable.open("rb") as binary:
        receipt["executable_sha256"] = hashlib.file_digest(binary, "sha256").hexdigest()
    manifest.write_text(json.dumps(receipt, indent=2)+"\n")

    udid = sim("create", "Capy Store Capture "+uuid.uuid4().hex[:8], device["identifier"], runtime["identifier"])
    receipt["simulator_udid"] = udid
    receipt["scenes"] = {}
    manifest.write_text(json.dumps(receipt, indent=2)+"\n")
    print(f"Booting {device['name']} ({udid})", flush=True)
    all_passed = True
    mode = args.folder_mode
    created = set()
    link_state = None
    try:
        sim("bootstatus", udid, "-b", log=out/"boot.log")
        if device["productFamily"] == "iPad":
            for key in ("SBMedusaMultitaskingEnabled", "SBChamoisWindowingEnabled"):
                sim("spawn", udid, "defaults", "write", "com.apple.springboard", key, "-bool", "false")
            sim("shutdown", udid)
            sim("bootstatus", udid, "-b", log=out/"boot.log")
        sim("spawn", udid, "defaults", "write", "NSGlobalDomain", "AppleLanguages", "-array", "en")
        sim("spawn", udid, "defaults", "write", "NSGlobalDomain", "AppleLocale", "-string", "en_US")
        sim("ui", udid, "appearance", args.appearance)
        sim("status_bar", udid, "override", "--time", "9:41", "--dataNetwork", "wifi", "--wifiMode", "active", "--wifiBars", "3",
            "--cellularMode", "active", "--cellularBars", "4", "--operatorName", "", "--batteryState", "discharging", "--batteryLevel", "100")
        sim("install", udid, app, log=out/"install.log")
        container = get_container(udid, BUNDLE)
        for scene, steps in recipes.items():
            scene_dir = out/"scenes"/scene if batch else out
            final_name = "__scene-final"
            execution = steps + [{"still": True, "timeout": 60}, {"shot": final_name}, {"tree": final_name}] if batch else steps
            try:
                result = run_scene(args, udid, container, template, orientation, execution, samples, mode, timestamps, created, scene_dir, link_state)
            except Exception as error:
                scene_dir.mkdir(parents=True, exist_ok=True)
                result = {"success": False, "folder_mode": mode, "setup_complete": False,
                          "test_exit": 1, "gallery_files": [], "screenshots": {}, "error": str(error)}
                if not (scene_dir/"failure.png").is_file():
                    sim("io", udid, "screenshot", scene_dir/"failure.png", log=scene_dir/"failure-screenshot.log", check=False)
                if not (scene_dir/"failure.json").is_file():
                    (scene_dir/"failure.json").write_text(json.dumps({"error": str(error)})+"\n")
            expected = expected_size(device, orientation)
            if result["success"] and expected and any(size != expected for size in result["screenshots"].values()):
                result["success"] = False
                result["error"] = f"Screenshot dimensions differ from {expected}"
            if batch:
                if result["success"] and (scene_dir/(final_name+".png")).is_file():
                    for ext in (".png", ".json"):
                        shutil.copy2(scene_dir/(final_name+ext), out/(scene+ext))
                else:
                    result["success"] = False
                    for ext in (".png", ".json"):
                        failure = scene_dir/("failure"+ext)
                        if failure.is_file():
                            shutil.copy2(failure, out/(scene+"-failure"+ext))
                        elif ext == ".png":
                            sim("io", udid, "screenshot", out/(scene+"-failure.png"), log=scene_dir/"failure-screenshot.log", check=False)
                        else:
                            (out/(scene+"-failure.json")).write_text(json.dumps({"error": result.get("error", "Final capture missing")})+"\n")
            (scene_dir/"scene-result.json").write_text(json.dumps(result, indent=2)+"\n")
            receipt["scenes"][scene] = result
            if not batch:
                receipt.update(test_exit=result["test_exit"], gallery_files=result["gallery_files"],
                               screenshots=result["screenshots"], folder_mode=result["folder_mode"])
            all_passed = all_passed and result["success"]
            if result.get("setup_complete") and result.get("folder_mode") == "link":
                link_state = linked_settings(result, args.folder) or link_state
            if mode == "auto" and samples and result.get("link_fallback"):
                mode = "import"
                link_state = None
            manifest.write_text(json.dumps(receipt, indent=2)+"\n")
    finally:
        sim("shutdown", udid, log=out/"cleanup.log", check=False)
        sim("delete", udid, log=out/"cleanup.log")
        receipt["simulator_deleted"] = True
        receipt["success"] = all_passed and len(receipt["scenes"]) == len(recipes)
        manifest.write_text(json.dumps(receipt, indent=2)+"\n")
    if not receipt["success"]:
        raise RuntimeError(f"Capture failed in one or more scenes: {manifest}")
    print(f"Capture complete: {out}", flush=True)


def parse():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--app-repo", type=Path, default=Path.home()/"code/capycanvas")
    parser.add_argument("--app-commit", default="origin/main")
    parser.add_argument("--device", required=True)
    parser.add_argument("--runtime", help="Installed runtime name, version or identifier (default newest compatible)")
    parser.add_argument("--appearance", choices=["light","dark"], default="dark")
    parser.add_argument("--orientation", choices=["portrait","landscape"])
    parser.add_argument("--files", type=Path, help="Directory or ordered JSON list of {file, name} sample copies")
    parser.add_argument("--folder", default="Artwork")
    parser.add_argument("--folder-mode", choices=["auto","link","import"], default="auto",
                        help="Try linked Files folder and fall back to import, require link, or force import")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--steps", type=Path)
    group.add_argument("--scenes", type=Path, help="Object mapping scene names to primitive arrays")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--cache-dir", type=Path, default=HERE/".build")
    args = parser.parse_args()
    for field in ("app_repo", "files", "steps", "scenes", "out", "cache_dir"):
        value = getattr(args, field)
        if value is not None:
            setattr(args, field, value.expanduser().resolve())
    if not safe_name(args.folder):
        parser.error("--folder must be one folder name")
    samples = read_samples(args.files)
    if args.scenes:
        recipes = json.loads(args.scenes.read_text())
        if not isinstance(recipes, dict) or not recipes or not all(safe_name(name) for name in recipes):
            parser.error("--scenes must map safe scene names to step arrays")
        outputs = [name+suffix for name in recipes for suffix in (".png",".json","-failure.png","-failure.json")]
        if len(set(outputs)) != len(outputs) or set(outputs)&{"manifest.json","scenes.json"}:
            parser.error("Scene names collide with another output or the run manifest")
        for steps in recipes.values():
            validate_steps(steps)
    else:
        data = json.loads(args.steps.read_text())
        steps = validate_steps(data.get("steps") if isinstance(data, dict) else data)
        recipes = {"capture": steps}
    return args, recipes, samples


def handle_signal(signum, _frame):
    raise KeyboardInterrupt(f"Signal {signum}")


if __name__ == "__main__":
    signal.signal(signal.SIGTERM, handle_signal)
    try:
        capture(*parse())
    except (Exception, KeyboardInterrupt) as error:
        print(f"Capture stopped: {error}", file=sys.stderr)
        sys.exit(1)

