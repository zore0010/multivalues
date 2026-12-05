import { leadingPole, type AxisResult } from '../lib/scoring';
import { POLE_LABEL, poleTone } from '../lib/palette';
import { referencesFor } from '../lib/references';

interface RelatedProps {
  result: AxisResult;
}

/**
 * Examples for the pole you lean toward on one axis: thinkers, countries and ideologies.
 * Collapsed by default, so the results page stays short.
 */
export function Related({ result }: RelatedProps) {
  const pole = leadingPole(result);
  if (!pole) {
    return (
      <p className="related-empty">
        No clear lean on this axis, so no examples are shown.
      </p>
    );
  }

  const refs = referencesFor(pole);
  const label = POLE_LABEL[pole] ?? pole;
  const side = pole === result.poleA ? 'a' : 'b';
  const colour = poleTone(result.id, side);
  const count = refs.thinkers.length + refs.countries.length + refs.ideologies.length;

  if (count === 0) {
    return <p className="related-empty">No reference examples for this pole yet.</p>;
  }

  return (
    <details className="related">
      <summary style={{ color: colour }}>
        Related to {label}: {refs.thinkers.length} thinkers, {refs.countries.length} countries,
        {' '}{refs.ideologies.length} ideologies
      </summary>

      {refs.thinkers.length > 0 && (
        <div className="related-group">
          <h3>Thinkers</h3>
          <ul>
            {refs.thinkers.map((t) => (
              <li key={t.id}>
                <span className="related-name">{t.name}</span>
                <span className="related-dates">{t.dates}</span>
                <span className="related-note">{t.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {refs.countries.length > 0 && (
        <div className="related-group">
          <h3>Countries and eras</h3>
          <ul>
            {refs.countries.map((c) => (
              <li key={c.id}>
                <span className="related-name">
                  {c.name}{c.period ? `, ${c.period}` : ''}
                </span>
                <span className="related-note">{c.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {refs.ideologies.length > 0 && (
        <div className="related-group">
          <h3>Ideologies</h3>
          <ul>
            {refs.ideologies.map((i) => (
              <li key={i.id}>
                <span className="related-name">{i.name}</span>
                <span className="related-note">{i.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="related-foot">
        Examples are shown for this pole only. They are not endorsements, and the list is not complete.
      </p>
    </details>
  );
}
