import type { Department, Question } from '../types';

/**
 * Internal form state: a flat string map keyed by question code or `${code}.${subKey}`.
 * Multi-choice values are stored as JSON arrays (string[]) under the bare code; everything
 * else is stored as a plain string for ergonomic input handling.
 */
export type FormState = Record<string, string>;

const MULTI_KEY = (code: string) => `__multi__:${code}`;

export function getMulti(state: FormState, code: string): string[] {
  const raw = state[MULTI_KEY(code)];
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) return parsed.filter((v): v is string => typeof v === 'string');
    return [];
  } catch {
    return [];
  }
}

export function setMulti(state: FormState, code: string, values: string[]): FormState {
  return { ...state, [MULTI_KEY(code)]: JSON.stringify(values) };
}

/** Subkey for "Khác" free text on single/multi choice questions. */
export const otherKey = (code: string) => `${code}.khac`;
/** Subkey for the "lý do" textarea attached to a Likert question. */
export const reasonKey = (code: string) => `${code}.reason`;
/** Subkey for the conditional number on a `single_with_number` question. */
export const numberKey = (code: string) => `${code}.so`;
/** Subkey for an `extraText` follow-up. */
export const extraKey = (code: string, key: string) => `${code}.${key}`;
/** Subkey for a `multi_number` sub-field. */
export const subKey = (code: string, key: string) => `${code}.${key}`;

/**
 * Given a question and the form state, return whether the user has provided any answer.
 * Used for the progress bar.
 */
export function isAnswered(q: Question, state: FormState): boolean {
  const v = state[q.code];
  switch (q.type) {
    case 'text':
    case 'open':
      return !!(v && v.trim());
    case 'number':
      return v !== undefined && v !== '';
    case 'single':
      return !!v;
    case 'likert':
      return !!v;
    case 'multi':
      return getMulti(state, q.code).length > 0;
    case 'single_with_number':
      return !!v;
    case 'multi_number':
      return (q.subFields || []).some((sf) => {
        const sv = state[subKey(q.code, sf.key)];
        return sv !== undefined && sv !== '';
      });
    default:
      return false;
  }
}

/**
 * Flatten the form state into the final `answers` map sent to the backend.
 * Keys match the structure documented in README — question codes plus dotted sub-keys
 * (e.g. "1.4.3.facebook_messenger_percent", "1.5.1.reason", "1.1.5.so").
 *
 * - Multi-choice → "; "-joined string with "Khác" expanded to "Khác: ...".
 * - Single choice with "Khác" selected → "Khác: ..." in the value.
 * - Likert → score as a number, plus a "<code>.reason" string.
 * - Multi-number → one numeric value per sub-field key.
 * - Empty fields are omitted from the output.
 */
export function flattenAnswers(
  dept: Department,
  state: FormState,
): Record<string, string | number | null> {
  const out: Record<string, string | number | null> = {};
  const set = (k: string, v: string | number | null) => {
    if (v === null) return;
    if (typeof v === 'string' && v.trim() === '') return;
    out[k] = typeof v === 'string' ? v.trim() : v;
  };

  for (const sec of dept.sections) {
    for (const q of sec.questions) {
      const v = state[q.code];
      switch (q.type) {
        case 'text':
        case 'open':
          set(q.code, v ?? '');
          break;
        case 'number': {
          if (v !== undefined && v !== '') {
            const n = Number(v);
            if (!Number.isNaN(n)) set(q.code, n);
          }
          break;
        }
        case 'single': {
          if (v) {
            const choice = q.choices?.find((c) => c.value === v);
            if (choice?.isOther) {
              const txt = (state[otherKey(q.code)] || '').trim();
              set(q.code, txt ? `Khác: ${txt}` : 'Khác');
            } else {
              set(q.code, v);
            }
          }
          break;
        }
        case 'multi': {
          const values = getMulti(state, q.code);
          if (values.length) {
            const expanded = values.map((val) => {
              const choice = q.choices?.find((c) => c.value === val);
              if (choice?.isOther) {
                const txt = (state[otherKey(q.code)] || '').trim();
                return txt ? `Khác: ${txt}` : 'Khác';
              }
              return val;
            });
            set(q.code, expanded.join('; '));
          }
          break;
        }
        case 'likert': {
          if (v) {
            const n = Number(v);
            if (!Number.isNaN(n)) set(q.code, n);
            const reason = (state[reasonKey(q.code)] || '').trim();
            if (reason) set(reasonKey(q.code), reason);
          }
          break;
        }
        case 'single_with_number': {
          if (v) {
            set(q.code, v);
            const numStr = state[numberKey(q.code)];
            if (numStr !== undefined && numStr !== '') {
              const n = Number(numStr);
              if (!Number.isNaN(n)) set(numberKey(q.code), n);
            }
          }
          break;
        }
        case 'multi_number': {
          for (const sf of q.subFields || []) {
            const sv = state[subKey(q.code, sf.key)];
            if (sv !== undefined && sv !== '') {
              const n = Number(sv);
              if (!Number.isNaN(n)) set(subKey(q.code, sf.key), n);
            }
          }
          break;
        }
      }
      if (q.extraText) {
        const txt = state[extraKey(q.code, q.extraText.key)];
        if (txt && txt.trim()) set(extraKey(q.code, q.extraText.key), txt.trim());
      }
    }
  }
  return out;
}

/**
 * Validate required questions. Returns the codes of unanswered required questions.
 */
export function findMissingRequired(dept: Department, state: FormState): string[] {
  const missing: string[] = [];
  for (const sec of dept.sections) {
    for (const q of sec.questions) {
      if (q.required && !isAnswered(q, state)) missing.push(q.code);
    }
  }
  return missing;
}

export function countAnswered(
  dept: Department,
  state: FormState,
): { answered: number; total: number } {
  let answered = 0;
  let total = 0;
  for (const sec of dept.sections) {
    for (const q of sec.questions) {
      total += 1;
      if (isAnswered(q, state)) answered += 1;
    }
  }
  return { answered, total };
}
