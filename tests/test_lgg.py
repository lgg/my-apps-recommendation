import copy
import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import refresh_lgg as r

class LGGSourceTests(unittest.TestCase):
    def setUp(self):
        self.spec = r.config()
        self.snapshot = __import__("json").loads(r.OUTPUT.read_text(encoding="utf-8"))
        self.inputs = {s["source"]: {"apps": [copy.deepcopy(a)]}
                       for s, a in zip(self.spec["upstreams"], self.snapshot["apps"])}

    def loader(self, url, remote):
        return self.inputs[url]

    def test_inheritance(self):
        app = next(iter(self.inputs.values()))["apps"][0]
        app["subtitle"] = "Updated upstream"
        app["developerName"] = "LGG"
        app["customField"] = {"preserved": True}
        expected = copy.deepcopy(app)
        expected["developerName"] = "lgg"
        self.assertEqual(r.refresh(self.spec, self.snapshot, self.loader)["apps"][0], expected)

    def test_missing_app(self):
        next(iter(self.inputs.values()))["apps"] = []
        problems = []
        self.assertEqual(r.refresh(self.spec, self.snapshot, self.loader, problems), self.snapshot)
        self.assertTrue(problems[0]["retained"])

    def test_invalid_version(self):
        app = next(iter(self.inputs.values()))["apps"][0]
        app["versions"][0]["size"] = 0
        problems = []
        self.assertEqual(r.refresh(self.spec, self.snapshot, self.loader, problems), self.snapshot)
        self.assertTrue(problems[0]["retained"])

    def test_snapshot(self):
        r.check(self.snapshot, self.spec)
        self.assertEqual(r.refresh(self.spec, self.snapshot, self.loader), self.snapshot)

    def test_missing_source_retains_only_affected_app(self):
        self.inputs[self.spec["upstreams"][0]["source"]]["apps"] = []
        self.inputs[self.spec["upstreams"][1]["source"]]["apps"][0]["subtitle"] = "New release"
        problems = []
        result = r.refresh(self.spec, self.snapshot, self.loader, problems)
        self.assertEqual(result["apps"][0], self.snapshot["apps"][0])
        self.assertEqual(result["apps"][1]["subtitle"], "New release")
        self.assertTrue(problems[0]["retained"])
