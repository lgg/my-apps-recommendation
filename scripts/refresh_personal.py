"""Aggregate selected original iOS sources with per-source last-known-good state."""
import argparse
import copy
import json
import sys
from pathlib import Path
from build_sources import load, indexed, validate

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

def selected(item, incoming, metadata):
    rows = incoming["apps"]
    candidates = indexed(rows, "bundleIdentifier")
    if len(candidates) != len(rows):
        raise ValueError("Duplicate upstream bundle ID")
    ids = item["ids"]
    apps = list(candidates.values()) if ids is None else [candidates[i] for i in ids]
    validate("ios", {**metadata, "apps": apps})
    return copy.deepcopy(apps)

def assemble(spec, state):
    apps = []
    for item in spec["upstreams"]:
        rows = state[item["key"]]
        if item["ids"] is not None and [a["bundleIdentifier"] for a in rows] != item["ids"]:
            raise ValueError("Unexpected cached selection")
        apps.extend(copy.deepcopy(rows))
    result = {**copy.deepcopy(spec["metadata"]), "apps": apps}
    validate("ios", result)
    return result

def refresh(spec, previous, loader=load):
    state = {}
    for item in spec["upstreams"]:
        key = item["key"]
        try:
            state[key] = selected(item, loader(item["source"], True), spec["metadata"])
        except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
            print(f"WARNING: {key}: {exc}; retaining previous snapshot", file=sys.stderr)
            if key not in previous:
                raise ValueError(f"No valid snapshot for {key}") from exc
            state[key] = copy.deepcopy(previous[key])
    # Reject conflicting IDs rather than publishing an ambiguous catalog.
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
    result, state = refresh(spec, previous)
    write(STATE, state)
    write(OUTPUT, result)

if __name__ == "__main__":
    main()
