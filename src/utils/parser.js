/**
 * Parse raw text thành danh sách câu hỏi có cấu trúc.
 * @param {string} text - Nội dung text thô từ textarea
 * @returns {Array} Danh sách câu hỏi đã parse
 */
export function parseRawQuestionsText(text) {
  const lines = text.split('\n');
  const parsedQuestions = [];
  let currentQuestion = null;
  let currentOptionLabel = null;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();
    if (!line) continue;

    const questionMatch = line.match(/^Câu\s+\d+\s*[:.]?\s*(.*)$/i);
    if (questionMatch) {
      if (currentQuestion) {
        parsedQuestions.push(currentQuestion);
      }
      currentQuestion = {
        id: 'q_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5) + '_' + parsedQuestions.length,
        type: 'mc',
        text: questionMatch[1].trim(),
        options: {},
        correct: '',
        images: [],
        attachmentUrl: null,
      };
      currentOptionLabel = null;
      continue;
    }

    const optionMatch = line.match(/^([A-D])\s*[:.]?\s*(.*)$/i);
    if (optionMatch) {
      if (!currentQuestion) continue;
      
      const label = optionMatch[1].toUpperCase();
      let content = optionMatch[2].trim();

      const correctIndicatorMatch = content.match(/^(.*)\|\s*Đúng\s*$/i);
      if (correctIndicatorMatch) {
        content = correctIndicatorMatch[1].trim();
        currentQuestion.correct = label;
      }

      currentQuestion.options[label] = content;
      currentOptionLabel = label;
    } else {
      if (currentQuestion) {
        if (!currentOptionLabel) {
          currentQuestion.text += '\n' + line;
        } else {
          let contentToAppend = rawLine.trimEnd();
          const correctIndicatorMatch = contentToAppend.match(/^(.*)\|\s*Đúng\s*$/i);
          if (correctIndicatorMatch) {
            contentToAppend = correctIndicatorMatch[1].trimEnd();
            currentQuestion.correct = currentOptionLabel;
          }
          currentQuestion.options[currentOptionLabel] += '\n' + contentToAppend;
        }
      }
    }
  }

  if (currentQuestion) {
    parsedQuestions.push(currentQuestion);
  }

  return parsedQuestions;
}

/**
 * Validate danh sách câu hỏi đã parse.
 * @param {Array} parsed - Danh sách câu hỏi
 * @returns {string[]} Danh sách lỗi (rỗng nếu hợp lệ)
 */
export function validateParsedQuestions(parsed) {
  const errors = [];
  parsed.forEach((q, idx) => {
    const num = idx + 1;
    if (!q.text) {
      errors.push(`Câu số ${num}: Nội dung câu hỏi trống.`);
    }
    if (!q.options.A) errors.push(`Câu số ${num}: Thiếu đáp án A.`);
    if (!q.options.B) errors.push(`Câu số ${num}: Thiếu đáp án B.`);
    if (!q.options.C) errors.push(`Câu số ${num}: Thiếu đáp án C.`);
    if (!q.options.D) errors.push(`Câu số ${num}: Thiếu đáp án D.`);
    if (!q.correct) {
      errors.push(`Câu số ${num}: Chưa chọn đáp án đúng (thiếu tag "| Đúng" ở cuối đáp án đúng).`);
    }
  });
  return errors;
}

/**
 * Serialize danh sách câu hỏi thành text để hiển thị lại trong textarea.
 * @param {Array} questionsArray - Danh sách câu hỏi
 * @returns {string} Text đã serialize
 */
export function serializeQuestionsToText(questionsArray) {
  return questionsArray
    .filter((q) => (q.type || 'mc') !== 'essay')
    .map((q, idx) => {
      let text = `Câu ${idx + 1}: ${q.text}\n`;
      text += `A. ${q.options.A}${q.correct === 'A' ? ' | Đúng' : ''}\n`;
      text += `B. ${q.options.B}${q.correct === 'B' ? ' | Đúng' : ''}\n`;
      text += `C. ${q.options.C}${q.correct === 'C' ? ' | Đúng' : ''}\n`;
      text += `D. ${q.options.D}${q.correct === 'D' ? ' | Đúng' : ''}\n`;
      return text;
    })
    .join('\n');
}

/**
 * Giữ lại ảnh, URL đính kèm và id của câu hỏi trắc nghiệm cũ khi lưu lại text hàng loạt.
 * @param {Array} parsedQuestions
 * @param {Array} existingMcQuestions
 * @returns {Array}
 */
export function mergeParsedWithExistingAttachments(parsedQuestions, existingMcQuestions) {
  const usedIds = new Set();
  const normalizeText = (t) => (t || '').trim().toLowerCase();

  return parsedQuestions.map((parsed, idx) => {
    let matched = existingMcQuestions.find(
      (old) => !usedIds.has(old.id) && normalizeText(old.text) === normalizeText(parsed.text)
    );
    if (!matched && existingMcQuestions[idx] && !usedIds.has(existingMcQuestions[idx].id)) {
      matched = existingMcQuestions[idx];
    }
    if (!matched) return parsed;

    usedIds.add(matched.id);
    return {
      ...parsed,
      id: matched.id,
      images: Array.isArray(matched.images) ? matched.images.slice(0, 2) : [],
      attachmentUrl: matched.attachmentUrl || null,
    };
  });
}
