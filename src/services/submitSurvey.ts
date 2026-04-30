import type { SubmitPayload, SubmitResponse } from '../types';

/**
 * The Apps Script Web App URL. Read from Vite env at build time
 * (`VITE_APPS_SCRIPT_URL`) or `window.__APPS_SCRIPT_URL__` for runtime overrides.
 *
 * If unset, `submitSurvey` will return an error response so the form does not silently
 * appear to succeed.
 */
function getEndpoint(): string | null {
  const fromEnv = import.meta.env.VITE_APPS_SCRIPT_URL as string | undefined;
  if (fromEnv && fromEnv.trim()) return fromEnv.trim();
  const w = window as unknown as { __APPS_SCRIPT_URL__?: string };
  if (w.__APPS_SCRIPT_URL__ && w.__APPS_SCRIPT_URL__.trim()) return w.__APPS_SCRIPT_URL__.trim();
  return null;
}

export async function submitSurvey(payload: SubmitPayload): Promise<SubmitResponse> {
  const url = getEndpoint();
  if (!url) {
    return {
      ok: false,
      message:
        'Chưa cấu hình URL Apps Script (VITE_APPS_SCRIPT_URL). Liên hệ quản trị viên để cấu hình.',
    };
  }

  try {
    // Apps Script Web Apps reject custom request headers when CORS preflight runs;
    // sending the JSON body as text/plain avoids the preflight while keeping the payload intact.
    const res = await fetch(url, {
      method: 'POST',
      mode: 'cors',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    let data: SubmitResponse | null = null;
    try {
      data = JSON.parse(text) as SubmitResponse;
    } catch {
      data = null;
    }
    if (!res.ok) {
      return { ok: false, message: data?.message || `Lỗi máy chủ (${res.status}).` };
    }
    if (!data) {
      return { ok: false, message: 'Phản hồi không hợp lệ từ máy chủ.' };
    }
    return data;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Lỗi không xác định.';
    return { ok: false, message: `Không thể kết nối máy chủ: ${msg}` };
  }
}
