import copy
import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import refresh_personal as r

class PersonalTests(unittest.TestCase):
    def setUp(self):
        self.spec = r.read(r.CONFIG)
        self.state = r.read(r.STATE)
        self.inputs = {s["source"]: {"apps": copy.deepcopy(self.state[s["key"]])}
                       for s in self.spec["upstreams"]}

    def loader(self, url, remote):
        value = self.inputs[url]
        if isinstance(value, Exception):
            raise value
        return value

    def test_snapshot(self):
        self.assertEqual(r.assemble(self.spec, self.state), r.read(r.OUTPUT))
        self.assertEqual(r.refresh(self.spec, self.state, self.loader)[1], self.state)

    def test_filter_and_metadata(self):
        rows = self.inputs[self.spec["upstreams"][1]["source"]]["apps"]
        extra = copy.deepcopy(rows[0])
        extra["bundleIdentifier"] = "excluded"
        rows.append(extra)
        rows[0]["custom"] = {"keep": True}
        result, state = r.refresh(self.spec, self.state, self.loader)
        self.assertEqual(state["sideinstaller"], rows[:1])
        self.assertEqual(len(result["apps"]), sum(map(len, self.state.values())))

    def test_failure_isolation(self):
        self.inputs[self.spec["upstreams"][1]["source"]] = OSError("offline")
        self.inputs[self.spec["upstreams"][2]["source"]]["apps"] = []
        self.inputs[self.spec["upstreams"][4]["source"]]["apps"][0]["iconURL"] = "invalid"
        self.inputs[self.spec["upstreams"][5]["source"]]["apps"][0]["subtitle"] = "updated"
        _, state = r.refresh(self.spec, self.state, self.loader)
        for key in ("sideinstaller", "stikdebug", "mark02"):
            self.assertEqual(state[key], self.state[key])
        self.assertEqual(state["uyou"][0]["subtitle"], "updated")

    def test_dynamic_lgg(self):
        rows = self.inputs["lgg-ios-source.json"]["apps"]
        extra = copy.deepcopy(rows[0])
        extra["bundleIdentifier"] = "new.app"
        rows.append(extra)
        _, state = r.refresh(self.spec, self.state, self.loader)
        self.assertEqual(state["lgg"], rows)
        rows.pop(0)
        _, state = r.refresh(self.spec, state, self.loader)
        self.assertEqual(state["lgg"], rows)

    def test_conflict(self):
        rows = self.inputs["lgg-ios-source.json"]["apps"]
        rows.append(copy.deepcopy(self.state["stikdebug"][0]))
        problems = []
        result, state = r.refresh(self.spec, self.state, self.loader, problems)
        identity = self.state["stikdebug"][0]["bundleIdentifier"]
        self.assertEqual(sum(a["bundleIdentifier"] == identity for a in result["apps"]), 1)
        self.assertEqual(state["stikdebug"], self.state["stikdebug"])
        self.assertEqual(problems[0]["id"], identity)

    def test_no_initial_snapshot(self):
        self.inputs[self.spec["upstreams"][1]["source"]] = OSError("offline")
        problems = []
        _, state = r.refresh(self.spec, {}, self.loader, problems)
        self.assertEqual(state["sideinstaller"], [])
        self.assertEqual(state["stikdebug"], self.state["stikdebug"])
        self.assertFalse(problems[0]["retained"])

    def test_one_missing_mark02_app_does_not_freeze_other(self):
        rows = self.inputs[self.spec["upstreams"][4]["source"]]["apps"]
        rows.pop(0)
        rows[0]["subtitle"] = "New release"
        problems = []
        _, state = r.refresh(self.spec, self.state, self.loader, problems)
        self.assertEqual(state["mark02"][0], self.state["mark02"][0])
        self.assertEqual(state["mark02"][1]["subtitle"], "New release")
        self.assertTrue(problems[0]["retained"])
