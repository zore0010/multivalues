# Scoring (draft)

Status: implemented for the twelve-axis base test. Bands and wording are still open to review.

## Answers

Each answer on the 5-point scale maps to a signed value:

| Answer | Value |
|---|---|
| Strongly agree | +2 |
| Agree | +1 |
| Neutral or it depends | 0 |
| Disagree | -1 |
| Strongly disagree | -2 |

## The twelve axes

| Group | Axis | Pole A | Pole B |
|---|---|---|---|
| Economy | Ownership | Private | Public |
| Economy | Direction | Free market | Planning |
| Economy | Trade | Open | Protected |
| State | Order | Liberty | Authority |
| State | Mandate | Open contest | Strong leadership |
| State | Territory | Devolved | Unified |
| Society | Customs | Tradition | Progress |
| Society | Faith | Secular | Faith-led |
| Society | Belonging | Plurality | Shared identity |
| Society | Innovation | Technology | Nature |
| World | Force | Negotiation | Armed strength |
| World | Sovereignty | Global cooperation | National independence |

Every axis has five statements. Each statement is tagged with the pole that agreeing pushes toward (`agree_pole` in `data/base-60.json`).

## Per-axis pole split

For each question with value `v`:

- If the agreed pole is A, add `max(v, 0)` to A's total and `max(-v, 0)` to B's total.
- If the agreed pole is B, add `max(v, 0)` to B's total and `max(-v, 0)` to A's total.
- Neutral answers add nothing to either side.

The totals are then averaged over the number of statements tagged to each pole, so an axis with three statements on one side and two on the other does not favour the larger side when every statement is answered consistently:

- Mean A = A's total / number of statements tagged to A
- Mean B = B's total / number of statements tagged to B
- Pole A % = Mean A / (Mean A + Mean B) x 100
- Pole B % = 100 - Pole A %

Rounding is to the nearest whole percent. The two shares always add to 100.

If Mean A + Mean B = 0 (no answers, or every answer neutral), show 50 / 50 with `Neutral` and note that no committed answer was given.

## Bands

The band describes the leading pole's share:

- 50 to 55%: Centrist
- 56 to 65%: Moderate
- 66 to 80%: Strong
- Above 80%: Very strong

The result page never turns the whole profile into a single label. It reports each axis separately, plus a summary of the strongest lean and the most balanced axis.

## Matching examples

`data/references.json` holds thinkers, country examples and ideologies. Each entry is tagged with one to four poles across different axes.

For one entry:

- Keep the poles whose axes have a committed answer. An entry needs at least two kept poles to be ranked.
- Fit = the average of your shares on those poles, rounded to a whole percent. 50 means neutral across the entry's positions; 100 means you lean fully toward all of them.
- Ties are broken by more kept poles (more evidence), then by name.

The top eight ideologies are shown on the results page: the closest three as cards with descriptions, then five more as compact rows without descriptions. The top six thinkers and countries follow in their own ranked lists. The per-axis related lists are simpler: they show every entry tagged with the pole you lean toward on that axis, including entries with a single tag.

A high fit means the stated positions line up. It is not a personality label, an endorsement, or a complete list.

## Open points

- Review the wording of statements 40 (religion in public schools) and 43 (newcomers adopting language and customs); both were flagged as contested in the draft.
- Confirm the strength bands after seeing real profiles.
- Consider whether entries tagged with both poles of one axis (mixed systems, federalism) should be handled differently from entries tagged with one pole per axis.
