import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  Clock, 
  Send, 
  ListFilter, 
  X, 
  Search, 
  HelpCircle,
  FileEdit,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import "./QuizTab.css";
import { playPopSound, playSuccessSound } from "../../utils/audio";
import QuestionMedia from "../QuestionAttachments/QuestionMedia";

export default function QuizTab({
  questions,
  userAnswers,
  setUserAnswers,
  shuffledOrders,
  questionOrder,
  isPracticeMode,
  practiceOrder,
  switchTab,
  submitQuiz,
  cancelQuiz,
  quizStartTime,
}) {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [navFilter, setNavFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentVisibleId, setCurrentVisibleId] = useState(null);
  const [elapsed, setElapsed] = useState(0);

  const observerRef = useRef(null);

  useEffect(() => {
    if (!quizStartTime) return;
    const start = parseInt(quizStartTime, 10);
    setElapsed(Math.floor((Date.now() - start) / 1000));

    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [quizStartTime]);

  const formatTime = (totalSeconds) => {
    const m = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (totalSeconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const activeIds = isPracticeMode ? practiceOrder : questionOrder;
  const orderedQuestions = activeIds
    .map((id) => questions.find((q) => q.id === id))
    .filter(Boolean);

  const handleSelectOption = (questionId, option) => {
    playPopSound();
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const isQuestionAnswered = React.useCallback(
    (id) => {
      const val = userAnswers[id];
      return typeof val === "string" ? val.trim().length > 0 : Boolean(val);
    },
    [userAnswers]
  );

  const answeredCount = activeIds.filter((id) => isQuestionAnswered(id)).length;

  const handleSubmit = () => {
    const unanswered = orderedQuestions.length - answeredCount;
    if (unanswered > 0) {
      setIsSubmitModalOpen(true);
    } else {
      playSuccessSound();
      submitQuiz();
    }
  };

  const handleConfirmSubmit = () => {
    setIsSubmitModalOpen(false);
    playSuccessSound();
    submitQuiz();
  };

  const percent =
    orderedQuestions.length > 0
      ? Math.round((answeredCount / orderedQuestions.length) * 100)
      : 0;

  // Question Navigator Logic
  useEffect(() => {
    if (orderedQuestions.length === 0) return;
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        let maxRatio = 0;
        let mostVisibleId = null;
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > maxRatio) {
            maxRatio = entry.intersectionRatio;
            mostVisibleId = entry.target.getAttribute("data-question-id");
          }
        });
        if (mostVisibleId) {
          setCurrentVisibleId(mostVisibleId);
        }
      },
      {
        root: null,
        rootMargin: "-140px 0px -40% 0px",
        threshold: [0.1, 0.5, 0.9],
      },
    );

    const cards = document.querySelectorAll(".quiz-card");
    cards.forEach((card) => observerRef.current.observe(card));

    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, [orderedQuestions]);

  // Keyboard Shortcuts Logic
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;

      if (["1", "2", "3", "4"].includes(e.key)) {
        if (!currentVisibleId) return;
        const qIndex = orderedQuestions.findIndex(
          (q) => q.id === currentVisibleId,
        );
        if (qIndex === -1) return;

        const q = orderedQuestions[qIndex];
        if (q.type === "essay") return;
        const shuffleMap = shuffledOrders[q.id] || ["A", "B", "C", "D"];
        const optIdx = parseInt(e.key) - 1;

        if (optIdx >= 0 && optIdx < shuffleMap.length) {
          const selectedOption = shuffleMap[optIdx];
          playPopSound();
          setUserAnswers((prev) => ({
            ...prev,
            [q.id]: selectedOption,
          }));
        }
      }

      if (e.key === "Enter") {
        e.preventDefault();
        if (!currentVisibleId) return;
        const qIndex = orderedQuestions.findIndex(
          (q) => q.id === currentVisibleId,
        );
        if (qIndex !== -1) {
          if (e.shiftKey) {
            // Lùi lại câu trước
            if (qIndex > 0) {
              const prevQ = orderedQuestions[qIndex - 1];
              const element = document.getElementById(`question-${prevQ.id}`);
              if (element) {
                element.scrollIntoView({ behavior: "smooth", block: "center" });
                setCurrentVisibleId(prevQ.id);
              }
            }
          } else {
            // Tiến tới câu tiếp theo
            if (qIndex < orderedQuestions.length - 1) {
              const nextQ = orderedQuestions[qIndex + 1];
              const element = document.getElementById(`question-${nextQ.id}`);
              if (element) {
                element.scrollIntoView({ behavior: "smooth", block: "center" });
                setCurrentVisibleId(nextQ.id);
              }
            } else {
              const submitBtn = document.querySelector(".bottom-actions");
              if (submitBtn) {
                submitBtn.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });
              }
            }
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentVisibleId, orderedQuestions, shuffledOrders, setUserAnswers]);

  const scrollToQuestion = (id) => {
    const element = document.getElementById(`question-${id}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setCurrentVisibleId(id);
      if (window.innerWidth < 768) {
        setIsNavOpen(false);
      }
    }
  };

  const filteredNavQuestions = useMemo(() => {
    let filtered = orderedQuestions;
    if (navFilter === "done") {
      filtered = filtered.filter((q) => isQuestionAnswered(q.id));
    } else if (navFilter === "undone") {
      filtered = filtered.filter((q) => !isQuestionAnswered(q.id));
    }

    if (searchQuery.trim()) {
      const query = searchQuery.trim();
      filtered = filtered.filter((q) => {
        const idx = orderedQuestions.findIndex((oq) => oq.id === q.id);
        return (idx + 1).toString().includes(query);
      });
    }
    return filtered;
  }, [orderedQuestions, isQuestionAnswered, navFilter, searchQuery]);

  let progressState = "state-1";
  if (percent === 100) progressState = "state-5";
  else if (percent >= 75) progressState = "state-4";
  else if (percent >= 50) progressState = "state-3";
  else if (percent >= 25) progressState = "state-2";

  if (orderedQuestions.length === 0) {
    return (
      <section className="tab-section active">
        <div className="card empty-card">
          <HelpCircle size={40} color="var(--primary)" style={{ marginBottom: 12 }} />
          <h3>Chưa có câu hỏi nào!</h3>
          <p>
            Vui lòng chuyển sang tab "Nhập câu hỏi" để thêm nội dung trước khi
            làm bài.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => switchTab("editor")}
            style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 16 }}
          >
            <FileEdit size={16} />
            Chuyển sang Nhập câu hỏi
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="tab-section active">
      <div className="quiz-sticky-header">
        <div className="quiz-sticky-header-top">
          <div className="sticky-info">
            <span className="quiz-title">
              {isPracticeMode ? "Luyện tập câu sai" : "Bài làm trắc nghiệm"}
              <span
                style={{
                  marginLeft: "12px",
                  fontSize: "0.95rem",
                  background: "rgba(255,255,255,0.15)",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px"
                }}
              >
                <Clock size={15} />
                {formatTime(elapsed)}
              </span>
            </span>
            <button
              className="badge badge-primary nav-toggle-btn pulse-glow"
              onClick={() => setIsNavOpen(true)}
              title="Mở danh sách câu hỏi"
              style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
            >
              <span>
                Đã trả lời: {answeredCount} / {orderedQuestions.length}
              </span>
              <ListFilter size={15} />
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setIsCancelModalOpen(true)}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "9px 14px" }}
              title="Dừng làm bài và xóa các đáp án đã chọn"
            >
              <XCircle size={16} />
              Hủy làm bài
            </button>
            <button 
              className="btn btn-success" 
              onClick={handleSubmit}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <Send size={16} />
              Nộp bài
            </button>
          </div>
        </div>
        <div className="energy-progress-container">
          <div
            className={`energy-progress-bar ${progressState}`}
            style={{ width: `${percent}%` }}
          >
            <div className="energy-progress-fill fill-1"></div>
            <div className="energy-progress-fill fill-2"></div>
            <div className="energy-progress-fill fill-3"></div>
            <div className="energy-progress-fill fill-4"></div>
            <div className="energy-progress-fill fill-5"></div>
            <div className="energy-progress-shimmer"></div>
            <div className="energy-progress-tip"></div>
          </div>
        </div>
      </div>

      <div className="quiz-scroll-container">
        {orderedQuestions.map((q, index) => {
          const isEssay = q.type === "essay";
          const shuffleMap = shuffledOrders[q.id] || ["A", "B", "C", "D"];
          const displayLabels = ["A", "B", "C", "D"];
          const userChoice = userAnswers[q.id] || "";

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

          return (
            <div
              key={q.id}
              id={`question-${q.id}`}
              data-question-id={q.id}
              className="quiz-card"
            >
              <div className="quiz-card-header">
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", width: "100%" }}>
                  <span className="q-number-tag" style={{ marginBottom: 0 }}>{qNumLabel}</span>
                  <span className={`q-type-tag ${isEssay ? "is-essay" : "is-mc"}`}>
                    {isEssay ? "Tự luận" : "Trắc nghiệm"}
                  </span>
                </div>
                <div className="q-text text-wrap-safe">{q.text}</div>
                <QuestionMedia images={q.images} attachmentUrl={q.attachmentUrl} />
              </div>
              {isEssay ? (
                <div className="quiz-essay-answer-box">
                  <label htmlFor={`essay-answer-${q.id}`} className="quiz-essay-label">
                    Câu trả lời tự luận của bạn
                  </label>
                  <textarea
                    id={`essay-answer-${q.id}`}
                    className="quiz-essay-textarea"
                    rows={5}
                    placeholder="Nhập câu trả lời tự luận tại đây..."
                    value={userChoice}
                    onChange={(e) =>
                      setUserAnswers((prev) => ({
                        ...prev,
                        [q.id]: e.target.value,
                      }))
                    }
                  />
                </div>
              ) : (
                <div className="quiz-options-list">
                  {displayLabels.map((label, idx) => {
                    const originalOptKey = shuffleMap[idx];
                    const isChecked = userChoice === originalOptKey;

                    return (
                      <label
                        key={originalOptKey}
                        className={`quiz-option-item ${isChecked ? "selected" : ""}`}
                      >
                        <input
                          type="radio"
                          name={`quiz_choice_${q.id}`}
                          value={originalOptKey}
                          checked={isChecked}
                          onChange={() =>
                            handleSelectOption(q.id, originalOptKey)
                          }
                        />
                        <div className="custom-radio"></div>
                        <span className="option-prefix">{label}.</span>
                        <span className="option-text-val text-wrap-safe">
                          {q.options[originalOptKey]}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Question Navigator Modal */}
      {isNavOpen && (
        <div className="nav-overlay" onClick={() => setIsNavOpen(false)}>
          <div className="nav-panel" onClick={(e) => e.stopPropagation()}>
            <div className="nav-panel-header">
              <div className="nav-panel-title">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <ListFilter size={18} color="var(--primary)" />
                  <h3>Danh sách câu hỏi</h3>
                </div>
                <button
                  className="nav-close-btn"
                  onClick={() => setIsNavOpen(false)}
                  style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  <X size={20} />
                </button>
              </div>
              <div className="nav-stats">
                <span>
                  Tổng: <strong>{orderedQuestions.length}</strong>
                </span>
                <span className="stat-done">
                  Đã làm:{" "}
                  <strong style={{ color: "var(--success-color, #10b981)" }}>
                    {answeredCount}
                  </strong>
                </span>
                <span className="stat-undone">
                  Chưa làm:{" "}
                  <strong style={{ color: "var(--danger-color, #ef4444)" }}>
                    {orderedQuestions.length - answeredCount}
                  </strong>
                </span>
              </div>

              <div className="nav-filters">
                <button
                  className={`nav-filter-btn ${navFilter === "all" ? "active" : ""}`}
                  onClick={() => setNavFilter("all")}
                >
                  Tất cả
                </button>
                <button
                  className={`nav-filter-btn ${navFilter === "undone" ? "active" : ""}`}
                  onClick={() => setNavFilter("undone")}
                >
                  Chưa làm
                </button>
                <button
                  className={`nav-filter-btn ${navFilter === "done" ? "active" : ""}`}
                  onClick={() => setNavFilter("done")}
                >
                  Đã làm
                </button>
              </div>

              {orderedQuestions.length >= 20 && (
                <div className="nav-search" style={{ position: "relative" }}>
                  <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                  <input
                    type="text"
                    placeholder="Tìm câu số..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ paddingLeft: "36px" }}
                  />
                </div>
              )}
            </div>

            <div className="nav-panel-body">
              <div className="nav-grid">
                {filteredNavQuestions.map((q) => {
                  const originalGlobalIndex = orderedQuestions.findIndex(
                    (oq) => oq.id === q.id,
                  );
                  const displayNum = originalGlobalIndex + 1;
                  const isDone = isQuestionAnswered(q.id);
                  const isCurrent = currentVisibleId === q.id;

                  let btnClass = "nav-q-btn";
                  if (isDone) btnClass += " done";
                  else btnClass += " undone";
                  if (isCurrent) btnClass += " current";

                  return (
                    <button
                      key={q.id}
                      className={btnClass}
                      onClick={() => scrollToQuestion(q.id)}
                    >
                      {displayNum}
                    </button>
                  );
                })}
              </div>
              {filteredNavQuestions.length === 0 && (
                <div
                  className="nav-empty-state"
                  style={{
                    padding: "20px",
                    textAlign: "center",
                    color: "#64748b",
                  }}
                >
                  Không tìm thấy câu hỏi phù hợp.
                </div>
              )}
            </div>

            <div className="nav-panel-footer">
              <div className="nav-legend">
                <span className="legend-item">
                  <span className="legend-box undone"></span> Chưa làm
                </span>
                <span className="legend-item">
                  <span className="legend-box done"></span> Đã làm
                </span>
                <span className="legend-item">
                  <span className="legend-box current"></span> Đang xem
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {isCancelModalOpen && (
        <div className="submit-modal-overlay" onClick={() => setIsCancelModalOpen(false)}>
          <div className="submit-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="submit-modal-icon-wrapper" style={{ background: "var(--danger-light)", color: "var(--danger)" }}>
              <AlertTriangle size={32} />
            </div>

            <h3 className="submit-modal-title">Hủy phiên làm bài?</h3>

            <p className="submit-modal-desc">
              Nếu dừng làm bài ngay bây giờ, toàn bộ <strong style={{ color: "var(--danger)" }}>đáp án bạn đã chọn / đã nhập</strong> trước đó sẽ bị hủy và không được lưu lại.
            </p>

            <div className="submit-modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsCancelModalOpen(false)}
                style={{ flex: 1 }}
              >
                Tiếp tục làm bài
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  setIsCancelModalOpen(false);
                  if (cancelQuiz) cancelQuiz();
                }}
                style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
              >
                <XCircle size={16} />
                Hủy & xóa đáp án
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal (Center of screen) */}
      {isSubmitModalOpen && (
        <div className="submit-modal-overlay" onClick={() => setIsSubmitModalOpen(false)}>
          <div className="submit-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="submit-modal-icon-wrapper">
              <AlertTriangle size={32} />
            </div>
            
            <h3 className="submit-modal-title">Chưa hoàn thành bài làm!</h3>
            
            <p className="submit-modal-desc">
              Bạn vẫn còn <strong style={{ color: "var(--danger)" }}>{orderedQuestions.length - answeredCount}</strong> câu hỏi chưa trả lời. Bạn có chắc chắn muốn nộp bài ngay không?
            </p>

            <div className="submit-modal-stats">
              <div className="modal-stat-item">
                <span className="modal-stat-num">{orderedQuestions.length}</span>
                <span className="modal-stat-label">Tổng câu</span>
              </div>
              <div className="modal-stat-item">
                <span className="modal-stat-num" style={{ color: "var(--success)" }}>{answeredCount}</span>
                <span className="modal-stat-label">Đã làm</span>
              </div>
              <div className="modal-stat-item">
                <span className="modal-stat-num" style={{ color: "var(--danger)" }}>{orderedQuestions.length - answeredCount}</span>
                <span className="modal-stat-label">Chưa làm</span>
              </div>
            </div>

            <div className="submit-modal-actions">
              <button 
                className="btn btn-secondary" 
                onClick={() => setIsSubmitModalOpen(false)}
                style={{ flex: 1 }}
              >
                Làm tiếp
              </button>
              <button 
                className="btn btn-success" 
                onClick={handleConfirmSubmit}
                style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
              >
                <Send size={16} />
                Nộp luôn
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bottom-actions" style={{ display: "flex" }}>
        <button 
          className="btn btn-success btn-lg" 
          onClick={handleSubmit}
          style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}
        >
          <Send size={20} />
          Nộp bài ngay
        </button>
      </div>
    </section>
  );
}
