"""How far is HPWL from the shortest possible wiring of a net? Measured on many random nets.

    python3 research/at-scale/hpwl_vs_steiner.py      # ~1 min; writes site/data/steiner.json and results.md

For every net we compute, on the same pins:
  HPWL   half-perimeter of the bounding box (the lesson's metric)
  RSMT   length of a rectilinear Steiner minimal tree, EXACT: Dreyfus-Wagner dynamic programming on the
         Hanan grid (Hanan 1966: some optimal RSMT uses only Hanan points)
  RMST   rectilinear minimum spanning tree over the pins only (Prim)
  star   all pins wired to the best single hub (the coordinate-wise median)
  clique sum of all pairwise Manhattan distances times 2/n (the usual clique scaling)

Experiment 1 (accuracy): RSMT / HPWL by pin count, compared with the RISA correction factor q(n)
(Cheng, ICCAD 1994; the values used verbatim in DREAMPlace's RUDY kernel, see research/upstream in
congestion-lesson04-rudy).
Experiment 2 (ranking): a placer only compares. Move one pin of a net at random; does HPWL change in the same
direction as RSMT? Reported separately for moves where HPWL does not change at all (an interior pin).
Experiment 3: the teacher's tiny_place layouts, HPWL against RSMT.

Pins are random integer points in a 64 x 64 window, all distinct. numpy only.
"""
import itertools
import json
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SEED = 2026
DEGREES = list(range(2, 11))
NETS_PER_DEGREE = 400
MOVES_PER_DEGREE = 1500
SMALL_STEP = 3
SPAN = 64
RISA = {2: 1.0, 3: 1.0, 4: 1.0828, 5: 1.1536, 6: 1.2206, 7: 1.2823, 8: 1.3385, 9: 1.3991, 10: 1.4493}


def hpwl(p):
    return float(np.ptp(p[:, 0]) + np.ptp(p[:, 1]))


def l1_matrix(a, b):
    return np.abs(a[:, None, 0] - b[None, :, 0]) + np.abs(a[:, None, 1] - b[None, :, 1])


def rmst(p):
    n = len(p)
    d = l1_matrix(p, p).astype(float)
    inside = np.zeros(n, bool)
    inside[0] = True
    best = d[0].copy()
    total = 0.0
    for _ in range(n - 1):
        best[inside] = np.inf
        j = int(np.argmin(best))
        total += best[j]
        inside[j] = True
        best = np.minimum(best, d[j])
    return total


def star(p):
    hub = np.median(p, axis=0)
    return float(np.abs(p - hub).sum())


def clique(p):
    n = len(p)
    return float(l1_matrix(p, p).sum() / 2 * 2 / n)


def rsmt(p):
    """Exact RSMT length (Dreyfus-Wagner on the Hanan grid; the grid graph's shortest paths are L1 distances)."""
    n = len(p)
    if n <= 3:  # exact: for up to three pins the RSMT equals the HPWL
        return hpwl(p)
    xs, ys = np.unique(p[:, 0]), np.unique(p[:, 1])
    grid = np.array([(x, y) for x in xs for y in ys], float)
    D = l1_matrix(grid, grid)
    index = {(int(x), int(y)): i for i, (x, y) in enumerate(grid)}
    term = [index[(int(x), int(y))] for x, y in p]
    root, rest = term[-1], term[:-1]
    k = len(rest)
    full = (1 << k) - 1
    dp = np.full((1 << k, len(grid)), np.inf)
    for i, t in enumerate(rest):
        dp[1 << i] = D[t]
    for mask in range(1, full + 1):
        if mask & (mask - 1) == 0:
            continue
        low = mask & -mask  # each split once: the part holding the lowest bit
        best = np.full(len(grid), np.inf)
        sub = (mask - 1) & mask
        while sub:
            if sub & low:
                np.minimum(best, dp[sub] + dp[mask ^ sub], out=best)
            sub = (sub - 1) & mask
        dp[mask] = (best[:, None] + D).min(axis=0) if mask != full else best + 0
        if mask == full:
            return float((best[:, None] + D[:, [root]]).min())
    raise AssertionError


def rsmt_bruteforce(p):
    """Check for small nets: best MST over pins plus up to n-2 Hanan points."""
    xs, ys = np.unique(p[:, 0]), np.unique(p[:, 1])
    pins = {tuple(q) for q in p.tolist()}
    hanan = [h for h in itertools.product(xs, ys) if h not in pins]
    best = rmst(p)
    for r in range(1, len(p) - 1):
        for extra in itertools.combinations(hanan, r):
            best = min(best, rmst(np.vstack([p, np.array(extra)])))
    return best


def random_net(rng, n):
    flat = rng.choice(SPAN * SPAN, size=n, replace=False)
    return np.stack([flat % SPAN, flat // SPAN], axis=1).astype(float)


def stats(v):
    v = np.asarray(v, float)
    return {"mean": round(float(v.mean()), 4), "p10": round(float(np.percentile(v, 10)), 4),
            "p90": round(float(np.percentile(v, 90)), 4), "max": round(float(v.max()), 4)}


def accuracy(rng):
    rows = []
    for n in DEGREES:
        r_h, r_mst, r_star, r_clq, exact = [], [], [], [], 0
        for _ in range(NETS_PER_DEGREE):
            p = random_net(rng, n)
            h, s = hpwl(p), rsmt(p)
            assert s >= h - 1e-9, "RSMT can never be shorter than HPWL"
            r_h.append(s / h)
            r_mst.append(rmst(p) / s)
            r_star.append(star(p) / s)
            r_clq.append(clique(p) / s)
            exact += abs(s - h) < 1e-9
        rows.append({"pins": n, "nets": NETS_PER_DEGREE, "rsmtOverHpwl": stats(r_h), "risa": RISA[n],
                     "hpwlExact": round(exact / NETS_PER_DEGREE, 4), "rmstOverRsmt": stats(r_mst),
                     "starOverRsmt": stats(r_star), "cliqueOverRsmt": stats(r_clq)})
        print(f"n={n:2d}  RSMT/HPWL mean {rows[-1]['rsmtOverHpwl']['mean']:.3f}  RISA {RISA[n]:.3f}  exact {rows[-1]['hpwlExact']:.2f}", flush=True)
    return rows


def ranking(rng, step=None):
    """step=None: the pin jumps anywhere in the window; step=k: it moves by at most k in x and in y."""
    rows = []
    for n in DEGREES:
        agree = disagree = opposite = flat_h = flat_h_rsmt_moves = 0
        for _ in range(MOVES_PER_DEGREE):
            p = random_net(rng, n)
            q = p.copy()
            i = rng.integers(n)
            while True:
                if step is None:
                    q[i] = rng.integers(0, SPAN, size=2)
                else:
                    q[i] = np.clip(p[i] + rng.integers(-step, step + 1, size=2), 0, SPAN - 1)
                if len({tuple(r) for r in q.tolist()}) == n:
                    break
            dh, ds = hpwl(q) - hpwl(p), rsmt(q) - rsmt(p)
            if abs(dh) < 1e-9:
                flat_h += 1
                flat_h_rsmt_moves += abs(ds) > 1e-9
            elif abs(ds) < 1e-9 or np.sign(dh) != np.sign(ds):
                disagree += 1
                opposite += abs(ds) > 1e-9
            else:
                agree += 1
        moved = agree + disagree
        rows.append({"pins": n, "moves": MOVES_PER_DEGREE, "hpwlChanged": moved,
                     "sameDirection": round(agree / moved, 4) if moved else None,
                     "oppositeDirection": round(opposite / moved, 4) if moved else None,
                     "hpwlFlat": flat_h, "hpwlFlatButRsmtChanged": round(flat_h_rsmt_moves / flat_h, 4) if flat_h else None})
        print(f"step={step} n={n:2d}  same direction {rows[-1]['sameDirection']}  HPWL flat {flat_h}, of which RSMT moved {rows[-1]['hpwlFlatButRsmtChanged']}", flush=True)
    return rows


def teacher():
    fx = json.loads((ROOT / "fixtures" / "hpwl-fixtures.json").read_text(encoding="utf-8"))
    t = fx["teacher"] if "teacher" in fx else fx["fixtures"]["teacher"]
    out = {}
    for name in ("starter", "compact"):
        pl = t["placements"][name]
        nets = []
        for net in t["nets"]:
            p = np.array([(pl[c]["x"], pl[c]["y"]) for c in net["pins"]], float)
            nets.append({"net": net["id"], "hpwl": hpwl(p), "rsmt": rsmt(p)})
        out[name] = {"nets": nets, "hpwl": sum(x["hpwl"] for x in nets), "rsmt": sum(x["rsmt"] for x in nets)}
    return out


def self_check(rng):
    for n in (4, 5):
        for _ in range(25):
            p = random_net(rng, n)
            assert abs(rsmt(p) - rsmt_bruteforce(p)) < 1e-9, p
    corners = np.array([[0, 0], [8, 0], [0, 8], [8, 8]], float)
    assert rsmt(corners) == 24.0


def main():
    rng = np.random.default_rng(SEED)
    self_check(rng)
    acc = accuracy(rng)
    rank = {"anywhere": ranking(rng), "small": ranking(rng, step=SMALL_STEP)}
    tea = teacher()
    out = {"seed": SEED, "span": SPAN, "smallStep": SMALL_STEP, "accuracy": acc, "ranking": rank, "teacher": tea}
    (ROOT / "site" / "data" / "steiner.json").write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
    md = ["# HPWL against the exact Steiner tree: results", "",
          f"Random nets, integer pins in a {SPAN} × {SPAN} window, seed {SEED}. RSMT is exact (Dreyfus-Wagner on the Hanan grid).", "",
          "## Accuracy: RSMT / HPWL", "",
          "| pins | nets | HPWL exact | RSMT/HPWL mean | p10 | p90 | max | RISA q(n) | RMST/RSMT mean | star/RSMT mean | clique/RSMT mean |",
          "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |"]
    for r in acc:
        a = r["rsmtOverHpwl"]
        md.append(f"| {r['pins']} | {r['nets']} | {r['hpwlExact']:.0%} | {a['mean']:.3f} | {a['p10']:.3f} | {a['p90']:.3f} | {a['max']:.3f} | {r['risa']:.3f} | "
                  f"{r['rmstOverRsmt']['mean']:.3f} | {r['starOverRsmt']['mean']:.3f} | {r['cliqueOverRsmt']['mean']:.3f} |")
    for kind, title in (("anywhere", "the pin jumps anywhere in the window"), ("small", f"the pin moves by at most {SMALL_STEP} in x and in y")):
        md += ["", f"## Ranking: move one pin ({title}), compare the direction of change", "",
               "| pins | moves | HPWL changed | same direction as RSMT | opposite direction | HPWL unchanged | of those, RSMT changed |", "| --- | --- | --- | --- | --- | --- | --- |"]
        for r in rank[kind]:
            md.append(f"| {r['pins']} | {r['moves']} | {r['hpwlChanged']} | {r['sameDirection']:.1%} | {r['oppositeDirection']:.1%} | {r['hpwlFlat']} | "
                      + (f"{r['hpwlFlatButRsmtChanged']:.0%} |" if r['hpwlFlatButRsmtChanged'] is not None else "– |"))
    md += ["", "## Teacher's tiny_place", "", "| layout | HPWL | RSMT | per net (HPWL → RSMT) |", "| --- | --- | --- | --- |"]
    for name, v in tea.items():
        md.append(f"| {name} | {v['hpwl']:g} | {v['rsmt']:g} | " + ", ".join(f"{x['net']} {x['hpwl']:g}→{x['rsmt']:g}" for x in v["nets"]) + " |")
    (ROOT / "research" / "at-scale" / "results.md").write_text("\n".join(md) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
