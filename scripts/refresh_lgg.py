import argparse
import copy
import json
from pathlib import Path
from build_sources import load, indexed, validate

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "lgg-ios-source.json"
CONFIG = ROOT / "packs/lgg-ios.json"

def config():
    return json.loads(CONFIG.read_text(encoding="utf-8"))

def compose(spec, loader=load):
    result = copy.deepcopy(spec["metadata"])
    result["apps"] = []
    for item in spec["upstreams"]:
        incoming = loader(item["source"], True)
        app = copy.deepcopy(indexed(incoming["apps"], "bundleIdentifier")[item["id"]])
        app["developerName"] = "lgg"
        result["apps"].append(app)
    check(result, spec)
    return result

def check(data, spec):
    validate("ios", data)
    if [a["bundleIdentifier"] for a in data["apps"]] != [s["id"] for s in spec["upstreams"]]:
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
    data = compose(spec)
    body = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    if OUTPUT.exists() and OUTPUT.read_text(encoding="utf-8") == body:
        return
    temp = OUTPUT.with_suffix(".tmp")
    temp.write_bytes(body.encode("utf-8"))
    temp.replace(OUTPUT)

if __name__ == "__main__":
    main()
