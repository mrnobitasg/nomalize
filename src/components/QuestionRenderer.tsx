import type { Question } from '../types';
import {
  type FormState,
  extraKey,
  getMulti,
  numberKey,
  otherKey,
  reasonKey,
  setMulti,
  subKey,
} from '../utils/flatten';

interface Props {
  question: Question;
  state: FormState;
  setState: (next: FormState) => void;
  invalid?: boolean;
}

const inputCls =
  'w-full rounded-lg border border-bxf-line bg-white px-3 py-2 text-base text-bxf-ink shadow-sm focus:border-bxf-clay focus:outline-none focus:ring-2 focus:ring-bxf-clay/30';

function NumberInput({
  value,
  onChange,
  unit,
  placeholder,
  nonNegative,
  isPercent,
}: {
  value: string;
  onChange: (v: string) => void;
  unit?: string;
  placeholder?: string;
  nonNegative?: boolean;
  isPercent?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        inputMode="decimal"
        min={nonNegative || isPercent ? 0 : undefined}
        max={isPercent ? 100 : undefined}
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputCls}
      />
      {unit && <span className="shrink-0 text-sm text-bxf-muted">{unit}</span>}
    </div>
  );
}

function ExtraText({
  question,
  state,
  setState,
}: {
  question: Question;
  state: FormState;
  setState: (next: FormState) => void;
}) {
  if (!question.extraText) return null;
  const k = extraKey(question.code, question.extraText.key);
  return (
    <div className="mt-2">
      <label className="mb-1 block text-sm text-bxf-muted">{question.extraText.label}</label>
      <input
        type="text"
        value={state[k] || ''}
        onChange={(e) => setState({ ...state, [k]: e.target.value })}
        placeholder={question.extraText.placeholder}
        className={inputCls}
      />
    </div>
  );
}

export function QuestionRenderer({ question: q, state, setState, invalid }: Props) {
  const value = state[q.code] || '';

  const wrapperCls = invalid
    ? 'rounded-xl border-2 border-red-300 bg-red-50/40 p-4 sm:p-5'
    : 'rounded-xl border border-bxf-line bg-white p-4 shadow-sm sm:p-5';

  return (
    <div className={wrapperCls}>
      <div className="mb-3 flex items-start gap-3">
        <span className="shrink-0 rounded-md bg-bxf-cream-dark px-2 py-0.5 font-mono text-xs font-semibold text-bxf-ink">
          {q.code}
        </span>
        <p className="text-base font-medium leading-snug text-bxf-ink">
          {q.text}
          {q.required && <span className="ml-1 text-red-600">*</span>}
        </p>
      </div>

      {q.type === 'text' && (
        <input
          type="text"
          value={value}
          placeholder={q.placeholder}
          onChange={(e) => setState({ ...state, [q.code]: e.target.value })}
          className={inputCls}
        />
      )}

      {q.type === 'open' && (
        <textarea
          rows={3}
          value={value}
          placeholder={q.placeholder}
          onChange={(e) => setState({ ...state, [q.code]: e.target.value })}
          className={`${inputCls} min-h-[88px] resize-y`}
        />
      )}

      {q.type === 'number' && (
        <NumberInput
          value={value}
          onChange={(v) => setState({ ...state, [q.code]: v })}
          unit={q.unit}
          placeholder={q.placeholder}
          nonNegative={q.nonNegative}
        />
      )}

      {q.type === 'single' && (
        <div className="space-y-2">
          {(q.choices || []).map((c) => (
            <label
              key={c.value}
              className="flex cursor-pointer items-start gap-3 rounded-lg border border-bxf-line bg-white px-3 py-2 transition hover:border-bxf-clay/50 hover:bg-bxf-cream"
            >
              <input
                type="radio"
                name={`q_${q.code}`}
                value={c.value}
                checked={value === c.value}
                onChange={() => setState({ ...state, [q.code]: c.value })}
                className="mt-1 h-4 w-4 accent-bxf-clay"
              />
              <span className="text-sm leading-snug text-bxf-ink">{c.label}</span>
            </label>
          ))}
          {q.choices?.some((c) => c.isOther && c.value === value) && (
            <input
              type="text"
              placeholder="Vui lòng ghi rõ"
              value={state[otherKey(q.code)] || ''}
              onChange={(e) => setState({ ...state, [otherKey(q.code)]: e.target.value })}
              className={inputCls}
            />
          )}
        </div>
      )}

      {q.type === 'multi' && (
        <div className="space-y-2">
          {(q.choices || []).map((c) => {
            const selected = getMulti(state, q.code).includes(c.value);
            return (
              <label
                key={c.value}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-bxf-line bg-white px-3 py-2 transition hover:border-bxf-clay/50 hover:bg-bxf-cream"
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => {
                    const cur = getMulti(state, q.code);
                    const next = selected ? cur.filter((v) => v !== c.value) : [...cur, c.value];
                    setState(setMulti(state, q.code, next));
                  }}
                  className="mt-1 h-4 w-4 accent-bxf-clay"
                />
                <span className="text-sm leading-snug text-bxf-ink">{c.label}</span>
              </label>
            );
          })}
          {q.choices?.some((c) => c.isOther && getMulti(state, q.code).includes(c.value)) && (
            <input
              type="text"
              placeholder="Vui lòng ghi rõ"
              value={state[otherKey(q.code)] || ''}
              onChange={(e) => setState({ ...state, [otherKey(q.code)]: e.target.value })}
              className={inputCls}
            />
          )}
        </div>
      )}

      {q.type === 'likert' && (
        <div>
          <div className="flex items-center gap-2 sm:gap-3">
            {[1, 2, 3, 4, 5].map((n) => {
              const sel = value === String(n);
              return (
                <label
                  key={n}
                  className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-lg border-2 text-base font-semibold transition sm:h-14 sm:w-14 sm:text-lg ${
                    sel
                      ? 'border-bxf-clay bg-bxf-clay text-white shadow'
                      : 'border-bxf-line bg-white text-bxf-ink hover:border-bxf-clay/50'
                  }`}
                >
                  <input
                    type="radio"
                    name={`q_${q.code}`}
                    value={String(n)}
                    checked={sel}
                    onChange={() => setState({ ...state, [q.code]: String(n) })}
                    className="sr-only"
                  />
                  {n}
                </label>
              );
            })}
          </div>
          <div className="mt-1 flex justify-between text-xs text-bxf-muted">
            <span>1 = {q.likert?.lowLabel ?? 'rất kém'}</span>
            <span>5 = {q.likert?.highLabel ?? 'rất tốt'}</span>
          </div>
          {q.likert?.reason &&
            (!q.likert.reasonOnLow || value === '1' || value === '2') && (
              <div className="mt-3">
                <label className="mb-1 block text-sm text-bxf-muted">
                  Lý do{q.likert.reasonOnLow ? ' (nếu chấm 1–2)' : ''}
                </label>
                <textarea
                  rows={2}
                  value={state[reasonKey(q.code)] || ''}
                  onChange={(e) => setState({ ...state, [reasonKey(q.code)]: e.target.value })}
                  className={`${inputCls} min-h-[64px] resize-y`}
                />
              </div>
            )}
        </div>
      )}

      {q.type === 'single_with_number' && (
        <div className="space-y-2">
          {(q.choices || []).map((c) => (
            <label
              key={c.value}
              className="flex cursor-pointer items-start gap-3 rounded-lg border border-bxf-line bg-white px-3 py-2 transition hover:border-bxf-clay/50 hover:bg-bxf-cream"
            >
              <input
                type="radio"
                name={`q_${q.code}`}
                value={c.value}
                checked={value === c.value}
                onChange={() => setState({ ...state, [q.code]: c.value })}
                className="mt-1 h-4 w-4 accent-bxf-clay"
              />
              <span className="text-sm leading-snug text-bxf-ink">{c.label}</span>
            </label>
          ))}
          {q.choices?.some((c) => c.withNumber && c.value === value) && (
            <div className="ml-7">
              <NumberInput
                value={state[numberKey(q.code)] || ''}
                onChange={(v) => setState({ ...state, [numberKey(q.code)]: v })}
                unit={q.choices?.find((c) => c.value === value)?.withNumber?.unit}
                nonNegative
              />
            </div>
          )}
        </div>
      )}

      {q.type === 'multi_number' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(q.subFields || []).map((sf) => {
            const k = subKey(q.code, sf.key);
            return (
              <div key={sf.key}>
                <label className="mb-1 block text-sm text-bxf-muted">{sf.label}</label>
                <NumberInput
                  value={state[k] || ''}
                  onChange={(v) => setState({ ...state, [k]: v })}
                  unit={sf.unit}
                  nonNegative
                  isPercent={sf.isPercent}
                />
              </div>
            );
          })}
        </div>
      )}

      <ExtraText question={q} state={state} setState={setState} />

      {invalid && (
        <p className="mt-2 text-sm font-medium text-red-700">Vui lòng trả lời câu này.</p>
      )}
    </div>
  );
}
