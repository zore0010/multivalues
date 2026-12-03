import { useEffect, useMemo, useState } from 'react';
import questionSetRaw from '../data/base-60.json';
import type { QuestionSet } from './lib/types';
import { computeAxes, DIAL_ORDER } from './lib/scoring';
import { loadProgress, saveProgress, clearProgress } from './lib/storage';
import { Home } from './components/Home';
import { Quiz } from './components/Quiz';
import { Results } from './components/Results';

const questionSet = questionSetRaw as unknown as QuestionSet;
const QUESTIONS = questionSet.questions;
const TOTAL = QUESTIONS.length;
const VALID_IDS = new Set(QUESTIONS.map((q) => q.id));

type View = 'home' | 'quiz' | 'results';
type Theme = 'light' | 'dark';

const THEME_KEY = 'multivalues:theme';

function initialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Storage unavailable: fall through to the system setting.
  }
  const query =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;
  return query?.matches ? 'dark' : 'light';
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [view, setView] = useState<View>('home');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);

  // Restore saved progress once on load.
  useEffect(() => {
    const saved = loadProgress(VALID_IDS, TOTAL);
    if (saved) {
      setAnswers(saved.answers);
      setIndex(saved.index);
    }
    setReady(true);
  }, []);

  // Save after every change, but only after the restore has finished.
  // An empty test is not stored, so "start over" leaves nothing behind.
  useEffect(() => {
    if (!ready) return;
    if (Object.keys(answers).length === 0 && index === 0) {
      clearProgress();
    } else {
      saveProgress({ answers, index });
    }
  }, [answers, index, ready]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Theme still applies for this visit.
    }
  }, [theme]);

  const answered = Object.keys(answers).length;
  const axes = useMemo(() => computeAxes(questionSet, answers), [answers]);
  const done = useMemo(() => QUESTIONS.map((q) => answers[q.id] !== undefined), [answers]);

  function firstUnanswered(from: number, next: Record<string, number>): number {
    for (let k = 0; k < TOTAL; k++) {
      const i = (from + k) % TOTAL;
      if (next[QUESTIONS[i].id] === undefined) return i;
    }
    return -1;
  }

  function choose(value: number) {
    const question = QUESTIONS[index];
    const next = { ...answers, [question.id]: value };
    setAnswers(next);

    if (index < TOTAL - 1) {
      setIndex(index + 1);
    } else if (Object.keys(next).length === TOTAL) {
      setView('results');
    } else {
      setIndex(firstUnanswered(0, next));
    }
  }

  // Keys 1 to 7 answer the current statement, counting left to right on the dial.
  useEffect(() => {
    if (view !== 'quiz') return;
    const onKey = (event: KeyboardEvent) => {
      const n = Number(event.key);
      if (Number.isInteger(n) && n >= 1 && n <= DIAL_ORDER.length) {
        choose(DIAL_ORDER[n - 1].value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function startQuiz() {
    const first = QUESTIONS.findIndex((q) => answers[q.id] === undefined);
    setIndex(first === -1 ? 0 : first);
    setView('quiz');
  }

  function restart() {
    if (!window.confirm('Clear all saved answers? This cannot be undone.')) return;
    clearProgress();
    setAnswers({});
    setIndex(0);
    setView('home');
  }

  return (
    <div className="shell">
      <header className="topbar">
        <button type="button" className="wordmark" onClick={() => setView('home')}>
          multivalues
        </button>
        <button
          type="button"
          className="text-button"
          aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        >
          {theme === 'light' ? 'Dark' : 'Light'}
        </button>
      </header>

      <main>
        {ready && view === 'home' && (
          <Home
            results={axes}
            answered={answered}
            total={TOTAL}
            onStart={startQuiz}
            onContinue={startQuiz}
            onResults={() => setView('results')}
            onRestart={restart}
          />
        )}

        {ready && view === 'quiz' && (
          <Quiz
            question={QUESTIONS[index]}
            index={index}
            total={TOTAL}
            selected={answers[QUESTIONS[index].id]}
            axes={axes}
            done={done}
            canGoBack={index > 0}
            onAnswer={choose}
            onBack={() => setIndex((i) => Math.max(0, i - 1))}
            onExit={() => setView('home')}
          />
        )}

        {ready && view === 'results' && (
          <Results axes={axes} onBack={startQuiz} onRestart={restart} />
        )}
      </main>
    </div>
  );
}
