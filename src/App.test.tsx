import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import App from './App';
import raw from '../data/base-60.json';

const questions = (raw as unknown as { questions: { id: string }[] }).questions;
const ids = questions.map((q) => q.id);
const KEY = 'multivalues:base-60:progress:v4';

function saved(): { answers: Record<string, number>; index: number } {
  return JSON.parse(window.localStorage.getItem(KEY) ?? 'null');
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('App', () => {
  it('offers to start when nothing is saved', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Start' })).toBeTruthy();
  });

  it('saves each answer as soon as it is given', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    fireEvent.click(screen.getByRole('radio', { name: /Strongly agree/ }));

    const progress = saved();
    expect(progress.answers[ids[0]]).toBe(3);
    expect(progress.index).toBe(1);
    expect(document.querySelector('.quiz-meta')?.textContent).toContain('2 of 60');
    expect(screen.getByRole('progressbar', { name: 'Test progress' })).toBeTruthy();
  });

  it('answers with keys 1 to 7, top to bottom in the list', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    fireEvent.keyDown(window, { key: '2' });
    expect(saved().answers[ids[0]]).toBe(2);
    fireEvent.keyDown(window, { key: '5' });
    expect(saved().answers[ids[1]]).toBe(-1);
    fireEvent.keyDown(window, { key: '7' });
    expect(saved().answers[ids[2]]).toBe(-3);
  });

  it('resumes from saved progress', () => {
    const answers = Object.fromEntries(ids.slice(0, 5).map((id) => [id, 1]));
    window.localStorage.setItem(KEY, JSON.stringify({ answers, index: 5 }));

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(document.querySelector('.quiz-meta')?.textContent).toContain('6 of 60');
  });

  it('ignores corrupted saved data and starts fresh', () => {
    window.localStorage.setItem(KEY, '{not json');
    render(<App />);
    expect(screen.getByRole('button', { name: 'Start' })).toBeTruthy();
  });

  it('drops saved answers that are not valid for this test', () => {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ answers: { BOGUS: 3, [ids[0]]: 99 }, index: 0 }),
    );
    render(<App />);
    expect(screen.getByRole('button', { name: 'Start' })).toBeTruthy();
  });

  it('completes all 60 statements and shows the twelve axes', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    for (let i = 0; i < ids.length; i++) {
      fireEvent.keyDown(window, { key: '1' });
    }

    expect(Object.keys(saved().answers)).toHaveLength(60);
    const heading = screen.getByRole('heading', { level: 1, name: 'Your results' });
    expect(heading).toBeTruthy();

    const main = heading.closest('section') as HTMLElement;
    for (const name of [
      'Ownership',
      'Direction',
      'Trade',
      'Order',
      'Mandate',
      'Territory',
      'Customs',
      'Faith',
      'Belonging',
      'Innovation',
      'Force',
      'Sovereignty',
    ]) {
      expect(within(main).getByRole('heading', { name })).toBeTruthy();
    }

    expect(within(main).getByRole('heading', { name: 'Closest ideologies' })).toBeTruthy();
    expect(within(main).getByRole('heading', { name: 'Closest thinkers and countries' })).toBeTruthy();
  });

  it('shows results from a saved, finished test', () => {
    const answers = Object.fromEntries(ids.map((id) => [id, 0]));
    window.localStorage.setItem(KEY, JSON.stringify({ answers, index: 59 }));

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'See results' }));
    expect(screen.getByRole('heading', { name: 'Your results' })).toBeTruthy();
    expect(screen.getAllByText('Neutral on this axis. No committed answers.')).toHaveLength(12);
    expect(screen.getByText(/Not enough committed answers to rank ideologies yet/)).toBeTruthy();
    expect(screen.getByText(/Not enough committed answers to rank thinkers or countries yet/)).toBeTruthy();
  });

  it('start over clears saved answers after confirmation', () => {
    const answers = { [ids[0]]: 3 };
    window.localStorage.setItem(KEY, JSON.stringify({ answers, index: 1 }));
    render(<App />);

    const original = window.confirm;
    window.confirm = () => true;
    try {
      fireEvent.click(screen.getByRole('button', { name: 'Start over' }));
    } finally {
      window.confirm = original;
    }

    expect(window.localStorage.getItem(KEY)).toBeNull();
    expect(screen.getByRole('button', { name: 'Start' })).toBeTruthy();
  });

  it('switches theme and remembers it', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem('multivalues:theme')).toBe('dark');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to light theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});
