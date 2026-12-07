import React, { useState, useRef } from 'react';
import { toast } from 'sonner';
import {
  ImagePlus,
  Link2,
  X,
  ChevronDown,
  ChevronUp,
  Paperclip,
  Trash2,
} from 'lucide-react';
import {
  MAX_QUESTION_IMAGES,
  compressImageFile,
  normalizeExternalUrl,
} from '../../utils';
import './QuestionAttachments.css';

export default function QuestionAttachmentsEditor({
  question,
  onUpdateAttachments,
  disabled = false,
  defaultOpen = false,
}) {
  const images = Array.isArray(question.images) ? question.images : [];
  const attachmentUrl = question.attachmentUrl || null;

  const [isOpen, setIsOpen] = useState(
    defaultOpen || images.length > 0 || !!(attachmentUrl && attachmentUrl.url)
  );
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const isMaxImages = images.length >= MAX_QUESTION_IMAGES;

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const remainingSlots = MAX_QUESTION_IMAGES - images.length;
    if (remainingSlots <= 0) {
      toast.warning(`Mỗi câu hỏi chỉ được tối đa ${MAX_QUESTION_IMAGES} hình ảnh.`);
      return;
    }

    const filesToProcess = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      toast.info(`Chỉ thêm ${remainingSlots} ảnh đầu tiên do giới hạn tối đa ${MAX_QUESTION_IMAGES} ảnh.`);
    }

    setIsUploading(true);
    try {
      const compressed = await Promise.all(
        filesToProcess.map((file) => compressImageFile(file))
      );
      onUpdateAttachments(question.id, {
        images: [...images, ...compressed].slice(0, MAX_QUESTION_IMAGES),
      });
      toast.success('Đã thêm hình ảnh vào câu hỏi!');
    } catch (err) {
      toast.error(err.message || 'Không thể tải hình ảnh.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    onUpdateAttachments(question.id, {
      images: images.filter((_, idx) => idx !== indexToRemove),
    });
  };

  const handleLinkUrlChange = (value) => {
    if (!value.trim()) {
      onUpdateAttachments(question.id, { attachmentUrl: null });
    } else {
      onUpdateAttachments(question.id, { attachmentUrl: { url: value } });
    }
  };

  const handleClearLink = () => {
    onUpdateAttachments(question.id, { attachmentUrl: null });
  };

  const hasAttachments = images.length > 0 || !!(attachmentUrl && attachmentUrl.url);

  return (
    <div className="qa-editor">
      <div className="qa-editor-header">
        <button
          type="button"
          className={`qa-editor-toggle ${hasAttachments ? 'has-items' : ''}`}
          onClick={() => setIsOpen((prev) => !prev)}
          disabled={disabled}
        >
          <Paperclip size={14} />
          <span>Chèn đính kèm (Ảnh / URL)</span>
          {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>

        <div className="qa-editor-summary">
          <span>{images.length}/{MAX_QUESTION_IMAGES} ảnh</span>
          {attachmentUrl?.url && <span>• Đã gắn link</span>}
        </div>
      </div>

      {isOpen && (
        <div className="qa-editor-body">
          {/* Hình ảnh */}
          <div>
            <div className="qa-section-label">
              <span>Hình ảnh câu hỏi</span>
              <span className={`qa-limit-badge ${isMaxImages ? 'is-full' : ''}`}>
                {images.length}/{MAX_QUESTION_IMAGES} ảnh {isMaxImages ? '(Đã tối đa)' : ''}
              </span>
            </div>

            {images.length > 0 && (
              <div className="qa-thumb-grid">
                {images.map((src, idx) => (
                  <div key={idx} className="qa-thumb-item">
                    <img src={src} alt={`Ảnh câu hỏi ${idx + 1}`} />
                    {!disabled && (
                      <button
                        type="button"
                        className="qa-thumb-remove"
                        onClick={() => handleRemoveImage(idx)}
                        title="Xóa ảnh này"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {!isMaxImages && !disabled && (
              <div className="qa-image-controls">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  className="qa-upload-btn"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                >
                  <ImagePlus size={15} />
                  <span>{isUploading ? 'Đang xử lý...' : 'Tải ảnh từ máy'}</span>
                </button>
              </div>
            )}
          </div>

          {/* URL đính kèm bên dưới câu hỏi */}
          <div>
            <div className="qa-section-label">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Link2 size={14} color="var(--primary)" />
                URL đính kèm bên dưới câu hỏi (chuyển sang link khác)
              </span>
            </div>
            <div className="qa-link-row">
              <input
                type="text"
                className="qa-input"
                placeholder="Dán URL vào đây (vd: https://docs.google.com/...)"
                value={attachmentUrl?.url || ''}
                onChange={(e) => handleLinkUrlChange(e.target.value)}
                onBlur={(e) => {
                  const normalized = normalizeExternalUrl(e.target.value);
                  if (normalized !== (e.target.value || '').trim()) {
                    handleLinkUrlChange(normalized);
                  }
                }}
                disabled={disabled}
              />
              {attachmentUrl?.url && !disabled && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={handleClearLink}
                  title="Xóa URL đính kèm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}
                >
                  <Trash2 size={13} />
                  Xóa link
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
