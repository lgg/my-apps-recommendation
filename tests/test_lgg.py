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
        self.assertEqual(r.compose(self.spec, self.loader)["apps"][0], expected)

    def test_missing_app(self):
        next(iter(self.inputs.values()))["apps"] = []
        with self.assertRaises(KeyError):
            r.compose(self.spec, self.loader)

    def test_invalid_version(self):
        app = next(iter(self.inputs.values()))["apps"][0]
        app["versions"][0]["size"] = 0
        with self.assertRaises(ValueError):
            r.compose(self.spec, self.loader)

    def test_snapshot(self):
        r.check(self.snapshot, self.spec)
        self.assertEqual(r.compose(self.spec, self.loader), self.snapshot)
