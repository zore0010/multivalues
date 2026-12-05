export interface AxisDef {
  name: string;
  /** Which of the four groups the axis belongs to: economy, state, society, world. */
  group: string;
  poles: [string, string];
  labels: Record<string, string>;
}

export interface Question {
  id: string;
  axis: string;
  text: string;
  agree_pole: string;
}

export interface QuestionSet {
  version: string;
  status: string;
  axes: Record<string, AxisDef>;
  questions: Question[];
}
