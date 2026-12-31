"""Last-known-good app recovery and stable, public refresh diagnostics."""
import copy
import json
from build_sources import ROOT, indexed, validate

UPSTREAM_ERRORS = (OSError, ValueError, KeyError, TypeError, AttributeError, IndexError)
STATUS = ROOT / "sources/availability.json"


def record(problems, source, identity, reason, retained, name=None):
    entry = {"source": source, "id": identity, "name": name or identity,
             "reason": reason, "retained": retained}
    problems.append(entry)
    # Do not print untrusted exception messages as workflow commands.
    print("::warning::Catalog refresh: " + json.dumps(entry, ensure_ascii=True))


def publish_health(catalog, problems, availability=None):
    if availability is None:
        availability = json.loads(STATUS.read_text(encoding="utf-8"))
        availability.setdefault("refresh", {})[catalog] = problems
        body = json.dumps(availability, ensure_ascii=False, indent=2) + "\n"
        temp = STATUS.with_suffix(".tmp")
        temp.write_text(body, encoding="utf-8")
        temp.replace(STATUS)
    else:
        availability.setdefault("refresh", {})[catalog] = problems


def candidates_for(feed, identities=None):
    """Index only approved IDs; ignore unrelated or unidentifiable records."""
    rows = feed["apps"]
    if not isinstance(rows, list):
        raise ValueError("Expected app list")
    wanted = set(identities) if identities is not None else None
    result = {}
    for row in rows:
        identity = row.get("bundleIdentifier") if isinstance(row, dict) else None
        if not isinstance(identity, str) or not identity.strip() or identity != identity.strip():
            continue
        if wanted is not None and identity not in wanted:
            continue
        if identity in result:
            result[identity] = None  # duplicate tracked ID; never trust either record
        else:
            result[identity] = row
    return result


def recover_ios(metadata, source, identities, previous, loader, problems, transform=lambda app: app):
    """Refresh each approved ID independently; only previously valid matching IDs may survive."""
    old = indexed(previous, "bundleIdentifier")
    try:
        feed = loader(source, True)
        candidates = candidates_for(feed, identities)
        source_error = False
    except UPSTREAM_ERRORS:
        candidates, source_error = {}, True
    # An explicitly dynamic local source can intentionally change its selections.
    wanted = list(old if source_error else candidates) if identities is None else identities
    if source_error and not wanted:
        record(problems, source, "*", "Source unavailable", False)
    result = []
    for identity in wanted:
        reason = "Source unavailable" if source_error else "App missing from upstream"
        if identity in candidates:
            try:
                row = transform(copy.deepcopy(candidates[identity]))
                if row["bundleIdentifier"] != identity:
                    raise ValueError("Changed identity")
                validate("ios", {**metadata, "apps": [row]})
                result.append(row)
                continue
            except UPSTREAM_ERRORS:
                reason = "Invalid or unapproved upstream app metadata"
        cached = old.get(identity)
        if cached is not None:
            try:
                cached = transform(copy.deepcopy(cached))
                validate("ios", {**metadata, "apps": [cached]})
            except UPSTREAM_ERRORS:
                cached = None
        if cached is not None:
            result.append(cached)
        record(problems, source, identity, reason, cached is not None,
               cached.get("name") if cached is not None else None)
    return result
