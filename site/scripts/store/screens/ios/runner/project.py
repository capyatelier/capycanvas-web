import hashlib
import json
import pathlib
import sys

root = pathlib.Path(__file__).resolve().parent
output = pathlib.Path(sys.argv[1]).resolve()
project = output / "StoreCapture.xcodeproj"
project.mkdir(parents=True, exist_ok=True)
objects = {}
references = []
products = []


def key(name):
    return hashlib.sha256(name.encode()).hexdigest()[:24].upper()


def object_(identifier, isa, **values):
    objects[key(identifier)] = {"isa": isa, **values}
    return key(identifier)


def plist(value):
    if isinstance(value, dict):
        return "{\n" + "".join(f"{json.dumps(k)} = {plist(v)};\n" for k, v in value.items()) + "}"
    if isinstance(value, list):
        return "(" + ",".join(plist(v) for v in value) + ")"
    return json.dumps(str(value))


base = {
    "SDKROOT": "iphonesimulator", "SUPPORTED_PLATFORMS": "iphonesimulator",
    "IPHONEOS_DEPLOYMENT_TARGET": "17.5", "TARGETED_DEVICE_FAMILY": "1,2",
    "SWIFT_VERSION": "5.0", "GENERATE_INFOPLIST_FILE": "YES",
    "ALWAYS_SEARCH_USER_PATHS": "NO", "CLANG_ENABLE_OBJC_ARC": "YES", "MARKETING_VERSION": "1.0", "CURRENT_PROJECT_VERSION": "1",
}
app_id = "art.capycanvas.storecapture"
fixture_id = app_id + ".fixture"


def configs(name, settings):
    config = object_(name + "Release", "XCBuildConfiguration", name="Release", buildSettings=base | settings)
    return object_(name + "configs", "XCConfigurationList", buildConfigurations=[config],
                   defaultConfigurationIsVisible=0, defaultConfigurationName="Release")


def source(name, type_):
    ref = object_(name, "PBXFileReference", lastKnownFileType=type_,
                  path=str(root / name), sourceTree="<absolute>")
    references.append(ref)
    return object_(name + "build", "PBXBuildFile", fileRef=ref)


def target(name, kind, files, settings, dependencies, resources=()):
    phases = [object_(name + "sources", "PBXSourcesBuildPhase", buildActionMask=2147483647,
                      files=[source(f, t) for f, t in files], runOnlyForDeploymentPostprocessing=0)]
    if resources:
        phases.append(object_(name + "resources", "PBXResourcesBuildPhase", buildActionMask=2147483647,
                              files=[source(f, t) for f, t in resources], runOnlyForDeploymentPostprocessing=0))
    ext, type_ = ("app", "wrapper.application") if kind == "application" else ("xctest", "wrapper.cfbundle")
    ref = object_(name + "product", "PBXFileReference", explicitFileType=type_, path=f"{name}.{ext}",
                  sourceTree="BUILT_PRODUCTS_DIR")
    products.append(ref)
    return object_(name, "PBXNativeTarget", buildConfigurationList=configs(name, settings | {"PRODUCT_NAME": name}),
                   buildPhases=phases, buildRules=[], dependencies=dependencies, name=name, productName=name,
                   productReference=ref, productType="com.apple.product-type." + kind)


fixture = target("CaptureFixture", "application", [("Fixture.swift", "sourcecode.swift")],
                 {"PRODUCT_BUNDLE_IDENTIFIER": fixture_id, "INFOPLIST_KEY_UIStatusBarHidden": "YES",
                  "INFOPLIST_KEY_UILaunchScreen_Generation": "YES",
                  "INFOPLIST_KEY_UISupportedInterfaceOrientations":
                  "UIInterfaceOrientationPortrait UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight",
                  "INFOPLIST_KEY_UISupportedInterfaceOrientations_iPad":
                  "UIInterfaceOrientationPortrait UIInterfaceOrientationPortraitUpsideDown UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight"}, [])
proxy = object_("proxy", "PBXContainerItemProxy", containerPortal=key("project"), proxyType=1,
                remoteGlobalIDString=fixture, remoteInfo="CaptureFixture")
dep = object_("dependency", "PBXTargetDependency", target=fixture, targetProxy=proxy)
test = target("CaptureTests", "bundle.ui-testing",
              [("CaptureTests.swift", "sourcecode.swift"), ("Replay.m", "sourcecode.c.objc")],
              {"PRODUCT_BUNDLE_IDENTIFIER": fixture_id + ".tests", "TEST_TARGET_NAME": "CaptureFixture",
               "SWIFT_OBJC_BRIDGING_HEADER": str(root / "Replay.h")}, [dep])
group = object_("products", "PBXGroup", name="Products", children=products, sourceTree="<group>")
main = object_("main", "PBXGroup", children=references + [group], sourceTree="<group>")
project_id = object_("project", "PBXProject", buildConfigurationList=configs("project", {}),
                     compatibilityVersion="Xcode 14.0", developmentRegion="en", knownRegions=["en", "Base"],
                     mainGroup=main, productRefGroup=group, projectDirPath="", projectRoot="", targets=[fixture, test])
(project / "project.pbxproj").write_text("// !$*UTF8*$!\n" + plist({
    "archiveVersion": 1, "classes": {}, "objectVersion": 56, "objects": objects, "rootObject": project_id,
}) + "\n")
schemes = project / "xcshareddata/xcschemes"
schemes.mkdir(parents=True, exist_ok=True)


def buildable(identifier, name, extension):
    return (f'<BuildableReference BuildableIdentifier="primary" BlueprintIdentifier="{identifier}" '
            f'BuildableName="{name}.{extension}" BlueprintName="{name}" '
            'ReferencedContainer="container:StoreCapture.xcodeproj"/>')


(schemes / "CaptureFixture.xcscheme").write_text(
    '<Scheme version="1.3"><BuildAction parallelizeBuildables="YES" buildImplicitDependencies="YES">'
    '<BuildActionEntries><BuildActionEntry buildForTesting="YES" buildForRunning="YES" '
    'buildForProfiling="NO" buildForArchiving="NO" buildForAnalyzing="NO">'
    + buildable(fixture, "CaptureFixture", "app") + '</BuildActionEntry></BuildActionEntries></BuildAction>'
    '<TestAction buildConfiguration="Release" shouldUseLaunchSchemeArgsEnv="YES"><Testables>'
    '<TestableReference skipped="NO">' + buildable(test, "CaptureTests", "xctest")
    + '</TestableReference></Testables></TestAction></Scheme>\n')

