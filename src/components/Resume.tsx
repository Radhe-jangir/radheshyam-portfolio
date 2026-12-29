import React, { useState } from 'react';
import {
  DEFAULT_RESUME_DATA,
  DEFAULT_RESUME_STYLE,
  resumeToPlainText,
  resumeToWordHtml,
} from '../resumeDefaults';
import { ResumePaper } from './ResumePaper';

export const Resume: React.FC = () => {
  const data = DEFAULT_RESUME_DATA;
  const style = DEFAULT_RESUME_STYLE;
  const [notice, setNotice] = useState('');
  const [zoom, setZoom] = useState(100);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? '' : prev));
    }, 3000);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadWord = () => {
    const html = resumeToWordHtml(data, style);
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.fullName.replace(/\s+/g, '_')}_Resume.doc`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showNotice('Downloaded Word-compatible (.doc) resume.');
  };

  const handleCopyPlainText = async () => {
    try {
      await navigator.clipboard.writeText(resumeToPlainText(data, style));
      showNotice('Copied ATS-friendly plain text.');
    } catch {
      showNotice('Copy failed — please allow clipboard access.');
    }
  };

  return (
    <div className="page-view resume-page-root">
      <section className="page-section container" aria-labelledby="resume-page-title">
        {/* Page Header (hidden on print) */}
        <div className="page-header no-print">
          <div>
            <span className="eyebrow">Resume · View &amp; Download</span>
            <h1
              id="resume-page-title"
              style={{ fontSize: 'clamp(2.2rem, 4.6vw, 3.6rem)', marginBottom: 0 }}
            >
              Curriculum <span className="accent-gradient">Vitae.</span>
            </h1>
          </div>
          <p>
            View my latest resume below, download it as a crisp PDF or Word (.doc) file, or copy ATS-friendly plain text.
          </p>
        </div>

        {/* Public Viewer Toolbar (hidden on print) */}
        <div className="resume-toolbar no-print" role="toolbar" aria-label="Resume actions">
          <div className="resume-toolbar-left">
            {data.customPdfDataUrl ? (
              <a
                className="btn btn-primary"
                href={data.customPdfDataUrl}
                download={data.customPdfName || 'Radheshyam_Suthar_Resume.pdf'}
              >
                Download PDF <span aria-hidden="true">↓</span>
              </a>
            ) : (
              <button className="btn btn-primary" type="button" onClick={handlePrintPdf}>
                Download / Print PDF <span aria-hidden="true">↓</span>
              </button>
            )}
            <button className="btn" type="button" onClick={handleDownloadWord}>
              Word (.doc) <span aria-hidden="true">↓</span>
            </button>
            <button className="btn" type="button" onClick={handleCopyPlainText}>
              Copy Text
            </button>
          </div>

          {!data.customPdfDataUrl && (
            <div className="resume-toolbar-right">
              <div className="zoom-controls" aria-label="Preview zoom">
                <button
                  type="button"
                  className="icon-btn zoom-btn"
                  aria-label="Zoom out"
                  onClick={() => setZoom((z) => Math.max(60, z - 10))}
                >
                  −
                </button>
                <span className="zoom-label">{zoom}%</span>
                <button
                  type="button"
                  className="icon-btn zoom-btn"
                  aria-label="Zoom in"
                  onClick={() => setZoom((z) => Math.min(125, z + 10))}
                >
                  +
                </button>
              </div>
            </div>
          )}
        </div>

        {notice && (
          <div className="resume-toast no-print" role="status">
            {notice}
          </div>
        )}

        {/* Public Resume Document Preview */}
        <div className="resume-workspace">
          <div className="resume-preview-stage">
            {data.customPdfDataUrl ? (
              <div className="pdf-embed-wrap">
                <iframe
                  title={`${data.fullName} Resume PDF`}
                  src={data.customPdfDataUrl}
                  className="pdf-embed-frame"
                />
              </div>
            ) : (
              <div
                className="resume-zoom-wrap"
                style={{
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: 'top center',
                }}
              >
                <ResumePaper data={data} style={style} />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
