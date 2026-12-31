"""Aggregate selected original iOS sources with per-source last-known-good state."""
import argparse
import copy
import json
from pathlib import Path
from build_sources import load, validate
from refresh_health import recover_ios, record, publish_health

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "packs/personal-ios.json"
OUTPUT = ROOT / "sources/personal-ios-source.json"
STATE = ROOT / "packs/personal-ios-cache.json"

def read(path):
    return json.loads(path.read_text(encoding="utf-8"))

def write(path, data):
    body = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    if path.exists() and path.read_text(encoding="utf-8") == body:
        return
    temp = path.with_suffix(".tmp")
    temp.write_bytes(body.encode("utf-8"))
    temp.replace(path)

def assemble(spec, state):
    apps = []
    for item in spec["upstreams"]:
        rows = state[item["key"]]
        actual = [a["bundleIdentifier"] for a in rows]
        if item["ids"] is not None and actual != [i for i in item["ids"] if i in actual]:
            raise ValueError("Unexpected cached selection")
        apps.extend(copy.deepcopy(rows))
    result = {**copy.deepcopy(spec["metadata"]), "apps": apps}
    validate("ios", result)
    return result

def refresh(spec, previous, loader=load, problems=None):
    if problems is None:
        problems = []
    state = {}
    reserved = [i for item in spec["upstreams"] if item["ids"] is not None for i in item["ids"]]
    if len(set(reserved)) != len(reserved):
        raise ValueError("Duplicate approved personal bundle ID")
    occupied = set()
    for item in spec["upstreams"]:
        key = item["key"]
        rows = recover_ios(spec["metadata"], item["source"], item["ids"],
                           previous.get(key, []), loader, problems)
        state[key] = []
        for app in rows:
            identity = app["bundleIdentifier"]
            if identity in occupied or (item["ids"] is None and identity in reserved):
                record(problems, item["source"], identity, "Conflicting bundle ID; not imported",
                       False, app["name"])
                continue
            occupied.add(identity)
            state[key].append(app)
    return assemble(spec, state), state

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    spec = read(CONFIG)
    previous = read(STATE) if STATE.exists() else {}
    if args.check:
        if assemble(spec, previous) != read(OUTPUT):
            raise ValueError("Personal source does not match cached inputs")
        return
    problems = []
    result, state = refresh(spec, previous, problems=problems)
    publish_health("personal", problems)
    write(STATE, state)
    write(OUTPUT, result)

if __name__ == "__main__":
    main()
