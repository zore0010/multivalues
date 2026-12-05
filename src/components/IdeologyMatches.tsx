import type { AxisResult } from '../lib/scoring';
import { REFERENCES } from '../lib/references';
import { rankMatches, splitRanked } from '../lib/match';
import { POLE_ICON } from '../lib/palette';
import { Icon } from './Icon';

interface IdeologyMatchesProps {
  results: AxisResult[];
}

/**
 * The closest ideologies, as cards, followed by a compact list.
 * Cards keep the description; the compact rows show only rank, name and fit.
 * Fewer than three axes of evidence gives "Limited evidence" instead of a percentage.
 */
export function IdeologyMatches({ results }: IdeologyMatchesProps) {
  const { cards, more } = splitRanked(rankMatches(REFERENCES.ideologies, results, 8), 3);

  return (
    <section className="ideologies" aria-labelledby="ideologies-title">
      <h2 id="ideologies-title">Closest ideologies</h2>
      <p className="ideologies-intro">
        Ranked by how closely each ideology sits to your whole profile. Fit is the average of your
        shares on the axes where the ideology takes a position.
      </p>

      {cards.length === 0 && (
        <p className="related-empty">
          Not enough committed answers to rank ideologies yet. Answer more statements to see
          matches.
        </p>
      )}

      {cards.length > 0 && (
        <>
          <div className="ideology-cards">
            {cards.map((m, i) => {
              const accent = m.poles[0] ? `var(--pole-${m.poles[0].pole})` : 'var(--ink)';
              return (
                <article key={m.entry.id} className="ideology-card">
                  <div className="ideology-card-top">
                    <span className="ideology-rank">Match {i + 1}</span>
                    <span className="ideology-count">{m.poles.length} of 12 axes</span>
                  </div>

                  <h3>{m.entry.name}</h3>

                  <div className="ideology-fit">
                    {m.poles.length < 3 ? (
                      <span className="fit-limited">Limited evidence</span>
                    ) : (
                      <>
                        <span className="fit-number">
                          {m.fit}
                          <small>%</small>
                        </span>
                        <span className="fit-word">fit</span>
                      </>
                    )}
                  </div>

                  {m.poles.length >= 3 && (
                    <div
                      className="fit-meter"
                      role="img"
                      aria-label={`${m.fit}% fit`}
                      style={{ color: accent }}
                    >
                      <span style={{ width: `${m.fit}%` }} />
                    </div>
                  )}

                  <p className="ideology-note">{m.entry.note}</p>

                  <div className="pole-chips">
                    {m.poles.map((p) => (
                      <span
                        key={p.pole}
                        className="pole-chip"
                        style={{ color: `var(--pole-${p.pole})` }}
                      >
                        <Icon name={POLE_ICON[p.pole] ?? 'question-mark'} size={14} />
                        {p.label}
                        <b>{p.share}%</b>
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          {more.length > 0 && (
            <div className="ideology-more">
              <h3>More ideologies</h3>
              <ol>
                {more.map((m, i) => (
                  <li key={m.entry.id} className="ideology-row">
                    <span className="ideology-row-rank">{i + 4}</span>
                    <span className="ideology-row-name">{m.entry.name}</span>
                    <span className="ideology-row-fit">
                      {m.poles.length < 3 ? 'Limited' : `${m.fit}%`}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </>
      )}

      <p className="related-foot">
        Examples are not endorsements, and the list is not complete. A high fit means the positions
        match, not that the label fits you.
      </p>
    </section>
  );
}
