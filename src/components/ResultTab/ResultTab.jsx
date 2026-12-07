import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import {
  Trophy,
  RotateCcw,
  Flame,
  ArrowLeft,
  Clock,
  HelpCircle,
  Check,
  X,
  Timer,
  Award,
  PenLine,
  AlertCircle,
  ListChecks,
} from "lucide-react";
import { calculateQuizScore } from "../../utils";
import QuestionMedia from "../QuestionAttachments/QuestionMedia";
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
  quizMode = "multiple_choice",
  essayGrades = {},
  setEssayGrade,
}) {
  const [showWrongOnly, setShowWrongOnly] = useState(false);
  const [reviewFilter, setReviewFilter] = useState("all"); // 'all' | 'mc' | 'essay'

  const activeIds = isPracticeMode ? practiceOrder : questionOrder;
  const activeQuestions = activeIds
    .map((id) => questions.find((q) => q.id === id))
    .filter(Boolean);

  const scoreData = calculateQuizScore({
    activeQuestions,
    userAnswers,
    essayGrades,
    quizMode,
  });

  const {
    mcTotal,
    mcCorrect,
    mcWrong,
    mcUnanswered,
    mcScore10,
    essayTotal,
    essayPassed,
    essayFailed,
    essayUngraded,
    essayScore10,
    totalCount,
    finalScore: numScore,
    formattedScore: score,
    mcWeightPercent,
    essayWeightPercent,
    wrongIds: nextWrongIds,
  } = scoreData;

  const averageTimeSec =
    totalCount > 0 ? (quizElapsedSeconds / totalCount).toFixed(1) : "0.0";

  // Trigger confetti if score is great and no ungraded essays remain
  useEffect(() => {
    if (numScore >= 7.0 && totalCount > 0 && essayUngraded === 0) {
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
  }, [numScore, totalCount, essayUngraded]);

  const formatTime = (totalSeconds) => {
    if (!totalSeconds) return "00:00";
    const m = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (totalSeconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleToggleEssayGrade = (qId, targetGrade) => {
    if (!setEssayGrade) return;
    const current = essayGrades[qId] || "ungraded";
    setEssayGrade(qId, current === targetGrade ? "ungraded" : targetGrade);
  };

  const getScoreTier = (val, hasUngraded = false) => {
    if (hasUngraded) {
      return { className: "tier-pending", label: "Điểm tạm tính" };
    }
    if (val >= 8.0) {
      return { className: "tier-high", label: val >= 9.0 ? "Xuất sắc" : "Giỏi" };
    }
    if (val >= 5.0) {
      return { className: "tier-mid", label: val >= 6.5 ? "Khá" : "Đạt" };
    }
    return { className: "tier-low", label: "Cần cố gắng" };
  };

  const mainTier = getScoreTier(numScore, essayUngraded > 0);
  const mcTier = getScoreTier(mcScore10, false);
  const essayTier = getScoreTier(essayScore10, essayUngraded > 0);
  const scorePercent = Math.min(100, Math.max(0, (numScore / 10) * 100));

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
                    gap: "4px",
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

        {essayTotal > 0 && essayUngraded > 0 && (
          <div className="ungraded-banner">
            <AlertCircle size={18} />
            <span>
              Còn <strong>{essayUngraded}</strong> câu tự luận chưa chấm (tạm tính 0đ). Hãy chấm <strong>Đạt / Chưa đạt</strong> ở danh sách bên dưới để cập nhật điểm chính thức.
            </span>
          </div>
        )}

        {/* Tầng 1: Thông tin chính — Điểm số nổi bật theo case */}
        <div className={`result-score-hero ${mainTier.className}`}>
          <div className="score-hero-top">
            <span className="score-hero-label">
              <Trophy size={16} /> Tổng điểm
            </span>
            <span className={`score-tier-badge ${mainTier.className}`}>
              {mainTier.label}
            </span>
          </div>

          <div className="score-hero-value-row">
            <span className="score-hero-value">{score}</span>
            <span className="score-hero-unit">/ 10</span>
          </div>

          <div className="score-hero-progress">
            <div
              className={`score-hero-progress-fill ${mainTier.className}`}
              style={{ width: `${scorePercent}%` }}
            />
          </div>
        </div>

        {/* Tầng 2: Chi tiết theo từng phần */}
        <div className={`result-breakdown-grid ${mcTotal > 0 && essayTotal > 0 ? "is-two-cols" : ""}`}>
          {mcTotal > 0 && (
            <div className="breakdown-card is-mc">
              <div className="breakdown-top">
                <div className="breakdown-title-wrap">
                  <span className="breakdown-icon-box is-mc">
                    <ListChecks size={16} />
                  </span>
                  <div className="breakdown-title-meta">
                    <span className="breakdown-title">Trắc nghiệm</span>
                    {essayTotal > 0 && (
                      <span className="breakdown-weight-text">
                        Chiếm {mcWeightPercent}% tổng điểm
                      </span>
                    )}
                  </div>
                </div>
                <div className={`breakdown-score-display ${mcTier.className}`}>
                  <span className="breakdown-score-num">{mcScore10.toFixed(1)}</span>
                  <span className="breakdown-score-den">/10</span>
                </div>
              </div>

              <div className="breakdown-bar">
                <div
                  className={`breakdown-bar-fill ${mcTier.className}`}
                  style={{ width: `${Math.min(100, Math.max(0, mcScore10 * 10))}%` }}
                />
              </div>

              <div className="breakdown-stats-strip">
                <div className="strip-stat">
                  <span className="strip-num is-success">{mcCorrect}</span>
                  <span className="strip-label">
                    <span className="strip-dot is-success" /> Đúng
                  </span>
                </div>
                <div className="strip-stat">
                  <span className="strip-num is-danger">{mcWrong}</span>
                  <span className="strip-label">
                    <span className="strip-dot is-danger" /> Sai
                  </span>
                </div>
                <div className="strip-stat">
                  <span className="strip-num is-warning">{mcUnanswered}</span>
                  <span className="strip-label">
                    <span className="strip-dot is-warning" /> Bỏ qua
                  </span>
                </div>
              </div>
            </div>
          )}

          {essayTotal > 0 && (
            <div className="breakdown-card is-essay">
              <div className="breakdown-top">
                <div className="breakdown-title-wrap">
                  <span className="breakdown-icon-box is-essay">
                    <PenLine size={16} />
                  </span>
                  <div className="breakdown-title-meta">
                    <span className="breakdown-title">Tự luận</span>
                    {mcTotal > 0 && (
                      <span className="breakdown-weight-text">
                        Chiếm {essayWeightPercent}% tổng điểm
                      </span>
                    )}
                  </div>
                </div>
                <div className={`breakdown-score-display ${essayTier.className}`}>
                  <span className="breakdown-score-num">{essayScore10.toFixed(1)}</span>
                  <span className="breakdown-score-den">/10</span>
                </div>
              </div>

              <div className="breakdown-bar">
                <div
                  className={`breakdown-bar-fill ${essayTier.className}`}
                  style={{ width: `${Math.min(100, Math.max(0, essayScore10 * 10))}%` }}
                />
              </div>

              <div className="breakdown-stats-strip">
                <div className="strip-stat">
                  <span className="strip-num is-success">{essayPassed}</span>
                  <span className="strip-label">
                    <span className="strip-dot is-success" /> Đạt
                  </span>
                </div>
                <div className="strip-stat">
                  <span className="strip-num is-danger">{essayFailed}</span>
                  <span className="strip-label">
                    <span className="strip-dot is-danger" /> Chưa đạt
                  </span>
                </div>
                <div className="strip-stat">
                  <span className="strip-num is-warning">{essayUngraded}</span>
                  <span className="strip-label">
                    <span className="strip-dot is-warning" /> Chưa chấm
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tầng 3: Thông tin phụ — Tổng số câu & Thời gian */}
        <div className="result-meta-footer">
          <span className="result-meta-pill">
            <Award size={13} />
            <strong>{totalCount} câu</strong>
            {mcTotal > 0 && essayTotal > 0 && (
              <span>({mcTotal} TN • {essayTotal} TL)</span>
            )}
          </span>
          <span className="result-meta-pill">
            <Clock size={13} />
            <strong>{formatTime(quizElapsedSeconds)}</strong>
            <span className="result-time-dot">•</span>
            <Timer size={13} />
            <span>TB {averageTimeSec}s/câu</span>
          </span>
        </div>
      </div>

      <div className="review-title-bar">
        <div className="review-title-info">
          <h3>Chi tiết bài làm</h3>
        </div>
        <div className="review-controls">
          <div className="result-filter-group" role="group" aria-label="Lọc loại câu hỏi">
            <button
              type="button"
              className={`result-filter-btn ${reviewFilter === "all" ? "is-active" : ""}`}
              onClick={() => setReviewFilter("all")}
            >
              Tất cả ({totalCount})
            </button>
            <button
              type="button"
              className={`result-filter-btn ${reviewFilter === "mc" ? "is-active" : ""}`}
              onClick={() => setReviewFilter("mc")}
            >
              <ListChecks size={14} />
              Trắc nghiệm ({mcTotal})
            </button>
            <button
              type="button"
              className={`result-filter-btn ${reviewFilter === "essay" ? "is-active" : ""}`}
              onClick={() => setReviewFilter("essay")}
            >
              <PenLine size={14} />
              Tự luận ({essayTotal})
            </button>
          </div>

          <label className="filter-switch">
            <input
              type="checkbox"
              checked={showWrongOnly}
              onChange={(e) => setShowWrongOnly(e.target.checked)}
            />
            <span>Chỉ câu sai / chưa đạt</span>
          </label>
        </div>
      </div>

      <div
        className={`quiz-scroll-container ${showWrongOnly ? "review-filtered-wrong" : ""}`}
      >
        {activeQuestions.map((q, index) => {
          const isEssay = q.type === "essay";
          if (reviewFilter === "mc" && isEssay) return null;
          if (reviewFilter === "essay" && !isEssay) return null;
          let qNumLabel = `Câu ${index + 1}`;
          if (isPracticeMode) {
            const originalIndex = questions.findIndex((item) => item.id === q.id);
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

          if (isEssay) {
            const essayAnswer = (userAnswers[q.id] || "").trim();
            const grade = essayGrades[q.id] || "ungraded";
            if (showWrongOnly && grade === "passed") return null;

            let cardClass = "card-unanswered";
            let badgeHtml = (
              <span className="badge badge-warning" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <AlertCircle size={14} /> Chưa chấm
              </span>
            );

            if (grade === "passed") {
              cardClass = "card-correct";
              badgeHtml = (
                <span className="badge badge-success" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <Check size={14} /> Đạt
                </span>
              );
            } else if (grade === "failed") {
              cardClass = "card-danger";
              badgeHtml = (
                <span className="badge badge-danger" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <X size={14} /> Chưa đạt
                </span>
              );
            }

            return (
              <div key={q.id} className={`quiz-card ${cardClass}`}>
                <div className="quiz-card-header">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", width: "100%" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className="q-number-tag" style={{ marginBottom: 0 }}>{qNumLabel}</span>
                      <span className="q-type-tag is-essay">Tự luận</span>
                    </div>
                    <div>{badgeHtml}</div>
                  </div>
                  <div className="q-text text-wrap-safe">{q.text}</div>
                  <QuestionMedia images={q.images} attachmentUrl={q.attachmentUrl} />
                </div>

                <div className="essay-review-body">
                  <div className="essay-review-section">
                    <div className="essay-review-label">Câu trả lời của người làm:</div>
                    <div className={`essay-review-box ${!essayAnswer ? "is-empty" : ""} text-wrap-safe`}>
                      {essayAnswer || "Chưa trả lời"}
                    </div>
                  </div>

                  {q.sampleAnswer?.trim() && (
                    <div className="essay-review-section">
                      <div className="essay-review-label">Đáp án mẫu / Gợi ý chấm:</div>
                      <div className="essay-review-box is-sample text-wrap-safe">
                        {q.sampleAnswer}
                      </div>
                    </div>
                  )}

                  <div className="essay-grade-actions">
                    <span className="essay-grade-prompt">Chấm điểm câu này:</span>
                    <button
                      type="button"
                      className={`btn btn-sm ${grade === "passed" ? "btn-success" : "btn-secondary"}`}
                      onClick={() => handleToggleEssayGrade(q.id, "passed")}
                      style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
                    >
                      <Check size={14} />
                      Đạt
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${grade === "failed" ? "btn-danger" : "btn-secondary"}`}
                      onClick={() => handleToggleEssayGrade(q.id, "failed")}
                      style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
                    >
                      <X size={14} />
                      Chưa đạt
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          // Multiple Choice Question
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
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", width: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="q-number-tag" style={{ marginBottom: 0 }}>{qNumLabel}</span>
                    <span className="q-type-tag is-mc">Trắc nghiệm</span>
                  </div>
                  <div>{badgeHtml}</div>
                </div>
                <div className="q-text text-wrap-safe">{q.text}</div>
                <QuestionMedia images={q.images} attachmentUrl={q.attachmentUrl} />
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
