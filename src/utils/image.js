export const MAX_QUESTION_IMAGES = 2;

/**
 * Nén ảnh upload từ thiết bị sang Base64 Data URL để tiết kiệm dung lượng localStorage.
 * @param {File} file
 * @param {{ maxWidth?: number, maxHeight?: number, quality?: number }} options
 * @returns {Promise<string>}
 */
export function compressImageFile(file, options = {}) {
  const { maxWidth = 1000, maxHeight = 1000, quality = 0.78 } = options;

  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Vui lòng chọn tệp hình ảnh hợp lệ.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp hình ảnh.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Không thể giải mã hình ảnh.'));
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target.result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputType, quality));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Chuẩn hóa URL đính kèm, chặn các scheme nguy hiểm (javascript:, data: cho link ngoài).
 * @param {string} rawUrl
 * @returns {string} URL đã chuẩn hóa hoặc chuỗi rỗng nếu không hợp lệ
 */
export function normalizeExternalUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^(javascript|vbscript):/i.test(trimmed)) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/**
 * Kiểm tra URL ảnh (cho phép http/https hoặc data:image/*).
 * @param {string} rawUrl
 * @returns {boolean}
 */
export function isValidImageSource(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return false;
  if (/^data:image\/[a-z0-9.+-]+;base64,/i.test(trimmed)) return true;
  return /^https?:\/\/.+/i.test(trimmed);
}
