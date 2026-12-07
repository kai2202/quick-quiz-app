import React from 'react';
import { useLocalStorage, useLocalStorageBool, useLocalStorageString } from './useLocalStorage';
import { generateShuffledQuestionOrder, generateShuffledOptions } from '../utils';
import { STORAGE_KEYS } from '../constants/storageKeys';

/**
 * Custom hook chứa toàn bộ state & logic của hệ thống trắc nghiệm.
 * Giúp App.jsx chỉ tập trung vào render layout.
 */
export function useQuiz() {
  // ===== State =====
  const [questions, setQuestions] = useLocalStorage(STORAGE_KEYS.QUESTIONS, []);
  const [userAnswers, setUserAnswers] = useLocalStorage(STORAGE_KEYS.ANSWERS, {});
  const [shuffledOrders, setShuffledOrders] = useLocalStorage(STORAGE_KEYS.SHUFFLED_ORDERS, {});
  const [questionOrder, setQuestionOrder] = useLocalStorage(STORAGE_KEYS.QUESTION_ORDER, []);
  const [isPracticeMode, setIsPracticeMode] = useLocalStorageBool(STORAGE_KEYS.PRACTICE_MODE, false);
  const [practiceOrder, setPracticeOrder] = useLocalStorage(STORAGE_KEYS.PRACTICE_ORDER, []);
  const [currentTab, setCurrentTab] = useLocalStorageString(STORAGE_KEYS.TAB, 'editor', ['editor', 'quiz', 'result']);
  const [quizStartTime, setQuizStartTime] = useLocalStorageString(STORAGE_KEYS.QUIZ_START_TIME, '');
  const [quizElapsedSeconds, setQuizElapsedSeconds] = useLocalStorage(STORAGE_KEYS.QUIZ_ELAPSED_SECONDS, 0);
  const [alwaysCorrectA, setAlwaysCorrectA] = useLocalStorageBool(STORAGE_KEYS.ALWAYS_CORRECT_A, false);
  const [quizMode, setQuizMode] = useLocalStorageString(
    STORAGE_KEYS.QUIZ_MODE,
    'multiple_choice',
    ['multiple_choice', 'essay', 'combined']
  );
  const [essayGrades, setEssayGrades] = useLocalStorage(STORAGE_KEYS.ESSAY_GRADES, {});
  const [showResultTab, setShowResultTab] = React.useState(false);

  // Kiểm tra nếu đã có câu trả lời (từ phiên trước) thì hiện tab kết quả
  React.useEffect(() => {
    if (Object.keys(userAnswers).length > 0) {
      setShowResultTab(true);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const getQuestionsForMode = (mode = quizMode, sourceQuestions = questions) => {
    if (mode === 'multiple_choice') {
      return sourceQuestions.filter((q) => (q.type || 'mc') !== 'essay');
    }
    if (mode === 'essay') {
      return sourceQuestions.filter((q) => q.type === 'essay');
    }
    return sourceQuestions;
  };

  const activeModeCount = getQuestionsForMode(quizMode).length;

  // ===== Actions =====
  const switchTab = (tab) => {
    if (tab === 'editor' && quizStartTime) {
      return;
    }
    if (tab === 'quiz' && activeModeCount === 0) {
      return;
    }
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearAllQuestions = () => {
    setQuestions([]);
    setUserAnswers({});
    setShuffledOrders({});
    setQuestionOrder([]);
    setPracticeOrder([]);
    setEssayGrades({});
    setIsPracticeMode(false);
    setQuizStartTime('');
    setQuizElapsedSeconds(0);
    setShowResultTab(false);
  };

  const updateQuestionAttachments = (id, { images, attachmentUrl }) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q;
        return {
          ...q,
          ...(images !== undefined ? { images: images.slice(0, 2) } : {}),
          ...(attachmentUrl !== undefined ? { attachmentUrl } : {}),
        };
      })
    );
  };

  const addEssayQuestion = (initialText = '') => {
    const newEssay = {
      id: 'eq_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      type: 'essay',
      text: initialText,
      images: [],
      attachmentUrl: null,
    };
    setQuestions((prev) => [...prev, newEssay]);
    return newEssay.id;
  };

  const updateEssayQuestion = (id, fields) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...fields } : q))
    );
  };

  const setEssayGrade = (questionId, grade) => {
    setEssayGrades((prev) => ({
      ...prev,
      [questionId]: grade,
    }));
  };

  const startQuiz = (shuffleQuestions) => {
    setIsPracticeMode(false);
    const activeQuestions = getQuestionsForMode(quizMode);

    const newQuestionOrder = shuffleQuestions
      ? generateShuffledQuestionOrder(activeQuestions)
      : activeQuestions.map((q) => q.id);
    setQuestionOrder(newQuestionOrder);

    const newShuffledOrders = {};
    activeQuestions.forEach((q) => {
      if ((q.type || 'mc') !== 'essay') {
        newShuffledOrders[q.id] = generateShuffledOptions(alwaysCorrectA ? q.correct : null);
      }
    });
    setShuffledOrders(newShuffledOrders);
    setEssayGrades({});

    setQuizStartTime(Date.now().toString());
    setQuizElapsedSeconds(0);
    switchTab('quiz');
  };

  const submitQuiz = () => {
    if (quizStartTime) {
      const elapsed = Math.floor((Date.now() - parseInt(quizStartTime)) / 1000);
      setQuizElapsedSeconds(elapsed);
      setQuizStartTime('');
    }
    setShowResultTab(true);
    switchTab('result');
  };

  const retakeQuiz = (shuffleQuestions = true) => {
    setUserAnswers({});
    setEssayGrades({});
    const activeQuestions = getQuestionsForMode(quizMode);

    const newQuestionOrder = shuffleQuestions
      ? generateShuffledQuestionOrder(activeQuestions)
      : activeQuestions.map((q) => q.id);
    setQuestionOrder(newQuestionOrder);

    const newShuffledOrders = {};
    activeQuestions.forEach((q) => {
      if ((q.type || 'mc') !== 'essay') {
        newShuffledOrders[q.id] = generateShuffledOptions(alwaysCorrectA ? q.correct : null);
      }
    });
    setShuffledOrders(newShuffledOrders);

    setQuizStartTime(Date.now().toString());
    setQuizElapsedSeconds(0);
    setShowResultTab(false);
    switchTab('quiz');
  };

  const startPracticeWrong = (nextWrongIds) => {
    setIsPracticeMode(true);

    const newPracticeOrder = [...nextWrongIds];
    for (let i = newPracticeOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newPracticeOrder[i], newPracticeOrder[j]] = [newPracticeOrder[j], newPracticeOrder[i]];
    }
    setPracticeOrder(newPracticeOrder);

    const newUserAnswers = { ...userAnswers };
    const newEssayGrades = { ...essayGrades };
    nextWrongIds.forEach((id) => {
      delete newUserAnswers[id];
      delete newEssayGrades[id];
    });
    setUserAnswers(newUserAnswers);
    setEssayGrades(newEssayGrades);

    const newShuffledOrders = { ...shuffledOrders };
    nextWrongIds.forEach((id) => {
      const q = questions.find((item) => item.id === id);
      if (q && (q.type || 'mc') !== 'essay') {
        newShuffledOrders[id] = generateShuffledOptions(alwaysCorrectA ? q.correct : null);
      }
    });
    setShuffledOrders(newShuffledOrders);

    setQuizStartTime(Date.now().toString());
    setQuizElapsedSeconds(0);
    switchTab('quiz');
  };

  const cancelQuiz = () => {
    setUserAnswers({});
    setEssayGrades({});
    setQuestionOrder([]);
    setPracticeOrder([]);
    setIsPracticeMode(false);
    setQuizStartTime('');
    setQuizElapsedSeconds(0);
    setShowResultTab(false);
    setCurrentTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitPracticeMode = () => {
    setIsPracticeMode(false);
    switchTab('result');
  };

  // ===== Return =====
  return {
    // State
    questions,
    setQuestions,
    userAnswers,
    setUserAnswers,
    shuffledOrders,
    setShuffledOrders,
    questionOrder,
    isPracticeMode,
    practiceOrder,
    currentTab,
    quizStartTime,
    quizElapsedSeconds,
    alwaysCorrectA,
    setAlwaysCorrectA,
    quizMode,
    setQuizMode,
    essayGrades,
    setEssayGrade,
    activeModeCount,
    showResultTab,

    // Actions
    switchTab,
    clearAllQuestions,
    updateQuestionAttachments,
    addEssayQuestion,
    updateEssayQuestion,
    startQuiz,
    submitQuiz,
    cancelQuiz,
    retakeQuiz,
    startPracticeWrong,
    exitPracticeMode,
  };
}
