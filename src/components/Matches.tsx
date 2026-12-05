import type { AxisResult } from '../lib/scoring';
import { REFERENCES, type ReferenceEntry } from '../lib/references';
import { topMatches, type Match, type PoleMatch } from '../lib/match';

interface MatchesProps {
  results: AxisResult[];
}

interface Row {
  id: string;
  name: string;
  meta: string;
  fit: number;
  poles: PoleMatch[];
}

function toRows<T extends ReferenceEntry>(matches: Match<T>[], meta: (entry: T) => string): Row[] {
  return matches.map((m) => ({
    id: m.entry.id,
    name: m.entry.name,
    meta: meta(m.entry),
    fit: m.fit,
    poles: m.poles,
  }));
}

/**
 * The closest thinkers and country examples for the profile as a whole.
 * Fit is the average of your shares on the poles an entry is tagged with.
 * Fewer than three axes of evidence gives "Limited evidence" instead of a percentage.
 */
export function Matches({ results }: MatchesProps) {
  const top = topMatches(REFERENCES, results);

  const groups: Array<{ key: string; title: string; rows: Row[] }> = [
    {
      key: 'thinkers',
      title: 'Thinkers',
      rows: toRows(top.thinkers, (e) => `${e.dates} · ${e.note}`),
    },
    {
      key: 'countries',
      title: 'Countries and eras',
      rows: toRows(top.countries, (e) => `${e.period ? `${e.period} · ` : ''}${e.note}`),
    },
  ];

  const empty = groups.every((g) => g.rows.length === 0);

  return (
    <section className="matches" aria-labelledby="matches-title">
      <h2 id="matches-title">Closest thinkers and countries</h2>
      <p className="matches-intro">
        Ranked by how closely each example sits to your whole profile. Fit is the average of your
        shares on the axes where the example takes a position, so it rewards agreement across
        several axes, not one strong answer.
      </p>

      {empty && (
        <p className="related-empty">
          Not enough committed answers to rank thinkers or countries yet. Answer more statements to
          see matches.
        </p>
      )}

      {!empty && (
        <div className="match-groups">
          {groups.map((group) =>
            group.rows.length === 0 ? null : (
              <div key={group.key} className="match-group">
                <h3>{group.title}</h3>
                <ol>
                  {group.rows.map((m) => (
                    <li key={m.id} className="match">
                      <div className="match-head">
                        <span className="match-name">{m.name}</span>
                        <span className="match-score">
                          {m.poles.length < 3 ? (
                            'Limited evidence'
                          ) : (
                            <>
                              {m.fit}%<small>fit</small>
                            </>
                          )}
                        </span>
                      </div>
                      <p className="match-note">{m.meta}</p>
                      <div className="match-poles">
                        <span className="match-tags">{m.poles.length} of 12 axes</span>
                        {m.poles.map((p) => (
                          <span key={p.pole} style={{ color: `var(--pole-${p.pole})` }}>
                            {p.label} {p.share}%
                          </span>
                        ))}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ),
          )}
        </div>
      )}

      <p className="related-foot">
        Examples are not endorsements, and the list is not complete. A high fit means the
        positions match, not that the label fits you.
      </p>
    </section>
  );
}
