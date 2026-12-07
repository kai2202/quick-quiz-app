import React from "react";
import { GraduationCap, FilePenLine, PlayCircle, BarChart3, Lock } from "lucide-react";
import "./Header.css";

export default function Header({
  currentTab,
  switchTab,
  quizCount,
  showResultTab,
  isQuizActive = false,
}) {
  const isQuizLocked = showResultTab || quizCount === 0;
  const isEditorLocked = isQuizActive;

  let quizLockTitle = "";
  if (quizCount === 0) {
    quizLockTitle = "Vui lòng nhập ít nhất 1 câu hỏi trước khi làm bài.";
  } else if (showResultTab) {
    quizLockTitle = "Bạn đã nộp bài, hãy ấn 'Làm lại bài' ở trang kết quả để làm mới.";
  }

  return (
    <header className="app-header">
      <div className="logo-area">
        <div className="logo-badge">
          <GraduationCap size={28} className="logo-icon" />
          <h1>Hệ thống Trắc nghiệm</h1>
        </div>
      </div>

      <nav className="nav-tabs">
        <button
          className={`nav-btn ${currentTab === "editor" ? "active" : ""}`}
          onClick={() => switchTab("editor")}
          disabled={isEditorLocked}
          style={isEditorLocked ? { opacity: 0.5, cursor: "not-allowed" } : {}}
          title={
            isEditorLocked
              ? "Đang làm bài! Hãy nộp bài hoặc bấm Hủy làm bài để quay lại."
              : ""
          }
        >
          {isEditorLocked ? (
            <Lock size={15} style={{ marginRight: 6 }} />
          ) : (
            <FilePenLine size={17} style={{ marginRight: 6 }} />
          )}
          Nhập câu hỏi
        </button>
        <button
          className={`nav-btn ${currentTab === "quiz" ? "active" : ""}`}
          onClick={() => switchTab("quiz")}
          disabled={isQuizLocked}
          style={isQuizLocked ? { opacity: 0.5, cursor: "not-allowed" } : {}}
          title={quizLockTitle}
        >
          {quizCount === 0 ? (
            <Lock size={15} style={{ marginRight: 6 }} />
          ) : (
            <PlayCircle size={17} style={{ marginRight: 6 }} />
          )}
          Làm bài ({quizCount} câu)
        </button>
        {showResultTab && (
          <button
            className={`nav-btn ${currentTab === "result" ? "active" : ""}`}
            onClick={() => switchTab("result")}
          >
            <BarChart3 size={17} style={{ marginRight: 6 }} />
            Xem kết quả
          </button>
        )}
      </nav>
    </header>
  );
}
