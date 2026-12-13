"""Compose native catalog files from reviewed local and upstream packs."""
import argparse
import copy
import json
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
NAMES = {"desktop": "updainium", "ios": "altstore", "android": "obtainium"}
LIMIT = 8 * 1024 * 1024

def read(path):
    return json.loads(path.read_text(encoding="utf-8"))

def load(source, allow_remote):
    if not isinstance(source, str):
        raise ValueError("Invalid source path")
    url = urlparse(source)
    if url.scheme:
        if url.scheme != "https" or not url.hostname or url.username or url.password or url.fragment:
            raise ValueError("Upstream must be public HTTPS")
        if not allow_remote:
            raise ValueError("Remote inputs require --fetch: " + source)
        with urlopen(source, timeout=30) as response:
            final = urlparse(response.geturl())
            if final.scheme != "https" or final.username or final.password:
                raise ValueError("Unsafe upstream redirect")
            body = response.read(LIMIT + 1)
        if len(body) > LIMIT:
            raise ValueError("Upstream exceeds limit")
        return json.loads(body)
    path = (ROOT / source).resolve()
    if not path.is_relative_to(ROOT):
        raise ValueError("Local input escapes repository")
    return read(path)

def indexed(rows, key):
    if not isinstance(rows, list):
        raise ValueError("Expected app list")
    result = {}
    for row in rows:
        identity = row.get(key) if isinstance(row, dict) else None
        if not isinstance(identity, str) or not identity:
            raise ValueError("Missing app identity")
        if identity in result and result[identity] != row:
            raise ValueError("Conflicting app identity: " + identity)
        result[identity] = row
    return result

def compose(platform, config, allow_remote):
    key = "bundleIdentifier" if platform == "ios" else "id"
    output = read(ROOT / "packs" / (platform + ".json"))
    rows = indexed(output["apps"], key)
    for spec in config[platform]:
        if set(spec) != {"source", "ids"} or not isinstance(spec["ids"], list) or not spec["ids"]:
            raise ValueError("Specify source and explicit app IDs")
        if len(set(spec["ids"])) != len(spec["ids"]):
            raise ValueError("Duplicate selected ID")
        incoming = load(spec["source"], allow_remote)
        candidates = indexed(incoming if isinstance(incoming, list) else incoming["apps"], key)
        for identity in spec["ids"]:
            if identity not in candidates:
                raise ValueError("Missing upstream app: " + identity)
            row = copy.deepcopy(candidates[identity])
            if identity in rows and rows[identity] != row:
                raise ValueError("Conflicting app identity: " + identity)
            rows[identity] = row
    output["apps"] = list(rows.values())
    if platform == "android":
        output["settings"] = None
    return output

def validate(platform, data):
    if platform == "desktop":
        import jsonschema
        schema = read(ROOT / "schemas" / "updainium-catalog-v1.json")
        jsonschema.Draft202012Validator(schema, format_checker=jsonschema.FormatChecker()).validate(data)
        if len({a["id"] for a in data["apps"]}) != len(data["apps"]):
            raise ValueError("Duplicate desktop app")
        ids = {a["id"] for a in data["apps"]}
        groups = {c["id"]: c for c in data["collections"]}
        if len(groups) != len(data["collections"]):
            raise ValueError("Duplicate collection")
        if sum(len(a["variants"]) for a in data["apps"]) > 1000:
            raise ValueError("Too many variants")
        for a in data["apps"]:
            if len({v["id"] for v in a["variants"]}) != len(a["variants"]):
                raise ValueError("Duplicate variant")
        def visit(group, trail):
            if group in trail or len(trail) >= 8 or group not in groups:
                raise ValueError("Invalid collection graph")
            c = groups[group]
            if not set(c.get("apps", [])).issubset(ids):
                raise ValueError("Unknown app in collection")
            for child in c.get("groups", []):
                visit(child, trail + [group])
        for group in groups:
            visit(group, [])
    elif platform == "ios":
        if not data.get("name") or not data.get("iconURL"):
            raise ValueError("Missing source metadata")
        for a in data["apps"]:
            for key in ("name", "bundleIdentifier", "developerName", "localizedDescription", "iconURL"):
                if not isinstance(a.get(key), str) or not a[key]:
                    raise ValueError("Missing iOS field: " + key)
            if a.get("versions"):
                for v in a["versions"]:
                    if not v.get("version") or not v.get("date") or not str(v.get("downloadURL", "")).startswith("https://") or not isinstance(v.get("size"), int):
                        raise ValueError("Invalid IPA version metadata")
            elif not (a.get("version") and a.get("versionDate") and str(a.get("downloadURL","")).startswith("https://") and isinstance(a.get("size"), int)):
                raise ValueError("No compatible app versions")
    else:
        if data.get("settings") is not None:
            raise ValueError("Private settings must not be published")
        for a in data["apps"]:
            for key in ("id", "url", "author", "name"):
                if not isinstance(a.get(key), str) or not a[key]:
                    raise ValueError("Missing Obtainium field: " + key)
            if not a["url"].startswith("https://"):
                raise ValueError("Non-HTTPS Android source")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--fetch", action="store_true")
    args = parser.parse_args()
    config = read(ROOT / "packs/upstreams.json")
    if set(config) != set(NAMES):
        raise ValueError("Invalid platform list")
    pending = {}
    for platform, name in NAMES.items():
        path = ROOT / "sources" / (name + ".json")
        if args.check and not args.fetch and any(urlparse(s["source"]).scheme for s in config[platform]):
            # Offline CI validates the reviewed snapshot without touching upstream.
            data = read(path)
            validate(platform, data)
            continue
        data = compose(platform, config, args.fetch)
        validate(platform, data)
        body = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
        if platform == "desktop" and len(body.encode()) > 512 * 1024:
            raise ValueError("Desktop catalog exceeds 512 KiB")
        pending[path] = body
    for path, body in pending.items():
        if args.check:
            if path.read_text(encoding="utf-8") != body:
                raise SystemExit("Generated source differs: " + str(path))
        else:
            path.write_text(body, encoding="utf-8")
    print("Catalogs validated")

if __name__ == "__main__":
    main()
