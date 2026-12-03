# Scoring (draft)

Status: proposed. The owner has not yet confirmed the scoring model.

## Answers
Each answer on the 7-point scale maps to a signed value:

| Answer | Value |
|---|---|
| Strongly agree | +3 |
| Agree | +2 |
| Somewhat agree | +1 |
| Neutral | 0 |
| Somewhat disagree | -1 |
| Disagree | -2 |
| Strongly disagree | -3 |

## Per-axis pole split
Each axis has two poles. Every statement is tagged with the pole that agreeing pushes toward (`agree_pole` in `data/base-60.json`).

For each question with value `v`:
- If the agreed pole is A, add `max(v, 0)` to A and `max(-v, 0)` to B.
- If the agreed pole is B, add `max(v, 0)` to B and `max(-v, 0)` to A.

Then for an axis:
- Pole A % = A / (A + B) x 100
- Pole B % = 100 - Pole A %

The two percentages always add to 100. Neutral answers add nothing to either pole, so they do not push the result toward either side.

If A + B = 0 (every answer neutral), show 50 / 50 with a note that the result is based on too few committed answers.

## Bands (draft)
Show the band for the leading pole:
- 50 to 55%: Centrist
- 55 to 65%: Moderate
- 65 to 80%: Strong
- Above 80%: Very strong

These cut-offs are a starting point and can be changed after review.

## Open points
- Confirm this two-pole split is the intended model, or replace it.
- Check whether neutral answers should count as half a point toward each pole.
- Decide if the band labels should appear on the result pages.
