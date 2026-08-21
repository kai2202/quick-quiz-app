/**
 * Xáo trộn thứ tự đáp án (A, B, C, D) bằng thuật toán Fisher-Yates.
 * @returns {string[]} Mảng các label đã xáo trộn, ví dụ: ['C', 'A', 'D', 'B']
 */
export function generateShuffledOptions(forceCorrectAtA = null) {
  const options = ['A', 'B', 'C', 'D'];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  if (forceCorrectAtA) {
    const correctIdx = options.indexOf(forceCorrectAtA);
    if (correctIdx !== -1 && correctIdx !== 0) {
      [options[0], options[correctIdx]] = [options[correctIdx], options[0]];
    }
  }
  return options;
}

/**
 * Xáo trộn thứ tự câu hỏi bằng thuật toán Fisher-Yates.
 * @param {Array} questions - Danh sách câu hỏi
 * @returns {string[]} Mảng các ID câu hỏi đã xáo trộn
 */
export function generateShuffledQuestionOrder(questions) {
  const ids = questions.map(q => q.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}
