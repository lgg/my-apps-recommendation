"""Build mobile catalogs from approved public sources. Binaries are inspected, not executed or mirrored."""
import argparse
import concurrent.futures
import json
import os
import plistlib
import re
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path
import copy
from urllib.parse import urlparse
from urllib.request import Request, urlopen

from build_sources import ROOT, read, indexed, validate, load
from refresh_health import recover_ios, record, publish_health, candidates_for, UPSTREAM_ERRORS

MAX_ASSET = 350 * 1024 * 1024
TOKEN = os.environ.get("GITHUB_TOKEN", "")

def write(path, data):
    dest = ROOT / path
    body = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    if not dest.exists() or dest.read_text(encoding="utf-8") != body:
        temp = dest.with_suffix(".tmp")
        temp.write_text(body, encoding="utf-8")
        temp.replace(dest)

def request(url):
    p = urlparse(url)
    if p.scheme != "https" or not p.hostname or p.username or p.password:
        raise ValueError("Expected public HTTPS")
    headers = {"User-Agent": "LGG-Catalog-Refresh"}
    if p.hostname == "api.github.com" and TOKEN:
        headers["Authorization"] = "Bearer " + TOKEN
    response = urlopen(Request(url, headers=headers), timeout=45)
    if urlparse(response.geturl()).scheme != "https":
        response.close()
        raise ValueError("Non-HTTPS redirect")
    return response

def get_json(url):
    with request(url) as response:
        payload = response.read(8 * 1024 * 1024 + 1)
    if len(payload) > 8 * 1024 * 1024:
        raise ValueError("Metadata too large")
    return json.loads(payload)

def releases(repo):
    result = get_json("https://api.github.com/repos/" + repo + "/releases?per_page=30")
    if not isinstance(result, list):
        raise ValueError("Invalid release data")
    return result

def download(asset, destination):
    size = asset.get("size", 0)
    if not isinstance(size, int) or not 0 < size <= MAX_ASSET:
        raise ValueError("Asset exceeds size limit")
    url = asset["browser_download_url"]
    if not url.startswith("https://github.com/"):
        raise ValueError("Not a GitHub publisher asset")
    with request(url) as response, destination.open("wb") as target:
        count = 0
        while chunk := response.read(1024 * 1024):
            count += len(chunk)
            if count > size:
                raise ValueError("Asset exceeds declared size")
            target.write(chunk)
    if count != size:
        raise ValueError("Incomplete asset")

def filter_ios(app, allowed):
    bid = app["bundleIdentifier"]
    if bid in allowed:
        prefix = ("https://github.com/" + allowed[bid] + "/releases/download/").lower()
        versions = app.get("versions") or []
        if not versions or any(not v.get("downloadURL", "").lower().startswith(prefix) for v in versions):
            raise ValueError("Unreviewed upstream binary: " + bid)
        v = versions[0]
        app.update(version=v["version"], versionDate=v["date"], downloadURL=v["downloadURL"], size=v["size"])
        if v.get("minOSVersion"):
            app["minOSVersion"] = v["minOSVersion"]
    if bid == "com.kdt.livecontainer":
        versions = [v for v in app["versions"] if "/releases/download/nightly/LiveContainer.ipa" in v["downloadURL"]]
        if not versions:
            raise ValueError("LiveContainer Nightly is missing")
        app["name"] = "LiveContainer Nightly"
        app["versions"] = versions
        v = versions[0]
        app.update(version=v["version"], versionDate=v["date"], downloadURL=v["downloadURL"], size=v["size"])
        if v.get("minOSVersion"):
            app["minOSVersion"] = v["minOSVersion"]
    return app

def ipa_app(spec, old):
    for release in releases(spec["repo"]):
        if release.get("draft") or release.get("prerelease"):
            continue
        for asset in release.get("assets", []):
            if asset["name"] != spec["asset"]:
                continue
            url = asset["browser_download_url"]
            if old and old.get("versions") and old["versions"][0].get("downloadURL") == url and old["versions"][0].get("size") == asset["size"]:
                return old
            with tempfile.TemporaryDirectory() as tmp:
                file = Path(tmp) / "app.ipa"
                download(asset, file)
                with zipfile.ZipFile(file) as ipa:
                    infos = [i for i in ipa.infolist() if re.fullmatch(r"Payload/[^/]+\.app/Info\.plist", i.filename)]
                    if len(infos) != 1 or infos[0].file_size > 2 * 1024 * 1024:
                        raise ValueError("Missing or ambiguous root app plist")
                    info = plistlib.loads(ipa.read(infos[0]))
            if info.get("CFBundleIdentifier") != spec["id"]:
                raise ValueError("IPA identity mismatch")
            version, min_os = info.get("CFBundleShortVersionString"), info.get("MinimumOSVersion")
            if not isinstance(version, str) or not isinstance(min_os, str):
                raise ValueError("Missing embedded IPA version")
            date = release.get("published_at") or asset.get("updated_at")
            v = {"version":version,"date":date,"downloadURL":url,"size":asset["size"],"minOSVersion":min_os}
            if info.get("CFBundleVersion"):
                v["buildVersion"] = str(info["CFBundleVersion"])
            return {"name":spec["name"],"bundleIdentifier":spec["id"],"developerName":spec["repo"].split("/")[0],
                    "localizedDescription":spec["description"],"iconURL":spec["icon"],"category":spec["category"],
                    "versions":[v],"version":version,"versionDate":date,"downloadURL":url,"size":asset["size"],"minOSVersion":min_os}
    raise ValueError("No matching official IPA")

def refresh_ios(availability):
    data = read(ROOT / "packs/ios.json")
    config = read(ROOT / "packs/upstreams.json")["ios"]
    allowed = read(ROOT / "packs/ios-upstream-repositories.json")
    previous = indexed(read(ROOT / "sources/altstore.json")["apps"], "bundleIdentifier")
    pending = read(ROOT / "packs/ios-unavailable.json")
    problems = []
    specs = read(ROOT / "packs/ios-release-apps.json")
    for spec in config:
        if set(spec) != {"source", "ids"} or not isinstance(spec["source"], str) or not isinstance(spec["ids"], list) or not spec["ids"] or not all(isinstance(i, str) and i for i in spec["ids"]):
            raise ValueError("Invalid reviewed source configuration")
    data["apps"] = [filter_ios(a, allowed) for a in data["apps"]]
    ids = [a["bundleIdentifier"] for a in data["apps"]] + [i for spec in config for i in spec["ids"]] + [spec["id"] for spec in specs]
    if len(set(ids)) != len(ids):
        raise ValueError("Duplicate approved iOS bundle ID")
    # Prefer official nightly metadata; if unavailable use the reviewed index.
    official_url = "https://github.com/LiveContainer/LiveContainer/releases/download/nightly/apps_nightly.json"
    nightly_id = "com.kdt.livecontainer"
    for spec in config:
        # Keep each reviewed selection independent even within a single feed.
        def loader(source, remote):
            if nightly_id not in spec["ids"]:
                return load(source, remote)
            # Fetch the reviewed index independently of the official nightly feed.
            try:
                incoming = load(source, remote)
                rows = incoming["apps"]
                if not isinstance(rows, list):
                    raise ValueError("Expected app list")
            except UPSTREAM_ERRORS:
                incoming, rows = None, []
            try:
                feed = load(official_url, True)
                official = candidates_for(feed, official_url, problems)[nightly_id]
                official = filter_ios(official, allowed)
                validate("ios", {**data, "apps":[official]})
                rows = [a for a in rows if not isinstance(a, dict) or a.get("bundleIdentifier") != nightly_id]
                rows.append(official)
            except UPSTREAM_ERRORS:
                record(problems, official_url, nightly_id, "Official nightly feed unavailable; trying reviewed index", False)
            if incoming is None:
                if not rows:
                    raise ValueError("Reviewed index unavailable")
                record(problems, source, "*", "Reviewed index unavailable; using official nightly only", False)
            return {"apps":rows}
        data["apps"].extend(recover_ios(data, spec["source"], spec["ids"],
            [previous[i] for i in spec["ids"] if i in previous], loader, problems,
            lambda app: filter_ios(app, allowed)))
    for spec in specs:
        identity = spec["id"]
        try:
            app = ipa_app(spec, previous.get(identity))
            validate("ios", {**data, "apps":[app]})
            data["apps"].append(app)
        except Exception:
            old = previous.get(identity)
            if old is not None:
                # The previous artifact must still belong to the approved publisher.
                try:
                    old = filter_ios(copy.deepcopy(old), {identity:spec["repo"]})
                    validate("ios", {**data, "apps":[old]})
                except (ValueError, KeyError, TypeError, AttributeError):
                    old = None
            if old is not None:
                data["apps"].append(old)
            else:
                pending.append({"name":spec["name"],"url":"https://github.com/"+spec["repo"],"reason":"Publisher IPA metadata could not be verified."})
            record(problems, "https://github.com/"+spec["repo"], identity,
                   "Publisher IPA metadata could not be verified", old is not None, spec["name"])
    validate("ios", data)
    availability["ios"] = {"pending":pending}
    publish_health("ios", problems, availability)
    write("sources/altstore.json", data)

def locate_aapt():
    root = os.environ.get("ANDROID_HOME") or os.environ.get("ANDROID_SDK_ROOT")
    paths = sorted(Path(root).glob("build-tools/*/aapt"), reverse=True) if root else []
    result = shutil.which("aapt") or (str(paths[0]) if paths else "")
    if not result:
        raise RuntimeError("Android SDK aapt is required for unknown package IDs")
    return result

def match(regex, text):
    return not regex or re.search(regex, text) is not None

def android_app(row, aapt):
    if row.get("reason"):
        raise ValueError(row["reason"])
    url, options = row["url"], dict(row["settings"])
    identity, author = row.get("id"), row["name"]
    # RegExp inline flags are not portable across all Dart engines.
    if options.get("apkFilterRegEx") == "(?i)auto.*\\.apk$":
        options["apkFilterRegEx"] = "[Aa][Uu][Tt][Oo].*\\.apk$"
    if url.startswith("https://github.com/"):
        repo = urlparse(url).path.strip("/")
        author = repo.split("/")[0]
        assets = []
        for release in releases(repo):
            if release.get("draft") or (release.get("prerelease") and not options.get("includePrereleases")):
                continue
            title = release.get("name") or release.get("tag_name","")
            if not match(options.get("filterReleaseTitlesByRegEx"), title):
                continue
            assets = [a for a in release.get("assets",[]) if a["name"].lower().endswith(".apk") and match(options.get("apkFilterRegEx"),a["name"])]
            if assets:
                break
        if not assets:
            raise ValueError("No matching public APK")
        if not identity:
            if not aapt:
                raise ValueError("Android SDK aapt is required for unknown package IDs")
            assets.sort(key=lambda a: (not bool(re.search(r"universal|all|arm64",a["name"],re.I)),a["size"],a["name"]))
            asset = assets[0]
            with tempfile.TemporaryDirectory() as tmp:
                apk = Path(tmp)/"app.apk"
                download(asset, apk)
                result = subprocess.run([aapt,"dump","badging",str(apk)],capture_output=True,text=True,timeout=40,check=True)
            package = re.search(r"^package: name='([A-Za-z0-9_.]+)'",result.stdout,re.M)
            if not package:
                raise ValueError("APK package ID not found")
            identity = package[1]
    elif url.startswith("https://f-droid.org/packages/"):
        info = get_json("https://f-droid.org/api/v1/packages/"+identity)
        if info.get("packageName") != identity or not info.get("packages"):
            raise ValueError("F-Droid package not verified")
    elif not (url.startswith("https://www.apkmirror.com/apk/") and options.get("trackOnly") and identity):
        raise ValueError("No verified non-GitHub source")
    if not re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+)+",identity or ""):
        raise ValueError("Invalid package ID")
    return {"id":identity,"url":url,"author":author,"name":row["name"],
            "additionalSettings":json.dumps(options,separators=(",",":")),"categories":[row["category"]]}

def refresh_android(availability):
    rows = read(ROOT / "packs/android-candidates.json")
    previous = {a["url"]: a for a in read(ROOT / "packs/android.json")["apps"]}
    previous.update({a["url"]:a for a in availability.get("android", {}).get("alternatives", [])})
    try:
        aapt = locate_aapt()
    except RuntimeError:
        aapt = None
    apps, pending, alternatives, problems = [], [], [], []
    def resolve(row):
        old, compatible = None, False
        try:
            old = previous.get(row["url"])
            options = dict(row["settings"])
            if options.get("apkFilterRegEx") == "(?i)auto.*\\.apk$":
                options["apkFilterRegEx"] = "[Aa][Uu][Tt][Oo].*\\.apk$"
            compatible = (old and not row.get("reason") and old["name"] == row["name"]
                and old.get("categories") == [row["category"]]
                and json.loads(old.get("additionalSettings", "{}")) == options
                and (not row.get("id") or old["id"] == row["id"]))
            if compatible:
                row = {**row, "id": old["id"]}
            return android_app(row,aapt), None, None
        except Exception:
            if row.get("reason"):
                return None, {"name":row["name"],"url":row.get("project",row["url"]),"reason":row["reason"]}, None
            cached = old if compatible else None
            if cached:
                validate("android", {"apps":[cached],"settings":None})
            problem = {"name":row["name"],"url":row.get("project",row["url"]),"reason":"Approved APK source could not be verified"}
            return cached, None if cached else problem, problem
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        results = list(executor.map(resolve, rows))
    for row,(app,error,problem) in zip(rows,results):
        conflict = app is not None and not row.get("alternative") and any(a["id"] == app["id"] for a in apps)
        if problem:
            record(problems, row["url"], row.get("id") or (app or {}).get("id") or row["name"],
                   problem["reason"], app is not None and not conflict, row["name"])
        if error:
            pending.append(error)
            continue
        if row.get("alternative"):
            alternatives.append(app)
        elif conflict:
            record(problems, row["url"], app["id"], "Package ID conflicts with another selected app", False, row["name"])
            pending.append({"name":row["name"],"url":row["url"],"reason":"Package ID conflicts with another selected app."})
        else:
            apps.append(app)
    data = {"apps":apps,"settings":None}
    validate("android",data)
    availability["android"] = {"pending":pending,"alternatives":alternatives,
        "notes":{r["name"]:{k:r[k] for k in ("note","store") if k in r} for r in rows if r.get("note") or r.get("store")}}
    publish_health("android", problems, availability)
    write("packs/android.json",data)
    write("sources/obtainium.json",data)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ios",action="store_true")
    parser.add_argument("--android",action="store_true")
    args = parser.parse_args()
    availability = read(ROOT / "sources/availability.json")
    if args.ios:
        refresh_ios(availability)
    if args.android:
        refresh_android(availability)
    write("sources/availability.json",availability)

if __name__ == "__main__":
    main()
