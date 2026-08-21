/**
 * Escape HTML special characters để chống XSS.
 * @param {string} str - Chuỗi cần escape
 * @returns {string} Chuỗi đã escape
 */
export function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
