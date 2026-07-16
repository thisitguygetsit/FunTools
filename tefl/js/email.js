/* ===================================================================
   Result delivery.
   Primary channel: FormSubmit (https://formsubmit.co) — a free
   form-to-email relay that needs no account or server. The first
   submission triggers a one-time confirmation email to TEACHER_EMAIL;
   after the teacher clicks it, every result arrives as a formatted
   email. FormSubmit then also provides a random alias string that can
   replace the plain address below to keep it out of scrapers' reach.

   Fallbacks (offered automatically if the relay fails):
     · mailto: link that opens the student's own mail app pre-filled
     · download of the report as a .txt file the student can send
   Every result is also stored in localStorage on the device.
   =================================================================== */

export const TEACHER_EMAIL = 'gabrielpadila@gmail.com';
const ENDPOINT = `https://formsubmit.co/ajax/${TEACHER_EMAIL}`;

/**
 * @param {string} subject  email subject line
 * @param {Object} fields   flat {label: value} map, rendered as a table
 * @returns {Promise<boolean>} true if the relay accepted the message
 */
export async function sendEmail(subject, fields) {
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: subject,
        _template: 'table',
        _captcha: 'false',
        ...fields
      })
    });
    if (!res.ok) return false;
    const data = await res.json().catch(() => ({}));
    return data.success === true || data.success === 'true';
  } catch {
    return false;
  }
}

/** Persist a copy of every report on this device (teacher backup). */
export function archiveLocally(kind, fields) {
  try {
    const key = 'tefl-results';
    const all = JSON.parse(localStorage.getItem(key) || '[]');
    all.push({ kind, at: new Date().toISOString(), fields });
    localStorage.setItem(key, JSON.stringify(all.slice(-100)));
  } catch { /* storage full or blocked — non-fatal */ }
}

export function reportAsText(subject, fields) {
  const lines = [subject, '='.repeat(subject.length), ''];
  for (const [k, v] of Object.entries(fields)) lines.push(`${k}: ${v}`);
  return lines.join('\n');
}

export function mailtoLink(subject, fields) {
  const body = reportAsText(subject, fields);
  return `mailto:${TEACHER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function downloadReport(subject, fields) {
  const blob = new Blob([reportAsText(subject, fields)], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = subject.replace(/[^\w-]+/g, '_') + '.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
