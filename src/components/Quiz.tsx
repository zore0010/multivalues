import { DIAL_ORDER, SCALE } from '../lib/scoring';
import type { AxisResult } from '../lib/scoring';
import type { Question } from '../lib/types';
import { AXIS_ICON, AXIS_POLES, groupTone, poleTone } from '../lib/palette';
import { Icon } from './Icon';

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

/** Colour of the pole a chosen answer leans toward. Neutral answers stay ink. */
function leanColour(question: Question, value: number | undefined): string {
  if (value === undefined || value === 0) return 'var(--ink)';
  const [a] = AXIS_POLES[question.axis] ?? [''];
  const agreeSide = question.agree_pole === a ? 'a' : 'b';
  const side = value > 0 ? agreeSide : agreeSide === 'a' ? 'b' : 'a';
  return poleTone(question.axis, side);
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
  const tone = groupTone(question.axis);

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
        <span className="axis-name" style={{ color: tone }}>
          <Icon name={AXIS_ICON[question.axis]} size={24} />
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
              return <span key={i} className={`tick ${state}`} style={{ background: state === 'todo' ? undefined : groupTone(g.id) }} />;
            })}
          </div>
        ))}
      </div>

      <h1 className="statement">{question.text}</h1>

      <div className="rule" role="radiogroup" aria-label="Your answer">
        {DIAL_ORDER.map((option, i) => {
          const isSelected = selected === option.value;
          const magnitude = Math.abs(option.value);
          const colour = isSelected ? leanColour(question, option.value) : undefined;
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
              <span className={`rule-mark mag-${magnitude}`} style={colour ? { background: colour } : undefined} aria-hidden="true" />
              <kbd aria-hidden="true">{i + 1}</kbd>
            </button>
          );
        })}
      </div>
      <div className="rule-ends" aria-hidden="true">
        <span>Strongly disagree</span>
        <span className="rule-now" style={{ color: leanColour(question, selected) }}>{selectedLabel ?? 'No answer yet'}</span>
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
