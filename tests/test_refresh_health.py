import copy
import sys
import unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import refresh_mobile as mobile
import refresh_health as health
import report_refresh as report
from build_sources import read, ROOT

class HealthTests(unittest.TestCase):
    def setUp(self):
        self.snapshot = read(ROOT / "sources/altstore.json")
        self.old = {a["bundleIdentifier"]: a for a in self.snapshot["apps"]}
        self.config = read(ROOT / "packs/upstreams.json")

    def test_general_catalog_missing_invalid_and_release_failure(self):
        music = "com.google.ios.youtubemusiclatest"
        tube = "com.google.ios.youtubelatest"
        legacy = "com.google.ios.youtubeios16"
        obsolete = "com.google.ios.youtubemusicnolastfm"
        self.assertNotIn(obsolete, self.old)
        self.assertNotIn(obsolete, [i for spec in self.config["ios"] for i in spec["ids"]])
        def loader(url, remote):
            if "nightly/apps_nightly" in url:
                return {"apps":[copy.deepcopy(self.old["com.kdt.livecontainer"])]}
            spec = next(s for s in self.config["ios"] if s["source"] == url)
            rows = [copy.deepcopy(self.old[i]) for i in spec["ids"] if i != music]
            for a in rows:
                if a["bundleIdentifier"] == tube:
                    a["subtitle"] = "New upstream data"
                if a["bundleIdentifier"] == legacy:
                    a["iconURL"] = "invalid"
            return {"apps":rows}
        status = {}
        with patch.object(mobile, "load", loader), patch.object(mobile, "ipa_app", side_effect=OSError("offline")), patch.object(mobile, "write") as write:
            mobile.refresh_ios(status)
        published = {a["bundleIdentifier"]:a for a in write.call_args.args[1]["apps"]}
        self.assertEqual(published[music], self.old[music])
        self.assertEqual(published[legacy], self.old[legacy])
        self.assertEqual(published[tube]["subtitle"], "New upstream data")
        for spec in read(ROOT / "packs/ios-release-apps.json"):
            self.assertIn(spec["id"], published)
        self.assertNotIn(obsolete, published)
        self.assertEqual({p["id"] for p in status["refresh"]["ios"]},
                         {music, legacy, *[s["id"] for s in read(ROOT/"packs/ios-release-apps.json")]})
        self.assertTrue(all(p["retained"] for p in status["refresh"]["ios"]))

    def test_recovery_and_deliberate_removal(self):
        old = copy.deepcopy(list(self.old.values())[:2])
        first, second = [a["bundleIdentifier"] for a in old]
        problems = []
        self.assertEqual(health.recover_ios(self.snapshot, "source", [first], old, lambda *_: {"apps":[]}, problems), old[:1])
        self.assertTrue(problems[0]["retained"])
        problems = []
        self.assertEqual(health.recover_ios(self.snapshot, "source", [first, "new.app"], old,
            lambda *_: {"apps":old}, problems), old[:1])
        self.assertEqual(problems[0]["id"], "new.app")
        self.assertFalse(problems[0]["retained"])
        problems = []
        self.assertEqual(health.recover_ios(self.snapshot, "source", [first], old, lambda *_: {"apps":old}, problems), old[:1])
        self.assertEqual(problems, [])

    def test_malformed_and_duplicate_rows_do_not_freeze_other_entries(self):
        old = copy.deepcopy(list(self.old.values())[:2])
        first, second = [a["bundleIdentifier"] for a in old]
        good = copy.deepcopy(old[1])
        good["subtitle"] = "Updated"
        problems = []
        rows = health.recover_ios(self.snapshot, "source", [first, second], old,
             lambda *_: {"apps":[old[0], old[0], {}, good]}, problems)
        self.assertEqual(rows, [old[0], good])
        self.assertEqual({p["id"] for p in problems}, {first})
        self.assertTrue(next(p for p in problems if p["id"] == first)["retained"])

    def test_untracked_or_unidentifiable_rows_create_no_diagnostics(self):
        old = copy.deepcopy(list(self.old.values())[:2])
        first, second = [a["bundleIdentifier"] for a in old]
        good = copy.deepcopy(old[0])
        good["subtitle"] = "New data"
        noise = [None, "bad", 12, {}, {"bundleIdentifier": None},
                 {"bundleIdentifier": []}, {"bundleIdentifier": " "},
                 {"bundleIdentifier": "untracked.app", "versions": "bad"},
                 {"bundleIdentifier": "untracked.app"}, old[1]]
        problems = []
        rows = health.recover_ios(self.snapshot, "source", [first], old,
             lambda *_: {"apps":[*noise, good]}, problems)
        self.assertEqual(rows, [good])
        self.assertEqual(problems, [])
        # If the tracked row itself is missing, keep its previous version and report its ID.
        rows = health.recover_ios(self.snapshot, "source", [first], old,
             lambda *_: {"apps":noise}, problems)
        self.assertEqual(rows, old[:1])
        self.assertEqual([p["id"] for p in problems], [first])
        self.assertTrue(problems[0]["retained"])

    def test_general_catalog_ignores_noise_in_approved_and_official_feeds(self):
        noise = [None, {}, {"bundleIdentifier": ""},
                 {"bundleIdentifier": "untracked.app"}, {"bundleIdentifier": "untracked.app"}]
        def loader(url, remote):
            if "nightly/apps_nightly" in url:
                return {"apps":[*noise, copy.deepcopy(self.old["com.kdt.livecontainer"])]}
            spec = next(s for s in self.config["ios"] if s["source"] == url)
            return {"apps":[*noise, *[copy.deepcopy(self.old[i]) for i in spec["ids"]]]}
        status = {}
        with patch.object(mobile, "load", loader), patch.object(mobile, "ipa_app", side_effect=lambda spec, old: old), patch.object(mobile, "write") as write:
            mobile.refresh_ios(status)
        published = {a["bundleIdentifier"] for a in write.call_args.args[1]["apps"]}
        self.assertEqual(published, set(self.old))
        self.assertEqual(status["refresh"]["ios"], [])

    def test_android_retains_approved_row_on_disappearance(self):
        candidate = {"url":"https://github.com/x/y","id":"com.test.app","name":"App","category":"Test","settings":{}}
        previous = {"id":"com.test.app","url":candidate["url"],"author":"x","name":"App","additionalSettings":"{}","categories":["Test"]}
        other = {**candidate,"id":"com.other.app","url":"https://github.com/x/z","name":"Other"}
        data = {"packs/android-candidates.json":[candidate,other], "packs/android.json":{"apps":[previous]}}
        def reader(path):
            return data[str(path.relative_to(ROOT))]
        def resolve(row, aapt):
            if row["id"] == candidate["id"]:
                raise ValueError("No matching public APK")
            return {**previous,"id":other["id"],"url":other["url"],"name":other["name"]}
        status = {}
        with patch.object(mobile,"read",reader), patch.object(mobile,"locate_aapt",return_value=None), patch.object(mobile,"android_app",resolve), patch.object(mobile,"write") as write:
            mobile.refresh_android(status)
        self.assertEqual(write.call_args.args[1]["apps"][0],previous)
        self.assertEqual(len(write.call_args.args[1]["apps"]),2)
        self.assertTrue(status["refresh"]["android"][0]["retained"])

    def test_issue_create_no_duplicate_update_close(self):
        rows = []
        writes = []
        def api(path,*args,payload=None):
            if payload is None: return [copy.deepcopy(rows)]
            writes.append(payload)
            if args == ("--method","POST"):
                rows.append({**payload,"number":1})
            else:
                rows[0].update(payload)
            return {}
        p = {"source":"https://example.test","id":"com.test.app","name":"App","reason":"Missing","retained":True}
        report.reconcile({"ios":[p]},"lgg/test",api)
        report.reconcile({"ios":[p]},"lgg/test",api)
        self.assertEqual(len(writes),1)
        report.reconcile({"ios":[{**p,"reason":"Invalid"}]},"lgg/test",api)
        self.assertEqual(len(writes),2)
        report.reconcile({"ios":[]},"lgg/test",api)
        self.assertEqual(writes[-1]["state"],"closed")

if __name__ == "__main__":
    unittest.main()
