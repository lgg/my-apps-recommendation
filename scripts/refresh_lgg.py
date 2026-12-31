import argparse
import copy
import json
from pathlib import Path
from build_sources import load, indexed, validate
from refresh_health import recover_ios, publish_health

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "lgg-ios-source.json"
CONFIG = ROOT / "packs/lgg-ios.json"

def config():
    return json.loads(CONFIG.read_text(encoding="utf-8"))

def refresh(spec, previous, loader=load, problems=None):
    if problems is None:
        problems = []
    result = copy.deepcopy(spec["metadata"])
    result["apps"] = []
    old = indexed(previous.get("apps", []), "bundleIdentifier")
    for item in spec["upstreams"]:
        identity = item["id"]
        result["apps"].extend(recover_ios(result, item["source"], [identity],
            [old[identity]] if identity in old else [], loader, problems,
            lambda app: {**app, "developerName": "lgg"}))
    check(result, spec)
    return result

def check(data, spec):
    validate("ios", data)
    actual = [a["bundleIdentifier"] for a in data["apps"]]
    expected = [s["id"] for s in spec["upstreams"]]
    if len(set(expected)) != len(expected) or actual != [i for i in expected if i in actual]:
        raise ValueError("Unexpected app identities")
    if any(a["developerName"] != "lgg" for a in data["apps"]):
        raise ValueError("Unexpected developer")
    if {k:v for k,v in data.items() if k != "apps"} != spec["metadata"]:
        raise ValueError("Unexpected source metadata")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    spec = config()
    if args.check:
        check(json.loads(OUTPUT.read_text(encoding="utf-8")), spec)
        return
    problems = []
    previous = json.loads(OUTPUT.read_text(encoding="utf-8")) if OUTPUT.exists() else {}
    data = refresh(spec, previous, problems=problems)
    publish_health("lgg", problems)
    body = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    if OUTPUT.exists() and OUTPUT.read_text(encoding="utf-8") == body:
        return
    temp = OUTPUT.with_suffix(".tmp")
    temp.write_bytes(body.encode("utf-8"))
    temp.replace(OUTPUT)

if __name__ == "__main__":
    main()
