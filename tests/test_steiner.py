"""Checks for the HPWL-vs-Steiner study (research/at-scale/hpwl_vs_steiner.py) and its committed results.

  python3 -m unittest tests/test_steiner.py      # needs numpy
"""
import importlib.util
import json
import unittest
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("hs", ROOT / "research" / "at-scale" / "hpwl_vs_steiner.py")
hs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hs)


class Steiner(unittest.TestCase):
    def test_exact_rsmt_matches_bruteforce(self):
        rng = np.random.default_rng(7)
        for n in (4, 5):
            for _ in range(15):
                p = hs.random_net(rng, n)
                self.assertAlmostEqual(hs.rsmt(p), hs.rsmt_bruteforce(p))

    def test_known_trees(self):
        square = np.array([[0, 0], [8, 0], [0, 8], [8, 8]], float)
        self.assertEqual(hs.hpwl(square), 16)
        self.assertEqual(hs.rsmt(square), 24)          # an H: two sides and the bar
        cross = np.array([[4, 0], [4, 8], [0, 4], [8, 4]], float)
        self.assertEqual(hs.rsmt(cross), 16)           # a plus sign through (4, 4): equals HPWL
        self.assertEqual(hs.rmst(cross), 24)           # without the Steiner point the tree is longer

    def test_bounds_on_random_nets(self):
        rng = np.random.default_rng(11)
        for n in range(2, 8):
            for _ in range(20):
                p = hs.random_net(rng, n)
                h, s, m = hs.hpwl(p), hs.rsmt(p), hs.rmst(p)
                self.assertLessEqual(h, s + 1e-9)
                self.assertLessEqual(s, m + 1e-9)
                self.assertLessEqual(m, 1.5 * s + 1e-9)  # Hwang 1976
                if n <= 3:
                    self.assertAlmostEqual(h, s)

    def test_committed_results(self):
        d = json.loads((ROOT / "site" / "data" / "steiner.json").read_text(encoding="utf-8"))
        self.assertEqual([r["pins"] for r in d["accuracy"]], list(range(2, 11)))
        means = [r["rsmtOverHpwl"]["mean"] for r in d["accuracy"]]
        self.assertEqual(means[:2], [1.0, 1.0])
        self.assertEqual(means, sorted(means))
        self.assertEqual(d["teacher"]["starter"]["hpwl"], 52)
        self.assertEqual(d["teacher"]["starter"]["rsmt"], 60)
        self.assertEqual(d["teacher"]["compact"]["hpwl"], 14)
        self.assertEqual(d["teacher"]["compact"]["rsmt"], 16)
        for kind in ("anywhere", "small"):
            for r in d["ranking"][kind]:
                if r["pins"] <= 3:
                    self.assertEqual(r["sameDirection"], 1.0)

    def test_slide_numbers_match_data(self):
        d = json.loads((ROOT / "site" / "data" / "steiner.json").read_text(encoding="utf-8"))
        slide = next(s for s in json.loads((ROOT / "content" / "slides.json").read_text(encoding="utf-8"))["slides"] if s["id"] == "steiner")
        acc = {r["pins"]: r["rsmtOverHpwl"]["mean"] for r in d["accuracy"]}
        same = [r["sameDirection"] for r in d["ranking"]["small"] if r["pins"] >= 4]
        nets = sum(r["nets"] for r in d["accuracy"])
        for lang in ("zh", "en"):
            text = " ".join(slide[lang]["bullets"]) + slide[lang]["notes"]
            self.assertIn(f"{round((acc[4] - 1) * 100)}%", text)
            self.assertIn(f"{round((acc[10] - 1) * 100)}%", text)
            self.assertIn(f"{round(min(same) * 100)}", text)
            self.assertIn(f"{round(max(same) * 100)}", text)
            self.assertTrue(str(nets) in text.replace(",", ""))


if __name__ == "__main__":
    unittest.main()
