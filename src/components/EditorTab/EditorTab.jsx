import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Save, 
  Trash2, 
  Play, 
  AlertTriangle, 
  FileText, 
  CheckCircle2 
} from 'lucide-react';
import { parseRawQuestionsText, validateParsedQuestions, serializeQuestionsToText } from '../../utils';
import './EditorTab.css';

export default function EditorTab({ 
  questions, 
  setQuestions, 
  setUserAnswers, 
  setShuffledOrders, 
  clearAllQuestions, 
  startQuiz,
  alwaysCorrectA,
  setAlwaysCorrectA,
  isQuizActive
}) {
  const [bulkInput, setBulkInput] = useState('');
  const [shuffleQuestions, setShuffleQuestions] = useState(true);

  useEffect(() => {
    setBulkInput(serializeQuestionsToText(questions));
  }, [questions]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsed = parseRawQuestionsText(bulkInput);
    
    if (parsed.length === 0 && bulkInput.trim() !== '') {
      toast.error('Không tìm thấy câu hỏi hợp lệ nào trong nội dung nhập vào. Vui lòng kiểm tra lại định dạng!');
      return;
    }

    const errors = validateParsedQuestions(parsed);
    if (errors.length > 0) {
      const errorSummary = errors.slice(0, 5).join('\n') + (errors.length > 5 ? `\n... và ${errors.length - 5} lỗi khác.` : '');
      toast.error('Lỗi định dạng câu hỏi', {
        description: errorSummary,
        duration: 5000,
      });
      return;
    }

    const newQuestions = parsed;
    const activeIds = new Set(newQuestions.map(q => q.id));
    
    setUserAnswers(prev => {
      const next = { ...prev };
      for (const qId in next) {
        if (!activeIds.has(qId)) delete next[qId];
      }
      return next;
    });

    setShuffledOrders(prev => {
      const next = { ...prev };
      for (const qId in next) {
        if (!activeIds.has(qId)) delete next[qId];
      }
      return next;
    });

    setQuestions(newQuestions);
    toast.success(`Lưu thành công ${newQuestions.length} câu hỏi!`);
  };

  const deleteQuestion = (id) => {
    toast('Bạn có chắc chắn muốn xóa câu hỏi này không?', {
      action: {
        label: 'Xóa',
        onClick: () => {
          setQuestions(prev => prev.filter(q => q.id !== id));
          setUserAnswers(prev => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
          setShuffledOrders(prev => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
          toast.success('Đã xóa câu hỏi!');
        },
      },
      cancel: {
        label: 'Hủy',
      },
    });
  };

  const handleClearAll = () => {
    toast('Bạn có chắc chắn muốn xóa tất cả câu hỏi?', {
      action: {
        label: 'Xóa hết',
        onClick: () => {
          clearAllQuestions();
          toast.success('Đã xóa toàn bộ câu hỏi!');
        },
      },
      cancel: {
        label: 'Hủy',
      },
    });
  };

  const handleStartQuiz = () => {
    if (questions.length === 0) {
      toast.warning('Vui lòng thêm ít nhất 1 câu hỏi trước khi bắt đầu làm bài!');
      return;
    }
    toast.info('Bắt đầu làm bài thi!');
    startQuiz(shuffleQuestions);
  };

  return (
    <section className="tab-section active">
      {isQuizActive && (
        <div 
          className="alert alert-warning" 
          style={{ 
            marginBottom: '24px', 
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            backgroundColor: '#fffbeb', 
            color: '#b45309', 
            padding: '14px 20px', 
            borderRadius: 'var(--radius-md)', 
            border: '1px solid #fde68a',
            boxShadow: 'var(--shadow-subtle)'
          }}
        >
          <AlertTriangle size={20} className="text-warning" />
          <span>
            <strong>Đang làm bài!</strong> Bạn không thể chỉnh sửa bộ câu hỏi khi đang trong phiên làm bài. Vui lòng nộp bài để có thể thay đổi.
          </span>
        </div>
      )}
      <div className="editor-layout" style={isQuizActive ? { pointerEvents: 'none', opacity: 0.6, userSelect: 'none' } : {}}>
        <div className="card form-card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={20} color="var(--primary)" />
              <h2>Nhập danh sách câu hỏi</h2>
            </div>
            <span className="badge badge-info">{questions.length} câu</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="bulk-questions-input">
                Dán bộ câu hỏi tại đây (đáp án đúng thêm <strong style={{ color: 'var(--primary)' }}>| Đúng</strong>) <span className="required">*</span>
              </label>
              <textarea 
                id="bulk-questions-input" 
                rows="18" 
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                placeholder="Ví dụ:&#10;Câu 1: Thủ đô của Việt Nam là gì?&#10;A. Hà Nội | Đúng&#10;B. TP. Hồ Chí Minh&#10;C. Đà Nẵng&#10;D. Hải Phòng"
                disabled={isQuizActive}
              ></textarea>
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={isQuizActive}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <Save size={18} />
                Lưu danh sách câu hỏi
              </button>
            </div>
          </form>
        </div>

        <div className="card list-card">
          <div className="card-header" style={{ flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={20} color="var(--success)" />
              <h2>Danh sách đã nhập</h2>
            </div>
            <div className="header-actions">
              {questions.length > 0 && (
                <button 
                  className="btn btn-danger btn-sm" 
                  onClick={handleClearAll} 
                  disabled={isQuizActive}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <Trash2 size={14} />
                  Xóa tất cả
                </button>
              )}
              <label className="filter-switch" style={{ padding: '6px 16px' }}>
                <input 
                  type="checkbox" 
                  checked={alwaysCorrectA} 
                  onChange={(e) => setAlwaysCorrectA(e.target.checked)} 
                  disabled={isQuizActive}
                />
                <span>Cố định đáp án đúng ở A</span>
              </label>
              <label className="filter-switch" style={{ padding: '6px 16px' }}>
                <input 
                  type="checkbox" 
                  checked={shuffleQuestions} 
                  onChange={(e) => setShuffleQuestions(e.target.checked)} 
                  disabled={isQuizActive}
                />
                <span>Xáo trộn câu hỏi</span>
              </label>
              <button 
                className="btn btn-success" 
                onClick={handleStartQuiz} 
                disabled={isQuizActive}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <Play size={16} />
                Bắt đầu làm bài
              </button>
            </div>
          </div>

          <div className="questions-list-scroll">
            {questions.length === 0 ? (
              <div className="empty-card" style={{ padding: '30px 10px' }}>
                <p style={{ color: 'var(--text-muted)' }}>Chưa có câu hỏi nào được thêm.</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>Hãy dán bộ câu hỏi ở ô nhập liệu lớn và bấm Lưu.</p>
              </div>
            ) : (
              questions.map((q, index) => (
                <div key={q.id} className="editor-item-card">
                  <div className="editor-item-header">
                    <span className="editor-item-title text-wrap-safe">
                      Câu {index + 1}: {q.text}
                    </span>
                    <div className="editor-item-actions">
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => deleteQuestion(q.id)} 
                        disabled={isQuizActive}
                        title="Xóa câu hỏi này"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 8px' }}
                      >
                        <Trash2 size={14} />
                        Xóa
                      </button>
                    </div>
                  </div>
                  <div className="editor-item-options">
                    <div className={`editor-option-badge ${q.correct === 'A' ? 'is-correct' : ''} text-wrap-safe`}>A: {q.options.A}</div>
                    <div className={`editor-option-badge ${q.correct === 'B' ? 'is-correct' : ''} text-wrap-safe`}>B: {q.options.B}</div>
                    <div className={`editor-option-badge ${q.correct === 'C' ? 'is-correct' : ''} text-wrap-safe`}>C: {q.options.C}</div>
                    <div className={`editor-option-badge ${q.correct === 'D' ? 'is-correct' : ''} text-wrap-safe`}>D: {q.options.D}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
