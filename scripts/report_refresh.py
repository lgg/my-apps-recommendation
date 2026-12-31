"""Publish an Actions summary and maintain one issue for unresolved catalog refresh failures."""
import json
import os
import subprocess
from pathlib import Path
from build_sources import ROOT

TITLE = "Catalog refresh: upstream attention needed"
MARKER = "<!-- lgg-catalog-refresh-health -->"


def issue_body(health):
    lines = [MARKER, "Some approved upstream apps could not be refreshed. Other catalogs continue to update.",
             "", "Cached entries are last-known-good **metadata**, not a guarantee that their IPA/APK is still available.", ""]
    for catalog, problems in sorted(health.items()):
        for p in problems:
            state = "Last known good retained" if p["retained"] else "Not refreshed / not imported"
            # JSON quoting keeps any upstream text inert; no issue mentions or Markdown links from upstream.
            safe = lambda value: str(value).replace("@", "@\u200b").replace("\n", " ").replace("\r", " ").replace("`", "'").replace("<", "&lt;").replace(">", "&gt;")
            lines.append(f"- **{safe(catalog)}** — {safe(p['name'])} (`{safe(p['id'])}`): {safe(p['reason'])}. {state}. Source: `{safe(p['source'])}`")
    return "\n".join(lines)+"\n"


def gh(*args, payload=None):
    command = ["gh", "api", *args]
    if payload is not None:
        command += ["--input", "-"]
    return json.loads(subprocess.run(command, input=json.dumps(payload) if payload is not None else None,
                                     text=True, capture_output=True, check=True).stdout)


def reconcile(health, repo, api=gh):
    active = any(health.values())
    path = f"repos/{repo}/issues"
    pages = api(path+"?state=open&per_page=100", "--paginate", "--slurp")
    matching = [i for page in pages for i in page if "pull_request" not in i and i["title"] == TITLE and MARKER in (i.get("body") or "")]
    body = issue_body(health)
    if active:
        if not matching:
            api(path, "--method", "POST", payload={"title":TITLE,"body":body})
        elif matching[0]["body"] != body:
            api(f"{path}/{matching[0]['number']}", "--method", "PATCH", payload={"body":body})
    else:
        for i in matching:
            api(f"{path}/{i['number']}", "--method", "PATCH", payload={"state":"closed","state_reason":"completed"})


def main():
    health = json.loads((ROOT/"sources/availability.json").read_text(encoding="utf-8")).get("refresh", {})
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with Path(summary).open("a", encoding="utf-8") as f:
            f.write("## Catalog refresh health\n\n")
            f.write(issue_body(health) if any(health.values()) else "No unresolved refresh problems.\n")
    reconcile(health, os.environ["GITHUB_REPOSITORY"])


if __name__ == "__main__":
    main()
