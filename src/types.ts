export type DepartmentId = 'ban_hang' | 'soan_don' | 'bep' | 'quan_ly';

export type QuestionType =
  | 'text'
  | 'number'
  | 'single'
  | 'multi'
  | 'likert'
  | 'open'
  | 'single_with_number'
  | 'multi_number';

export interface Choice {
  /** Stable value used for storage; usually the label without "Khác: ____" */
  value: string;
  /** Display label */
  label: string;
  /** When selected, also collect a number (e.g., "Có, thường hướng dẫn ___ người") */
  withNumber?: { unit?: string };
  /** When selected, show a free-text "Khác" input */
  isOther?: boolean;
}

export interface NumberSubField {
  /** Suffix used to build the persisted key, e.g. "facebook_messenger_percent" */
  key: string;
  label: string;
  unit?: string;
  /** When true, validate 0–100 */
  isPercent?: boolean;
}

export interface Question {
  /** Hierarchical code preserved from the source markdown, e.g. "1.4.7" */
  code: string;
  /** Question text */
  text: string;
  type: QuestionType;
  required?: boolean;
  /** Unit suffix shown next to a number input */
  unit?: string;
  /** Optional placeholder/hint */
  placeholder?: string;
  /** Choices for single/multi/single_with_number */
  choices?: Choice[];
  /** Sub-fields for multi_number (e.g., percentages per channel) */
  subFields?: NumberSubField[];
  /** Optional follow-up text input shown alongside the answer (e.g., "giờ cao điểm thường là: ____") */
  extraText?: { key: string; label: string; placeholder?: string };
  /** Likert options */
  likert?: {
    /** When true, ask for a "lý do" textarea */
    reason?: boolean;
    /** When true, only require reason if score is 1 or 2 */
    reasonOnLow?: boolean;
    lowLabel?: string;
    highLabel?: string;
  };
  /** Restrict number input to non-negative */
  nonNegative?: boolean;
}

export interface Section {
  /** Section id like "1.1" */
  id: string;
  title: string;
  questions: Question[];
}

export interface Department {
  id: DepartmentId;
  name: string;
  shortName: string;
  description: string;
  /** First section is "Thông tin người trả lời"; the field code for the respondent's name. */
  nameQuestionCode: string;
  sections: Section[];
}

/** A flat answers record. Keys are question codes (or sub-keys for multi-number/extra). */
export type AnswerValue =
  | string
  | string[]
  | number
  | null
  | undefined
  | { value: string; otherText?: string; numberValue?: number };

export type Answers = Record<string, AnswerValue>;

export interface SubmitPayload {
  response_id: string;
  department: DepartmentId;
  respondent_name: string;
  source_url: string;
  answers: Record<string, string | number | null>;
}

export interface SubmitResponse {
  ok: boolean;
  response_id?: string;
  message?: string;
}
