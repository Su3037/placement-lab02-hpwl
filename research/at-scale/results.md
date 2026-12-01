# HPWL against the exact Steiner tree: results

Random nets, integer pins in a 64 × 64 window, seed 2026. RSMT is exact (Dreyfus-Wagner on the Hanan grid).

## Accuracy: RSMT / HPWL

| pins | nets | HPWL exact | RSMT/HPWL mean | p10 | p90 | max | RISA q(n) | RMST/RSMT mean | star/RSMT mean | clique/RSMT mean |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 400 | 100% | 1.000 | 1.000 | 1.000 | 1.000 | 1.000 | 1.000 | 1.000 | 1.000 |
| 3 | 400 | 100% | 1.000 | 1.000 | 1.000 | 1.000 | 1.000 | 1.079 | 1.000 | 1.333 |
| 4 | 400 | 38% | 1.060 | 1.000 | 1.178 | 1.388 | 1.083 | 1.098 | 1.260 | 1.578 |
| 5 | 400 | 8% | 1.123 | 1.012 | 1.267 | 1.391 | 1.154 | 1.107 | 1.333 | 1.783 |
| 6 | 400 | 2% | 1.183 | 1.043 | 1.330 | 1.469 | 1.221 | 1.111 | 1.521 | 1.979 |
| 7 | 400 | 0% | 1.241 | 1.101 | 1.378 | 1.573 | 1.282 | 1.119 | 1.600 | 2.143 |
| 8 | 400 | 0% | 1.310 | 1.161 | 1.442 | 1.603 | 1.339 | 1.113 | 1.762 | 2.311 |
| 9 | 400 | 0% | 1.359 | 1.225 | 1.487 | 1.661 | 1.399 | 1.117 | 1.838 | 2.454 |
| 10 | 400 | 0% | 1.424 | 1.280 | 1.569 | 1.727 | 1.449 | 1.119 | 1.982 | 2.606 |

## Ranking: move one pin (the pin jumps anywhere in the window), compare the direction of change

| pins | moves | HPWL changed | same direction as RSMT | opposite direction | HPWL unchanged | of those, RSMT changed |
| --- | --- | --- | --- | --- | --- | --- |
| 2 | 1500 | 1477 | 100.0% | 0.0% | 23 | 0% |
| 3 | 1500 | 1453 | 100.0% | 0.0% | 47 | 0% |
| 4 | 1500 | 1352 | 89.9% | 9.2% | 148 | 74% |
| 5 | 1500 | 1208 | 86.3% | 11.9% | 292 | 85% |
| 6 | 1500 | 1092 | 84.5% | 13.6% | 408 | 87% |
| 7 | 1500 | 1031 | 82.5% | 15.2% | 469 | 88% |
| 8 | 1500 | 951 | 81.0% | 17.6% | 549 | 89% |
| 9 | 1500 | 893 | 83.1% | 14.2% | 607 | 87% |
| 10 | 1500 | 803 | 80.7% | 16.3% | 697 | 90% |

## Ranking: move one pin (the pin moves by at most 3 in x and in y), compare the direction of change

| pins | moves | HPWL changed | same direction as RSMT | opposite direction | HPWL unchanged | of those, RSMT changed |
| --- | --- | --- | --- | --- | --- | --- |
| 2 | 1500 | 1265 | 100.0% | 0.0% | 235 | 0% |
| 3 | 1500 | 1145 | 100.0% | 0.0% | 355 | 0% |
| 4 | 1500 | 970 | 93.7% | 3.2% | 530 | 46% |
| 5 | 1500 | 784 | 92.1% | 3.6% | 716 | 52% |
| 6 | 1500 | 728 | 90.4% | 5.4% | 772 | 58% |
| 7 | 1500 | 648 | 89.8% | 4.5% | 852 | 60% |
| 8 | 1500 | 572 | 85.5% | 6.5% | 928 | 62% |
| 9 | 1500 | 503 | 88.5% | 4.8% | 997 | 62% |
| 10 | 1500 | 473 | 87.7% | 5.1% | 1027 | 63% |

## Teacher's tiny_place

| layout | HPWL | RSMT | per net (HPWL → RSMT) |
| --- | --- | --- | --- |
| starter | 52 | 60 | AB 8→8, CD 8→8, AC 8→8, BD 8→8, ABCD 16→24, EF 4→4 |
| compact | 14 | 16 | AB 2→2, CD 2→2, AC 2→2, BD 2→2, ABCD 4→6, EF 2→2 |
