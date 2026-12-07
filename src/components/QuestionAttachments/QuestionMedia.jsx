import React, { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { normalizeExternalUrl } from '../../utils';
import './QuestionAttachments.css';

export default function QuestionMedia({ images = [], attachmentUrl = null }) {
  const [zoomSrc, setZoomSrc] = useState(null);

  const validImages = Array.isArray(images) ? images.filter(Boolean).slice(0, 2) : [];
  const rawLink = attachmentUrl?.url?.trim() || '';
  const safeHref = rawLink ? normalizeExternalUrl(rawLink) : '';
  const linkLabel = attachmentUrl?.label?.trim() || rawLink;

  if (validImages.length === 0 && !safeHref) {
    return null;
  }

  return (
    <>
      <div className="question-media-wrap">
        {validImages.length > 0 && (
          <div className="question-images-grid">
            {validImages.map((src, idx) => (
              <div
                key={idx}
                className="question-image-card"
                onClick={() => setZoomSrc(src)}
                title="Nhấn để phóng to ảnh"
              >
                <img src={src} alt={`Hình minh họa ${idx + 1}`} loading="lazy" />
              </div>
            ))}
          </div>
        )}

        {safeHref && (
          <div className="question-link-box">
            <a
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="question-external-link"
            >
              <ExternalLink size={15} style={{ flexShrink: 0 }} />
              <span>{linkLabel}</span>
            </a>
          </div>
        )}
      </div>

      {zoomSrc && (
        <div
          className="qa-lightbox-backdrop"
          onClick={() => setZoomSrc(null)}
        >
          <div
            className="qa-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={zoomSrc} alt="Xem ảnh phóng to" />
            <button
              type="button"
              className="qa-lightbox-close"
              onClick={() => setZoomSrc(null)}
              title="Đóng"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
