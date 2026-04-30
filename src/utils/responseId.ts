/**
 * Generate a response id of the form `BXF-YYYYMMDD-XXXXXX`.
 * The suffix uses crypto.getRandomValues when available, falling back to Math.random.
 */
export function generateResponseId(): string {
  const now = new Date();
  const yyyy = now.getFullYear().toString().padStart(4, '0');
  const mm = (now.getMonth() + 1).toString().padStart(2, '0');
  const dd = now.getDate().toString().padStart(2, '0');
  const datePart = `${yyyy}${mm}${dd}`;
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const chars: string[] = [];
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(6);
    crypto.getRandomValues(buf);
    for (let i = 0; i < 6; i += 1) {
      chars.push(alphabet[buf[i] % alphabet.length]);
    }
  } else {
    for (let i = 0; i < 6; i += 1) {
      chars.push(alphabet[Math.floor(Math.random() * alphabet.length)]);
    }
  }
  return `BXF-${datePart}-${chars.join('')}`;
}
