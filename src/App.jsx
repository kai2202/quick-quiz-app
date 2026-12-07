import React from 'react';
import { Toaster } from 'sonner';
import { useQuiz } from './hooks';
import Header from './components/Header/Header';
import EditorTab from './components/EditorTab/EditorTab';
import QuizTab from './components/QuizTab/QuizTab';
import ResultTab from './components/ResultTab/ResultTab';

function App() {
  const quiz = useQuiz();
  const [isMobile, setIsMobile] = React.useState(
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="app-container">
      <Toaster
        position={isMobile ? 'top-center' : 'top-right'}
        richColors
        closeButton
        duration={3500}
        toastOptions={{
          style: {
            maxWidth: isMobile ? '92vw' : '380px',
          },
        }}
      />
      <Header 
        currentTab={quiz.currentTab} 
        switchTab={quiz.switchTab} 
        quizCount={quiz.activeModeCount} 
        showResultTab={quiz.showResultTab}
        isQuizActive={!!quiz.quizStartTime}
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
            quizMode={quiz.quizMode}
            setQuizMode={quiz.setQuizMode}
            updateQuestionAttachments={quiz.updateQuestionAttachments}
            addEssayQuestion={quiz.addEssayQuestion}
            updateEssayQuestion={quiz.updateEssayQuestion}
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
            cancelQuiz={quiz.cancelQuiz}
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
            quizMode={quiz.quizMode}
            essayGrades={quiz.essayGrades}
            setEssayGrade={quiz.setEssayGrade}
          />
        )}
      </main>
    </div>
  );
}

export default App;
