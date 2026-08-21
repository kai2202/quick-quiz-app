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
  const [showResultTab, setShowResultTab] = React.useState(false);

  // Kiểm tra nếu đã có câu trả lời (từ phiên trước) thì hiện tab kết quả
  React.useEffect(() => {
    if (Object.keys(userAnswers).length > 0) {
      setShowResultTab(true);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ===== Actions =====
  const switchTab = (tab) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearAllQuestions = () => {
    setQuestions([]);
    setUserAnswers({});
    setShuffledOrders({});
    setQuestionOrder([]);
    setPracticeOrder([]);
    setIsPracticeMode(false);
    setQuizStartTime('');
    setQuizElapsedSeconds(0);
    setShowResultTab(false);
  };

  const startQuiz = (shuffleQuestions) => {
    setIsPracticeMode(false);
    
    const newQuestionOrder = shuffleQuestions
      ? generateShuffledQuestionOrder(questions)
      : questions.map(q => q.id);
    setQuestionOrder(newQuestionOrder);

    const newShuffledOrders = {};
    questions.forEach(q => {
      newShuffledOrders[q.id] = generateShuffledOptions(alwaysCorrectA ? q.correct : null);
    });
    setShuffledOrders(newShuffledOrders);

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
    
    const newQuestionOrder = shuffleQuestions
      ? generateShuffledQuestionOrder(questions)
      : questions.map(q => q.id);
    setQuestionOrder(newQuestionOrder);
    
    const newShuffledOrders = {};
    questions.forEach(q => {
      newShuffledOrders[q.id] = generateShuffledOptions(alwaysCorrectA ? q.correct : null);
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
    nextWrongIds.forEach(id => { delete newUserAnswers[id]; });
    setUserAnswers(newUserAnswers);

    const newShuffledOrders = { ...shuffledOrders };
    nextWrongIds.forEach(id => { 
      const q = questions.find(item => item.id === id);
      newShuffledOrders[id] = generateShuffledOptions(alwaysCorrectA && q ? q.correct : null); 
    });
    setShuffledOrders(newShuffledOrders);

    setQuizStartTime(Date.now().toString());
    setQuizElapsedSeconds(0);
    switchTab('quiz');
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
    showResultTab,

    // Actions
    switchTab,
    clearAllQuestions,
    startQuiz,
    submitQuiz,
    retakeQuiz,
    startPracticeWrong,
    exitPracticeMode,
  };
}
