/**
 * Tính điểm cho bài làm theo 3 chế độ:
 * - multiple_choice: thang 10 trắc nghiệm
 * - essay: thang 10 tự luận (mặc định 'ungraded' tính 0)
 * - combined: chia tự động theo tỷ lệ số câu: ((mcCorrect + essayPassed) / (mcTotal + essayTotal)) * 10
 *   đồng thời trả về điểm riêng thang 10 của từng phần.
 */
export function calculateQuizScore({ activeQuestions, userAnswers, essayGrades = {}, quizMode = 'multiple_choice' }) {
  const mcQuestions = activeQuestions.filter((q) => (q.type || 'mc') !== 'essay');
  const essayQuestions = activeQuestions.filter((q) => q.type === 'essay');

  let mcCorrect = 0;
  let mcWrong = 0;
  let mcUnanswered = 0;
  const wrongIds = [];

  mcQuestions.forEach((q) => {
    const choice = userAnswers[q.id];
    if (!choice) {
      mcUnanswered++;
      wrongIds.push(q.id);
    } else if (choice === q.correct) {
      mcCorrect++;
    } else {
      mcWrong++;
      wrongIds.push(q.id);
    }
  });

  let essayAnswered = 0;
  let essayPassed = 0;
  let essayFailed = 0;
  let essayUngraded = 0;

  essayQuestions.forEach((q) => {
    const text = (userAnswers[q.id] || '').trim();
    if (text.length > 0) {
      essayAnswered++;
    }
    const grade = essayGrades[q.id] || 'ungraded';
    if (grade === 'passed') {
      essayPassed++;
    } else if (grade === 'failed') {
      essayFailed++;
      wrongIds.push(q.id);
    } else {
      essayUngraded++;
    }
  });

  const mcTotal = mcQuestions.length;
  const essayTotal = essayQuestions.length;
  const totalCount = activeQuestions.length;

  const mcScore10 = mcTotal > 0 ? (mcCorrect / mcTotal) * 10 : 0;
  const essayScore10 = essayTotal > 0 ? (essayPassed / essayTotal) * 10 : 0;

  let finalScore = 0;
  if (quizMode === 'essay') {
    finalScore = essayScore10;
  } else if (quizMode === 'combined') {
    finalScore = totalCount > 0 ? ((mcCorrect + essayPassed) / totalCount) * 10 : 0;
  } else {
    finalScore = mcScore10;
  }

  const mcWeightPercent = totalCount > 0 ? Math.round((mcTotal / totalCount) * 100) : 0;
  const essayWeightPercent = totalCount > 0 ? 100 - mcWeightPercent : 0;

  return {
    mcTotal,
    mcCorrect,
    mcWrong,
    mcUnanswered,
    mcScore10,
    essayTotal,
    essayAnswered,
    essayPassed,
    essayFailed,
    essayUngraded,
    essayScore10,
    totalCount,
    finalScore,
    formattedScore: finalScore.toFixed(1),
    mcWeightPercent,
    essayWeightPercent,
    wrongIds,
  };
}
