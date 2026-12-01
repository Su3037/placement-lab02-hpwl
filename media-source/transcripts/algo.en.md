# Algorithm · Building a short tree

Caption transcript of the silent film. Times match site/data/films/algo.clock.en.json.

## I · The Hanan grid

### The algorithm: building a short tree `g00` (00:00:00.000)

- HPWL only draws a box. How short can a wiring that really joins the pins be?
- Step by step: the Hanan grid, Prim’s spanning tree, iterated 1-Steiner.

### One net: how much wire? `g01` (00:00:14.556)

- A five-pin net: P (0, 3), Q (4, 0), R (6, 4), S (5, 6), T (7, 8).
- Its box gives HPWL = 15.
- The question: how short can a horizontal-and-vertical wiring that really connects all five be?

### The Hanan grid: where branches can be `g02` (00:00:32.156)

- First the Hanan grid: a vertical and a horizontal line through every pin.
- 5 × 5 lines cross at 25 points, 20 of them not pins.
- Hanan's theorem: some shortest tree branches only at these points.
- So these 20 are the only candidates.

## II · Prim’s spanning tree

### Prim, step 1 `g03` (00:00:55.600)

- Prim step 1: each outside point's distance to the tree: Q 7, R 7, S 8, T 12.
- The shortest is Q (via P, 7); on a tie, the point listed first.
- It joins; tree length 7.

### Prim, step 2 `g04` (00:01:11.944)

- Prim step 2: each outside point's distance to the tree: R 6, S 7, T 11.
- The shortest is R (via Q, 6).
- It joins; tree length 13.

### Prim, step 3 `g05` (00:01:25.622)

- Prim step 3: each outside point's distance to the tree: S 3, T 5.
- The shortest is S (via R, 3).
- It joins; tree length 16.

### Prim, step 4 `g06` (00:01:38.744)

- Prim step 4: each outside point's distance to the tree: T 4.
- The shortest is T (via S, 4).
- It joins; tree length 20.

### Pins only: the spanning tree `g07` (00:01:51.422)

- The minimum spanning tree over the pins alone (RMST) is 20, 5 more than HPWL 15.
- But it may only branch at pins; a branch point in between is often shorter.

## III · Iterated 1-Steiner

### 1-Steiner round 1: gains `g08` (00:02:05.933)

- 1-Steiner round 1: try adding each Hanan point, recompute the MST and see how much it saves (the gain).
- Tree length now 20; 6 points have a positive gain, the best is (4, 3), saving 3.

### Add Steiner point s1 `g09` (00:02:22.111)

- Add Steiner point s1 = (4, 3). It has 3 links (degree 3, so it stays). The new MST is 17.

### 1-Steiner round 2: gains `g10` (00:02:31.933)

- 1-Steiner round 2: try adding each Hanan point, recompute the MST and see how much it saves (the gain).
- Tree length now 17; 2 points have a positive gain, the best is (5, 4), saving 1 (tied with (6, 6); take the smaller x).

### Add Steiner point s2 `g11` (00:02:51.000)

- Add Steiner point s2 = (5, 4). It has 3 links (degree 3, so it stays). The new MST is 16.

### No gain left: stop `g12` (00:03:00.822)

- Round 3: no Hanan point shortens the tree any more (largest gain 0), so stop.
- The result is 16.

## IV · The result

### Three numbers side by side `g13` (00:03:11.033)

- Trying every set of up to 3 Hanan points, the shortest is 16: here the heuristic found the optimum.
- Side by side: HPWL 15 ≤ Steiner tree 16 ≤ spanning tree 20.

### Summary `g99` (00:03:25.878)

- HPWL 15 is a lower bound, cheap enough to compute millions of times; the Steiner tree 16 is the shortest wiring; the spanning tree 20 may not branch in between.
- Step through it again in part 03.6 of the lesson page.
