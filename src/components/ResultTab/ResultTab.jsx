import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { 
  Trophy, 
  RotateCcw, 
  Flame, 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Check, 
  X, 
  Timer,
  Award
} from "lucide-react";
import "./ResultTab.css";

export default function ResultTab({
  questions,
  userAnswers,
  shuffledOrders,
  questionOrder,
  isPracticeMode,
  practiceOrder,
  exitPracticeMode,
  startPracticeWrong,
  retakeQuiz,
  quizElapsedSeconds,
}) {
  const [showWrongOnly, setShowWrongOnly] = useState(false);

  const activeIds = isPracticeMode ? practiceOrder : questionOrder;
  const activeQuestions = activeIds
    .map((id) => questions.find((q) => q.id === id))
    .filter(Boolean);

  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;
  const nextWrongIds = [];

  activeQuestions.forEach((q) => {
    const userChoice = userAnswers[q.id];
    if (!userChoice) {
      unansweredCount++;
      nextWrongIds.push(q.id);
    } else if (userChoice === q.correct) {
      correctCount++;
    } else {
      wrongCount++;
      nextWrongIds.push(q.id);
    }
  });

  const totalCount = activeQuestions.length;
  const numScore = totalCount > 0 ? (correctCount / totalCount) * 10 : 0;
  const score = numScore.toFixed(1);
  const averageTimeSec =
    totalCount > 0 ? (quizElapsedSeconds / totalCount).toFixed(1) : "0.0";

  // Trigger confetti if score is great!
  useEffect(() => {
    if (numScore >= 7.0 && totalCount > 0) {
      try {
        confetti({
          particleCount: numScore === 10 ? 150 : 80,
          spread: 80,
          origin: { y: 0.6 },
        });
      } catch (err) {
        console.error("Confetti error", err);
      }
    }
  }, [numScore, totalCount]);

  const formatTime = (totalSeconds) => {
    if (!totalSeconds) return "00:00";
    const m = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (totalSeconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <section className="tab-section active">
      <div className="card result-summary-card">
        <div className="result-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Award size={26} color="var(--primary)" />
            <h2>
              Kết Quả Bài Làm{" "}
              {isPracticeMode && (
                <span
                  className="badge badge-warning"
                  style={{
                    fontSize: "0.9rem",
                    verticalAlign: "middle",
                    marginLeft: "12px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px"
                  }}
                >
                  <Flame size={14} />
                  Luyện câu sai
                </span>
              )}
            </h2>
          </div>
          <div className="header-actions">
            {isPracticeMode && (
              <button
                className="btn btn-secondary btn-md"
                onClick={exitPracticeMode}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <ArrowLeft size={16} />
                Về đề chính
              </button>
            )}
            {nextWrongIds.length > 0 && (
              <button
                className="btn btn-warning btn-md"
                onClick={() => startPracticeWrong(nextWrongIds)}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <Flame size={16} />
                Luyện câu sai ({nextWrongIds.length})
              </button>
            )}
            <button
              className="btn btn-primary btn-md"
              onClick={() => retakeQuiz()}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <RotateCcw size={16} />
              Làm lại bài
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-box stat-score">
            <span className="stat-label">
              <Trophy size={14} /> Điểm số
            </span>
            <span className="stat-value">{score}</span>
          </div>
          <div className="stat-box stat-avg-time">
            <span className="stat-label">
              <Timer size={14} /> TB/Câu
            </span>
            <span className="stat-value">{averageTimeSec}s</span>
          </div>
          <div className="stat-box stat-correct">
            <span className="stat-label">
              <CheckCircle2 size={14} /> Đúng
            </span>
            <span className="stat-value">{correctCount}</span>
          </div>
          <div className="stat-box stat-wrong">
            <span className="stat-label">
              <XCircle size={14} /> Sai
            </span>
            <span className="stat-value">{wrongCount}</span>
          </div>
          <div className="stat-box stat-unanswered">
            <span className="stat-label">
              <HelpCircle size={14} /> Bỏ qua
            </span>
            <span className="stat-value">{unansweredCount}</span>
          </div>
          <div className="stat-box stat-time">
            <span className="stat-label">
              <Clock size={14} /> Tổng thời gian làm bài
            </span>
            <span className="stat-value">{formatTime(quizElapsedSeconds)}</span>
          </div>
        </div>
      </div>

      <div className="review-title-bar">
        <div className="review-title-info">
          <h3>Chi tiết bài làm</h3>
          <p className="review-subtitle">
            Xem lại toàn bộ câu hỏi và đáp án chi tiết.
          </p>
        </div>
        <div>
          <label className="filter-switch">
            <input
              type="checkbox"
              checked={showWrongOnly}
              onChange={(e) => setShowWrongOnly(e.target.checked)}
            />
            <span>Chỉ xem câu sai / chưa làm</span>
          </label>
        </div>
      </div>

      <div
        className={`quiz-scroll-container ${showWrongOnly ? "review-filtered-wrong" : ""}`}
      >
        {activeQuestions.map((q, index) => {
          const userChoice = userAnswers[q.id];
          const correctChoice = q.correct;
          const isCorrect = userChoice === correctChoice;
          const isUnanswered = !userChoice;

          if (showWrongOnly && isCorrect) return null;

          let cardClass = "";
          let badgeHtml = null;

          if (isCorrect) {
            cardClass = "card-correct";
            badgeHtml = (
              <span className="badge badge-success" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Check size={14} /> Đúng
              </span>
            );
          } else if (isUnanswered) {
            cardClass = "card-unanswered";
            badgeHtml = (
              <span className="badge badge-warning" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <HelpCircle size={14} /> Chưa trả lời
              </span>
            );
          } else {
            cardClass = "card-danger";
            badgeHtml = (
              <span className="badge badge-danger" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <X size={14} /> Sai
              </span>
            );
          }

          let qNumLabel = `Câu ${index + 1}`;
          if (isPracticeMode) {
            const originalIndex = questions.findIndex(
              (item) => item.id === q.id,
            );
            qNumLabel = (
              <>
                Câu {index + 1}{" "}
                <span
                  style={{
                    fontSize: "0.8rem",
                    fontWeight: "normal",
                    color: "var(--text-muted)",
                  }}
                >
                  (Gốc: Câu {originalIndex + 1})
                </span>
              </>
            );
          }

          const shuffleMap = shuffledOrders[q.id] || ["A", "B", "C", "D"];
          const displayLabels = ["A", "B", "C", "D"];

          let userChoiceText = "";
          let userChoiceClass = "";

          if (isUnanswered) {
            userChoiceText = "Chưa trả lời";
            userChoiceClass = "user-none";
          } else {
            const labelIndex = shuffleMap.indexOf(userChoice);
            const displayLabel = displayLabels[labelIndex];
            userChoiceText = `${displayLabel} (${q.options[userChoice]})`;
            userChoiceClass = isCorrect ? "user-correct" : "user-wrong";
          }

          const correctLabelIndex = shuffleMap.indexOf(correctChoice);
          const correctDisplayLabel = displayLabels[correctLabelIndex];
          const correctChoiceText = `${correctDisplayLabel} (${q.options[correctChoice]})`;

          return (
            <div key={q.id} className={`quiz-card ${cardClass}`}>
              <div className="quiz-card-header">
                <span className="q-number-tag">{qNumLabel}</span>
                <div className="q-text text-wrap-safe" style={{ flex: 1 }}>
                  {q.text}
                </div>
                <div>{badgeHtml}</div>
              </div>
              <div className="quiz-options-list">
                {displayLabels.map((label, idx) => {
                  const originalOptKey = shuffleMap[idx];
                  const isOptCorrect = originalOptKey === correctChoice;
                  const isOptUserChoice = originalOptKey === userChoice;

                  let highlightClass = "";
                  if (isOptCorrect) {
                    highlightClass = "option-correct-highlight";
                  } else if (isOptUserChoice && !isCorrect) {
                    highlightClass = "option-wrong-highlight";
                  }

                  return (
                    <div
                      key={originalOptKey}
                      className={`quiz-option-item review-mode ${highlightClass}`}
                    >
                      <span className="option-prefix">{label}.</span>
                      <span className="option-text-val text-wrap-safe">
                        {q.options[originalOptKey]}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="review-card-footer">
                <div>
                  Bạn chọn:{" "}
                  <span className={`user-choice-text ${userChoiceClass}`}>
                    {userChoiceText}
                  </span>
                </div>
                <div>
                  Đáp án đúng:{" "}
                  <span className="correct-choice-text">
                    {correctChoiceText}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bottom-actions">
        <button 
          className="btn btn-primary btn-lg" 
          onClick={() => retakeQuiz()}
          style={{ display: "inline-flex", alignItems: "center", gap: 10 }}
        >
          <RotateCcw size={20} />
          Làm lại bài từ đầu
        </button>
      </div>
    </section>
  );
}
