import { useEffect, useMemo, useState } from 'react';
import type { Department, SubmitPayload } from '../types';
import { submitSurvey } from '../services/submitSurvey';
import { generateResponseId } from '../utils/responseId';
import {
  type FormState,
  countAnswered,
  findMissingRequired,
  flattenAnswers,
} from '../utils/flatten';
import { ProgressBar } from './ProgressBar';
import { QuestionRenderer } from './QuestionRenderer';

interface Props {
  department: Department;
  onBack: () => void;
  onSubmitted: (responseId: string) => void;
}

const draftKey = (deptId: string) => `bxf_survey_draft_${deptId}`;

function loadDraft(deptId: string): FormState {
  try {
    const raw = localStorage.getItem(draftKey(deptId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') return parsed as FormState;
    return {};
  } catch {
    return {};
  }
}

function saveDraft(deptId: string, state: FormState) {
  try {
    localStorage.setItem(draftKey(deptId), JSON.stringify(state));
  } catch {
    // ignore quota / private mode errors
  }
}

function clearDraft(deptId: string) {
  try {
    localStorage.removeItem(draftKey(deptId));
  } catch {
    // ignore
  }
}

export function SurveyForm({ department, onBack, onSubmitted }: Props) {
  const [state, setState] = useState<FormState>(() => loadDraft(department.id));
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    department.sections.forEach((s, i) => {
      init[s.id] = i === 0;
    });
    return init;
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMissing, setShowMissing] = useState<string[]>([]);

  // Persist draft on every change.
  useEffect(() => {
    saveDraft(department.id, state);
  }, [department.id, state]);

  const { answered, total } = useMemo(() => countAnswered(department, state), [department, state]);

  const toggle = (id: string) =>
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    department.sections.forEach((s) => {
      next[s.id] = true;
    });
    setOpenSections(next);
  };

  const collapseAll = () => {
    const next: Record<string, boolean> = {};
    department.sections.forEach((s) => {
      next[s.id] = false;
    });
    setOpenSections(next);
  };

  const handleSubmit = async () => {
    setError(null);
    const missing = findMissingRequired(department, state);
    if (missing.length > 0) {
      setShowMissing(missing);
      // Open the section(s) containing the missing question(s)
      const openNext = { ...openSections };
      for (const sec of department.sections) {
        if (sec.questions.some((q) => missing.includes(q.code))) {
          openNext[sec.id] = true;
        }
      }
      setOpenSections(openNext);
      // Scroll to first missing
      requestAnimationFrame(() => {
        const el = document.getElementById(`q-${missing[0]}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }

    setShowMissing([]);
    setSubmitting(true);

    const respondentName = state[department.nameQuestionCode] || '';
    const payload: SubmitPayload = {
      response_id: generateResponseId(),
      department: department.id,
      respondent_name: respondentName.trim(),
      source_url: typeof window !== 'undefined' ? window.location.href : '',
      answers: flattenAnswers(department, state),
    };

    const res = await submitSurvey(payload);
    setSubmitting(false);

    if (res.ok) {
      clearDraft(department.id);
      onSubmitted(res.response_id || payload.response_id);
    } else {
      setError(res.message || 'Không thể lưu dữ liệu. Vui lòng thử lại.');
    }
  };

  const handleSaveDraft = () => {
    saveDraft(department.id, state);
    setError(null);
    // Lightweight inline confirmation via aria-live region
    setSavedNotice('Đã lưu nháp trên thiết bị này.');
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-32 pt-6 sm:pb-12 sm:pt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-medium text-bxf-clay hover:text-bxf-clay-dark"
        >
          ← Quay lại chọn nhóm
        </button>
        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={expandAll}
            className="rounded-md border border-bxf-line bg-white px-2 py-1 text-bxf-muted hover:border-bxf-clay/50 hover:text-bxf-ink"
          >
            Mở tất cả
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="rounded-md border border-bxf-line bg-white px-2 py-1 text-bxf-muted hover:border-bxf-clay/50 hover:text-bxf-ink"
          >
            Thu gọn
          </button>
        </div>
      </div>

      <div className="mb-6 rounded-xl border border-bxf-line bg-white p-4 shadow-sm sm:p-5">
        <h1 className="text-xl font-bold text-bxf-ink sm:text-2xl">{department.name}</h1>
        <p className="mt-1 text-sm text-bxf-muted">{department.description}</p>
        <div className="mt-4">
          <ProgressBar answered={answered} total={total} />
        </div>
      </div>

      <div className="space-y-4">
        {department.sections.map((sec, idx) => {
          const isOpen = !!openSections[sec.id];
          const secCount = countAnswered(
            { ...department, sections: [sec] },
            state,
          );
          return (
            <section
              key={sec.id}
              className="overflow-hidden rounded-xl border border-bxf-line bg-white shadow-sm"
            >
              <button
                type="button"
                onClick={() => toggle(sec.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 bg-bxf-cream-dark px-4 py-3 text-left sm:px-5 sm:py-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bxf-clay text-sm font-bold text-white">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-mono text-xs text-bxf-muted">Section {sec.id}</p>
                    <h2 className="text-base font-semibold text-bxf-ink sm:text-lg">{sec.title}</h2>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm text-bxf-muted">
                  <span className="hidden sm:inline">
                    {secCount.answered}/{secCount.total}
                  </span>
                  <span
                    className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden
                  >
                    ▾
                  </span>
                </div>
              </button>

              {isOpen && (
                <div className="space-y-4 p-4 sm:p-5">
                  {sec.questions.map((q) => (
                    <div key={q.code} id={`q-${q.code}`}>
                      <QuestionRenderer
                        question={q}
                        state={state}
                        setState={setState}
                        invalid={showMissing.includes(q.code)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800"
        >
          <p className="font-semibold">Gửi không thành công</p>
          <p className="mt-1">{error}</p>
          <p className="mt-2 text-xs text-red-700">
            Dữ liệu bạn đã nhập vẫn được giữ nguyên trong form và đã lưu nháp tự động.
          </p>
        </div>
      )}

      <div className="sr-only" aria-live="polite">
        {savedNotice}
      </div>

      {/* Sticky bottom action bar (mobile-first; sits below content on desktop). */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-bxf-line bg-white/95 px-4 py-3 shadow-lg backdrop-blur sm:static sm:mt-8 sm:rounded-xl sm:border sm:bg-white sm:p-4 sm:shadow-sm">
        <div className="mx-auto flex max-w-3xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-bxf-muted sm:text-sm">
            {savedNotice || `Đã trả lời ${answered}/${total} câu — nháp tự lưu trên máy này.`}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={submitting}
              className="flex-1 rounded-lg border border-bxf-line bg-white px-3 py-2 text-sm font-medium text-bxf-ink hover:border-bxf-clay/50 disabled:opacity-50 sm:flex-initial"
            >
              Lưu nháp
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 rounded-lg bg-bxf-clay px-4 py-2 text-sm font-semibold text-white shadow hover:bg-bxf-clay-dark disabled:opacity-60 sm:flex-initial"
            >
              {submitting ? 'Đang gửi…' : 'Gửi khảo sát'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
