import React from 'react';
import { Toaster } from 'sonner';
import { useQuiz } from './hooks';
import Header from './components/Header/Header';
import EditorTab from './components/EditorTab/EditorTab';
import QuizTab from './components/QuizTab/QuizTab';
import ResultTab from './components/ResultTab/ResultTab';

function App() {
  const quiz = useQuiz();

  return (
    <div className="app-container">
      <Toaster position="top-right" richColors closeButton duration={3500} />
      <Header 
        currentTab={quiz.currentTab} 
        switchTab={quiz.switchTab} 
        quizCount={quiz.questions.length} 
        showResultTab={quiz.showResultTab}
      />
      
      <main className="main-content">
        {quiz.currentTab === 'editor' && (
          <EditorTab 
            questions={quiz.questions}
            setQuestions={quiz.setQuestions}
            setUserAnswers={quiz.setUserAnswers}
            setShuffledOrders={quiz.setShuffledOrders}
            clearAllQuestions={quiz.clearAllQuestions}
            startQuiz={quiz.startQuiz}
            alwaysCorrectA={quiz.alwaysCorrectA}
            setAlwaysCorrectA={quiz.setAlwaysCorrectA}
            isQuizActive={!!quiz.quizStartTime}
          />
        )}
        
        {quiz.currentTab === 'quiz' && (
          <QuizTab 
            questions={quiz.questions}
            userAnswers={quiz.userAnswers}
            setUserAnswers={quiz.setUserAnswers}
            shuffledOrders={quiz.shuffledOrders}
            questionOrder={quiz.questionOrder}
            isPracticeMode={quiz.isPracticeMode}
            practiceOrder={quiz.practiceOrder}
            switchTab={quiz.switchTab}
            submitQuiz={quiz.submitQuiz}
            quizStartTime={quiz.quizStartTime}
          />
        )}

        {quiz.currentTab === 'result' && (
          <ResultTab 
            questions={quiz.questions}
            userAnswers={quiz.userAnswers}
            shuffledOrders={quiz.shuffledOrders}
            questionOrder={quiz.questionOrder}
            isPracticeMode={quiz.isPracticeMode}
            practiceOrder={quiz.practiceOrder}
            exitPracticeMode={quiz.exitPracticeMode}
            startPracticeWrong={quiz.startPracticeWrong}
            retakeQuiz={quiz.retakeQuiz}
            quizElapsedSeconds={quiz.quizElapsedSeconds}
          />
        )}
      </main>
    </div>
  );
}

export default App;
