import React, { useState, useEffect, useMemo, useRef } from 'react';
import { toast } from 'sonner';
import {
  Trash2,
  Play,
  AlertTriangle,
  FileText,
  ListChecks,
  PenLine,
  Layers,
  Plus,
  Eye,
} from 'lucide-react';
import {
  parseRawQuestionsText,
  validateParsedQuestions,
  serializeQuestionsToText,
  mergeParsedWithExistingAttachments,
} from '../../utils';
import QuestionAttachmentsEditor from '../QuestionAttachments/QuestionAttachmentsEditor';
import './EditorTab.css';

const QUIZ_MODES = [
  {
    id: 'multiple_choice',
    title: 'Trắc nghiệm',
    desc: 'Chọn đáp án A, B, C, D từ bộ câu hỏi dán hàng loạt',
    icon: ListChecks,
  },
  {
    id: 'essay',
    title: 'Tự luận',
    desc: 'Tạo từng câu hỏi tự luận riêng, lưu bài làm để chấm',
    icon: PenLine,
  },
  {
    id: 'combined',
    title: 'Kết hợp cả 2',
    desc: 'Tự do số lượng TN + TL, điểm chia tự động theo tỷ lệ',
    icon: Layers,
  },
];

export default function EditorTab({
  questions,
  setQuestions,
  setUserAnswers,
  setShuffledOrders,
  clearAllQuestions,
  startQuiz,
  alwaysCorrectA,
  setAlwaysCorrectA,
  quizMode,
  setQuizMode,
  updateQuestionAttachments,
  addEssayQuestion,
  updateEssayQuestion,
  isQuizActive,
}) {
  const [bulkInput, setBulkInput] = useState('');
  const [essayDraft, setEssayDraft] = useState('');
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [previewFilter, setPreviewFilter] = useState('all'); // 'all' | 'mc' | 'essay'
  const [lastCreatedId, setLastCreatedId] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null); // { type: 'single', id, title } | { type: 'all', count }
  const previewListRef = useRef(null);

  const mcQuestions = useMemo(
    () => questions.filter((q) => (q.type || 'mc') !== 'essay'),
    [questions]
  );
  const essayQuestions = useMemo(
    () => questions.filter((q) => q.type === 'essay'),
    [questions]
  );

  // Sync preview filter when switching main quizMode
  useEffect(() => {
    if (quizMode === 'multiple_choice') {
      setPreviewFilter('mc');
    } else if (quizMode === 'essay') {
      setPreviewFilter('essay');
    } else {
      setPreviewFilter('all');
    }
  }, [quizMode]);

  const modeQuestions = useMemo(() => {
    if (quizMode === 'multiple_choice') return mcQuestions;
    if (quizMode === 'essay') return essayQuestions;
    return questions;
  }, [quizMode, mcQuestions, essayQuestions, questions]);

  const previewQuestions = useMemo(() => {
    if (previewFilter === 'mc') return mcQuestions;
    if (previewFilter === 'essay') return essayQuestions;
    return questions;
  }, [previewFilter, mcQuestions, essayQuestions, questions]);

  useEffect(() => {
    setBulkInput(serializeQuestionsToText(mcQuestions));
  }, [mcQuestions]);

  // Scroll to newly created essay card in preview
  useEffect(() => {
    if (!lastCreatedId) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(`preview-card-${lastCreatedId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      setLastCreatedId(null);
    }, 60);
    return () => clearTimeout(timer);
  }, [lastCreatedId]);

  const handleSaveMcQuestions = (e) => {
    e.preventDefault();
    const parsed = parseRawQuestionsText(bulkInput);

    if (parsed.length === 0 && bulkInput.trim() !== '') {
      toast.error(
        'Không tìm thấy câu hỏi hợp lệ nào trong nội dung nhập vào. Vui lòng kiểm tra lại định dạng!'
      );
      return;
    }

    const errors = validateParsedQuestions(parsed);
    if (errors.length > 0) {
      const errorSummary =
        errors.slice(0, 5).join('\n') +
        (errors.length > 5 ? `\n... và ${errors.length - 5} lỗi khác.` : '');
      toast.error('Lỗi định dạng câu hỏi', {
        description: errorSummary,
        duration: 5000,
      });
      return;
    }

    const mergedMc = mergeParsedWithExistingAttachments(parsed, mcQuestions);
    const nextAllQuestions = [...mergedMc, ...essayQuestions];
    const activeIds = new Set(nextAllQuestions.map((q) => q.id));

    setUserAnswers((prev) => {
      const next = { ...prev };
      for (const qId in next) {
        if (!activeIds.has(qId)) delete next[qId];
      }
      return next;
    });

    setShuffledOrders((prev) => {
      const next = { ...prev };
      for (const qId in next) {
        if (!activeIds.has(qId)) delete next[qId];
      }
      return next;
    });

    setQuestions(nextAllQuestions);
    if (previewFilter === 'essay') {
      setPreviewFilter('all');
    }
    toast.success(`Đã tạo thành công ${mergedMc.length} câu hỏi trắc nghiệm!`);
  };

  const handleAppendMcTemplate = () => {
    const parsed = parseRawQuestionsText(bulkInput);
    const nextNum = parsed.length + 1;
    const template = `Câu ${nextNum}: Nội dung câu hỏi ${nextNum}?\nA. Đáp án A | Đúng\nB. Đáp án B\nC. Đáp án C\nD. Đáp án D`;
    setBulkInput((prev) => (prev.trim() ? `${prev.trimEnd()}\n\n${template}` : template));
  };

  const handleCreateEssay = (e) => {
    if (e) e.preventDefault();
    const newId = addEssayQuestion(essayDraft.trim());
    setEssayDraft('');
    if (previewFilter === 'mc') {
      setPreviewFilter('all');
    }
    setLastCreatedId(newId);
    toast.success('Đã tạo câu hỏi tự luận sang mục Xem trước!');
  };

  const deleteQuestion = (q, index) => {
    setDeleteModal({
      type: 'single',
      id: q.id,
      title: `Câu ${index + 1}${q.text ? `: ${q.text}` : ''}`,
    });
  };

  const handleClearAll = () => {
    setDeleteModal({
      type: 'all',
      count: questions.length,
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteModal) return;
    if (deleteModal.type === 'single') {
      const targetId = deleteModal.id;
      setQuestions((prev) => prev.filter((q) => q.id !== targetId));
      setUserAnswers((prev) => {
        const next = { ...prev };
        delete next[targetId];
        return next;
      });
      setShuffledOrders((prev) => {
        const next = { ...prev };
        delete next[targetId];
        return next;
      });
      toast.success('Đã xóa câu hỏi!');
    } else if (deleteModal.type === 'all') {
      clearAllQuestions();
      toast.success('Đã xóa toàn bộ câu hỏi!');
    }
    setDeleteModal(null);
  };

  const handleStartQuiz = () => {
    if (quizMode === 'multiple_choice' && mcQuestions.length === 0) {
      toast.warning('Vui lòng lưu ít nhất 1 câu hỏi trắc nghiệm trước khi bắt đầu!');
      return;
    }
    if (quizMode === 'essay') {
      if (essayQuestions.length === 0) {
        toast.warning('Vui lòng nhấn "Create" để tạo ít nhất 1 câu hỏi tự luận!');
        return;
      }
      const hasEmptyEssay = essayQuestions.some((q) => !q.text.trim());
      if (hasEmptyEssay) {
        toast.warning('Có câu hỏi tự luận chưa nhập nội dung đề bài!');
        return;
      }
    }
    if (quizMode === 'combined') {
      if (mcQuestions.length === 0 || essayQuestions.length === 0) {
        toast.warning(
          'Chế độ Kết hợp cần có ít nhất 1 câu Trắc nghiệm và 1 câu Tự luận!'
        );
        return;
      }
      const hasEmptyEssay = essayQuestions.some((q) => !q.text.trim());
      if (hasEmptyEssay) {
        toast.warning('Có câu hỏi tự luận chưa nhập nội dung đề bài!');
        return;
      }
    }

    toast.info('Bắt đầu làm bài thi!');
    startQuiz(shuffleQuestions);
  };

  const showMcEditor = quizMode === 'multiple_choice' || quizMode === 'combined';
  const showEssayEditor = quizMode === 'essay' || quizMode === 'combined';

  const totalCombined = mcQuestions.length + essayQuestions.length;
  const mcPercent =
    totalCombined > 0 ? Math.round((mcQuestions.length / totalCombined) * 100) : 0;
  const essayPercent = totalCombined > 0 ? 100 - mcPercent : 0;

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
            boxShadow: 'var(--shadow-subtle)',
          }}
        >
          <AlertTriangle size={20} className="text-warning" />
          <span>
            <strong>Đang làm bài!</strong> Bạn không thể chỉnh sửa bộ câu hỏi khi đang trong phiên làm bài. Vui lòng nộp bài để có thể thay đổi.
          </span>
        </div>
      )}

      <div
        className="editor-shell"
        style={isQuizActive ? { pointerEvents: 'none', opacity: 0.6, userSelect: 'none' } : {}}
      >
        {/* Top Mode & Action Bar */}
        <div className="editor-mode-card">
          <div className="editor-mode-top">
            <div className="editor-mode-heading">
              <Layers size={20} color="var(--primary)" />
              <h2>Chọn chế độ câu trả lời</h2>
            </div>

            {quizMode === 'combined' && totalCombined > 0 && (
              <div className="editor-ratio-pill">
                <span>
                  Tỷ lệ hiện tại: {mcQuestions.length} Trắc nghiệm ({mcPercent}%) •{' '}
                  {essayQuestions.length} Tự luận ({essayPercent}%)
                </span>
              </div>
            )}
          </div>

          <div className="editor-mode-grid" role="tablist" aria-label="Chọn chế độ câu trả lời">
            {QUIZ_MODES.map((mode) => {
              const Icon = mode.icon;
              const isActive = quizMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`mode-option-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => setQuizMode(mode.id)}
                  disabled={isQuizActive}
                >
                  <span className="mode-option-icon">
                    <Icon size={18} />
                  </span>
                  <span className="mode-option-text">
                    <span className="mode-option-title">{mode.title}</span>
                    <span className="mode-option-desc">{mode.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="editor-mode-active-desc">
            {QUIZ_MODES.find((m) => m.id === quizMode)?.desc}
          </p>

          <div className="editor-toolbar">
            <div className="editor-toolbar-switches">
              {showMcEditor && (
                <label className="filter-switch" style={{ padding: '6px 14px' }}>
                  <input
                    type="checkbox"
                    checked={alwaysCorrectA}
                    onChange={(e) => setAlwaysCorrectA(e.target.checked)}
                    disabled={isQuizActive}
                  />
                  <span>Cố định đáp án đúng ở A</span>
                </label>
              )}
              <label className="filter-switch" style={{ padding: '6px 14px' }}>
                <input
                  type="checkbox"
                  checked={shuffleQuestions}
                  onChange={(e) => setShuffleQuestions(e.target.checked)}
                  disabled={isQuizActive}
                />
                <span>Xáo trộn câu hỏi</span>
              </label>
            </div>

            <div className="editor-toolbar-actions">
              {questions.length > 0 && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={handleClearAll}
                  disabled={isQuizActive}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                >
                  <Trash2 size={14} />
                  Xóa tất cả
                </button>
              )}
              <button
                type="button"
                className="btn btn-success"
                onClick={handleStartQuiz}
                disabled={isQuizActive}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <Play size={16} />
                Bắt đầu làm bài ({modeQuestions.length} câu)
              </button>
            </div>
          </div>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="editor-layout">
          {/* Left Column: Input Studio */}
          <div className="editor-input-column">
            {showMcEditor && (
              <div className="card form-card">
                <div className="card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileText size={20} color="var(--primary)" />
                    <h2>Nhập câu hỏi trắc nghiệm</h2>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleAppendMcTemplate}
                      disabled={isQuizActive}
                      title="Chèn nhanh mẫu câu hỏi trắc nghiệm"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Plus size={14} />
                      Thêm câu mẫu
                    </button>
                    <span className="badge badge-info">{mcQuestions.length} câu</span>
                  </div>
                </div>

                <form onSubmit={handleSaveMcQuestions}>
                  <div className="form-group">
                    <label htmlFor="bulk-questions-input">
                      Dán bộ câu hỏi tại đây (đáp án đúng thêm{' '}
                      <strong style={{ color: 'var(--primary)' }}>| Đúng</strong>){' '}
                      <span className="required">*</span>
                    </label>
                    <textarea
                      id="bulk-questions-input"
                      rows={quizMode === 'combined' ? 12 : 17}
                      value={bulkInput}
                      onChange={(e) => setBulkInput(e.target.value)}
                      placeholder={
                        'Ví dụ:\nCâu 1: Thủ đô của Việt Nam là gì?\nA. Hà Nội | Đúng\nB. TP. Hồ Chí Minh\nC. Đà Nẵng\nD. Hải Phòng'
                      }
                      disabled={isQuizActive}
                    />
                  </div>

                  <div className="form-actions">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={isQuizActive}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Plus size={18} />
                      Create bộ câu hỏi
                    </button>
                  </div>
                </form>
              </div>
            )}

            {showEssayEditor && (
              <div className="card form-card">
                <div className="card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <PenLine size={20} color="var(--warning)" />
                    <h2>Tạo câu hỏi tự luận</h2>
                  </div>
                  <span className="badge badge-warning">{essayQuestions.length} câu</span>
                </div>

                <form onSubmit={handleCreateEssay}>
                  <div className="form-group">
                    <label htmlFor="essay-draft-input">
                      Nội dung câu hỏi tự luận (hoặc bấm Create để soạn trực tiếp ở Xem trước)
                    </label>
                    <textarea
                      id="essay-draft-input"
                      rows={4}
                      value={essayDraft}
                      onChange={(e) => setEssayDraft(e.target.value)}
                      placeholder="Nhập đề bài câu hỏi tự luận..."
                      disabled={isQuizActive}
                    />
                  </div>

                  <div className="form-actions">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={isQuizActive}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Plus size={18} />
                      Create sang Xem trước
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Right Column: Live Preview & Attachment Manager */}
          <div className="editor-preview-column">
            <div className="card list-card">
              <div className="card-header preview-header-wrap">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Eye size={20} color="var(--success)" />
                  <h2>Xem trước câu hỏi</h2>
                  <span className="badge badge-info">{previewQuestions.length} câu</span>
                </div>

                <div className="preview-filter-group" role="group" aria-label="Lọc xem trước câu hỏi">
                  <button
                    type="button"
                    className={`preview-filter-btn ${previewFilter === 'all' ? 'is-active' : ''}`}
                    onClick={() => setPreviewFilter('all')}
                  >
                    Tất cả ({questions.length})
                  </button>
                  <button
                    type="button"
                    className={`preview-filter-btn ${previewFilter === 'mc' ? 'is-active' : ''}`}
                    onClick={() => setPreviewFilter('mc')}
                  >
                    <ListChecks size={14} />
                    Trắc nghiệm ({mcQuestions.length})
                  </button>
                  <button
                    type="button"
                    className={`preview-filter-btn ${previewFilter === 'essay' ? 'is-active' : ''}`}
                    onClick={() => setPreviewFilter('essay')}
                  >
                    <PenLine size={14} />
                    Tự luận ({essayQuestions.length})
                  </button>
                </div>
              </div>

              <div className="questions-list-scroll" ref={previewListRef}>
                {previewQuestions.length === 0 ? (
                  <div className="empty-card" style={{ padding: '40px 16px' }}>
                    <p style={{ color: 'var(--text-muted)' }}>
                      Chưa có câu hỏi nào trong mục đang lọc.
                    </p>
                    <p
                      style={{
                        fontSize: '0.85rem',
                        color: 'var(--text-muted)',
                        marginTop: '6px',
                      }}
                    >
                      {previewFilter === 'essay'
                        ? 'Nhấn nút "Create sang Xem trước" ở cột bên trái để tạo câu hỏi tự luận.'
                        : 'Hãy nhập câu hỏi ở cột bên trái và bấm Lưu hoặc Create.'}
                    </p>
                  </div>
                ) : (
                  previewQuestions.map((q, index) => {
                    const isEssay = q.type === 'essay';
                    return (
                      <div
                        key={q.id}
                        id={`preview-card-${q.id}`}
                        className="editor-item-card"
                      >
                        <div className="editor-item-header">
                          <div className="editor-item-title-wrap">
                            <span
                              className={`editor-type-pill ${isEssay ? 'is-essay' : 'is-mc'}`}
                            >
                              {isEssay ? `Tự luận • Câu ${index + 1}` : `Trắc nghiệm • Câu ${index + 1}`}
                            </span>
                            {isEssay ? (
                              <textarea
                                className="preview-essay-input"
                                placeholder="Nhập nội dung câu hỏi tự luận..."
                                value={q.text}
                                onChange={(e) =>
                                  updateEssayQuestion(q.id, { text: e.target.value })
                                }
                                disabled={isQuizActive}
                                autoFocus={lastCreatedId === q.id}
                              />
                            ) : (
                              <span className="editor-item-title text-wrap-safe">
                                {q.text}
                              </span>
                            )}
                          </div>

                          <div className="editor-item-actions">
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => deleteQuestion(q, index)}
                              disabled={isQuizActive}
                              title="Xóa câu hỏi này"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '4px 8px',
                              }}
                            >
                              <Trash2 size={14} />
                              Xóa
                            </button>
                          </div>
                        </div>

                        {!isEssay && q.options && (
                          <div className="editor-item-options">
                            {['A', 'B', 'C', 'D'].map((optKey) => (
                              <div
                                key={optKey}
                                className={`editor-option-badge ${
                                  q.correct === optKey ? 'is-correct' : ''
                                } text-wrap-safe`}
                              >
                                {optKey}: {q.options[optKey]}
                              </div>
                            ))}
                          </div>
                        )}

                        <QuestionAttachmentsEditor
                          question={q}
                          onUpdateAttachments={updateQuestionAttachments}
                          disabled={isQuizActive}
                        />
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {deleteModal && (
        <div className="editor-modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="editor-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="editor-modal-icon">
              <Trash2 size={28} />
            </div>
            <h3 className="editor-modal-title">
              {deleteModal.type === 'all'
                ? 'Xóa toàn bộ câu hỏi?'
                : 'Xác nhận xóa câu hỏi?'}
            </h3>
            <p className="editor-modal-desc">
              {deleteModal.type === 'all' ? (
                <>
                  Bạn có chắc chắn muốn xóa tất cả{' '}
                  <strong style={{ color: 'var(--danger)' }}>{deleteModal.count} câu hỏi</strong>{' '}
                  cùng toàn bộ hình ảnh và liên kết đính kèm không?
                </>
              ) : (
                <>
                  Bạn có chắc chắn muốn xóa{' '}
                  <strong style={{ color: 'var(--text-main)' }}>
                    {deleteModal.title.length > 90
                      ? `${deleteModal.title.slice(0, 90)}...`
                      : deleteModal.title}
                  </strong>
                  ?
                </>
              )}
            </p>
            <div className="editor-modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteModal(null)}
                style={{ flex: 1 }}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                style={{
                  flex: 1,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <Trash2 size={16} />
                {deleteModal.type === 'all' ? 'Xóa tất cả' : 'Xóa câu hỏi'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
