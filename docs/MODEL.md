# Exact bounded domino cover

State blocked integer0..4095 and orientation mode0..3. Mode bit1 horizontal, bit2 vertical; zero none. Free mask 4095 XOR blocked. At first available row-major index only right/lower neighbors can still be free; branch on allowed adjacent dominoes, remove both bits, and recurse. Empty mask is one completed cover, first deterministic witness. Unsolvable is count0 and null witness; empty cover is count1 and empty array. Counting placement covers, not tile order or symmetry classes.

Independent oracle enumerates seventeen placements by Manhattan adjacency from unordered cell pairs, exhausts 2^17 subsets, rejects overlapping subsets, records exact mask and mode. Compare all4096 masks ×4 modes, actual witness membership, orientations, disjointness and full cover. SVG coordinates fixed origin16+44 column/row; real horizontal84×40, vertical40×84 inset2. History clones state, cap32 and valid distinct Apply.
