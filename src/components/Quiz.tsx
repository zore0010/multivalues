import { DIAL_ORDER, SCALE } from '../lib/scoring';
import type { AxisResult } from '../lib/scoring';
import type { Question } from '../lib/types';
import { Glyph } from './Glyph';

interface QuizProps {
  question: Question;
  index: number;
  total: number;
  selected: number | undefined;
  axes: AxisResult[];
  /** One flag per statement, in order: has it been answered? */
  done: boolean[];
  canGoBack: boolean;
  onAnswer: (value: number) => void;
  onBack: () => void;
  onExit: () => void;
}

export function Quiz({
  question,
  index,
  total,
  selected,
  axes,
  done,
  canGoBack,
  onAnswer,
  onBack,
  onExit,
}: QuizProps) {
  const current = axes.find((a) => a.id === question.axis);
  const selectedLabel = SCALE.find((s) => s.value === selected)?.label;

  // Ticks are grouped by axis. Statements are stored in axis order, so each group is contiguous.
  let offset = 0;
  const groups = axes.map((a) => {
    const start = offset;
    offset += a.total;
    return { id: a.id, start, length: a.total };
  });

  return (
    <section className="quiz">
      <div className="quiz-head">
        <span className="axis-name">
          <Glyph id={question.axis} size={18} />
          {current?.name}
        </span>
        <span className="count">{index + 1} of {total}</span>
      </div>

      <div className="ticks" aria-hidden="true">
        {groups.map((g) => (
          <div key={g.id} className="tick-group">
            {Array.from({ length: g.length }, (_, k) => {
              const i = g.start + k;
              const state = i === index ? 'current' : done[i] ? 'done' : 'todo';
              return <span key={i} className={`tick ${state}`} />;
            })}
          </div>
        ))}
      </div>

      <h1 className="statement">{question.text}</h1>

      <div className="rule" role="radiogroup" aria-label="Your answer">
        {DIAL_ORDER.map((option, i) => {
          const isSelected = selected === option.value;
          const magnitude = Math.abs(option.value);
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${option.label} (key ${i + 1})`}
              className={isSelected ? 'rule-option selected' : 'rule-option'}
              onClick={() => onAnswer(option.value)}
            >
              <span className={`rule-mark mag-${magnitude}`} aria-hidden="true" />
              <kbd aria-hidden="true">{i + 1}</kbd>
            </button>
          );
        })}
      </div>
      <div className="rule-ends" aria-hidden="true">
        <span>Strongly disagree</span>
        <span className="rule-now">{selectedLabel ?? 'No answer yet'}</span>
        <span>Strongly agree</span>
      </div>

      <div className="nav">
        <button type="button" className="text-button" onClick={onBack} disabled={!canGoBack}>
          Back
        </button>
        <button type="button" className="text-button" onClick={onExit}>
          Save and leave
        </button>
      </div>
    </section>
  );
}
