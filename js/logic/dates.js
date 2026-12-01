/**
 * logic/dates.js — human-readable date helpers, no DOM dependency.
 */

const PAD = (n) => String(n).padStart(2, '0');

export function formatDate(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  const now = new Date();

  const isToday    = d.toDateString() === now.toDateString();
  const tomorrow   = new Date(now); tomorrow.setDate(now.getDate() + 1);
  const isTomorrow = d.toDateString() === tomorrow.toDateString();
  const yesterday  = new Date(now); yesterday.setDate(now.getDate() - 1);
  const isYesterday = d.toDateString() === yesterday.toDateString();

  const time = `${PAD(d.getHours())}:${PAD(d.getMinutes())}`;

  if (isToday)     return `Today ${time}`;
  if (isTomorrow)  return `Tomorrow ${time}`;
  if (isYesterday) return `Yesterday ${time}`;

  const months = ['Jan','Feb','Mar','Apr','May','Jun',
                  'Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[d.getMonth()]} ${d.getDate()} ${time}`;
}

export function isOverdue(isoString) {
  if (!isoString) return false;
  return new Date(isoString) < new Date();
}

/** Convert a local datetime-local input value to an ISO string. */
export function localInputToISO(value) {
  if (!value) return null;
  return new Date(value).toISOString();
}

/** Convert an ISO string to the value expected by <input type="datetime-local">. */
export function isoToLocalInput(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}
