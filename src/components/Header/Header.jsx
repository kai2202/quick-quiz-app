import React from "react";
import { GraduationCap, FilePenLine, PlayCircle, BarChart3 } from "lucide-react";
import "./Header.css";

export default function Header({
  currentTab,
  switchTab,
  quizCount,
  showResultTab,
}) {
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
        >
          <FilePenLine size={17} style={{ marginRight: 6 }} />
          Nhập câu hỏi
        </button>
        <button
          className={`nav-btn ${currentTab === "quiz" ? "active" : ""}`}
          onClick={() => switchTab("quiz")}
          disabled={showResultTab}
          style={showResultTab ? { opacity: 0.5, cursor: "not-allowed" } : {}}
          title={showResultTab ? "Bạn đã nộp bài, hãy ấn 'Làm lại bài' ở trang kết quả để làm mới." : ""}
        >
          <PlayCircle size={17} style={{ marginRight: 6 }} />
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
