# J04 — Survive winter

I want both residents to stay healthy until spring.

Start on the first day of Year 1 with Ash and Fir in one lodge, five fields and 22 berries. Spend the last berries on a sixth field. Make no further purchases for 100 days.

**Success** — On spring day one, both original residents have 100% health. The balance is about 190 berries. The display can show `<190.00` when the underlying balance is slightly below the rounded amount.

**Playtest** — Which figures help the player decide whether spending the last berries is safe?

**Manual follow-up** — For a harder comparison, repeat with four healthy residents, two lodges, six bare fields and 340 berries. Without spending or replacements all four die on winter day 68. When does the player decide to intervene?

[Automated check](../../tests/e2e/journeys/survive-winter.spec.ts)
