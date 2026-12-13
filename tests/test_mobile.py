import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from build_sources import validate
from refresh_mobile import filter_ios

class MobileTests(unittest.TestCase):
    def test_nightly_only(self):
        prefix="https://github.com/LiveContainer/LiveContainer/releases/download/"
        a={"bundleIdentifier":"com.kdt.livecontainer","versions":[
          {"version":"3.0","date":"2026-01-01","downloadURL":prefix+"nightly/LiveContainer.ipa","size":20},
          {"version":"2.0","date":"2025-01-01","downloadURL":prefix+"2.0/LiveContainer.ipa","size":20}]}
        result=filter_ios(a,{"com.kdt.livecontainer":"LiveContainer/LiveContainer"})
        self.assertEqual(len(result["versions"]),1)
        self.assertIn("/nightly/",result["downloadURL"])
    def test_reject_repacked_ipa(self):
        with self.assertRaises(ValueError):
            filter_ios({"bundleIdentifier":"com.test.app","versions":[{"downloadURL":"https://other.example/app.ipa"}]},{"com.test.app":"owner/repo"})
    def test_no_private_obtainium_options(self):
        a={"id":"com.test.app","url":"https://github.com/owner/repo","author":"owner","name":"App","additionalSettings":json.dumps({"github-creds":"secret"})}
        with self.assertRaises(ValueError):
            validate("android",{"apps":[a],"settings":None})
    def test_no_duplicate_android_package(self):
        a={"id":"com.test.app","url":"https://github.com/owner/repo","author":"owner","name":"App","additionalSettings":"{}"}
        with self.assertRaises(ValueError):
            validate("android",{"apps":[a,a],"settings":None})

if __name__=="__main__":
    unittest.main()
