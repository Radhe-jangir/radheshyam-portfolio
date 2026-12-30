import React, { useState, useEffect, useRef } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { ResumePaper } from './ResumePaper';

export const Resume: React.FC = () => {
  const { resumeData: data, resumeStyle: style } = useSiteContent();
  const [zoom, setZoom] = useState(100);
  const [fitScale, setFitScale] = useState(1);
  const paperHostRef = useRef<HTMLDivElement | null>(null);

  // Measure actual rendered height of A4 paper and compute auto-fit scale for single-page A4 print
  useEffect(() => {
    const computeFit = () => {
      const paper = document.getElementById('printable-resume');
      if (!paper) return;
      // Exact 297mm height in CSS pixels at 96dpi ≈ 1122.5px
      const targetHeightPx = style.paperSize === 'letter' ? 1056 : 1122;
      const actualHeight = paper.scrollHeight;
      if (actualHeight > targetHeightPx + 4) {
        setFitScale(Math.max(0.68, targetHeightPx / actualHeight));
      } else {
        setFitScale(1);
      }
    };
    const timer = setTimeout(computeFit, 60);
    window.addEventListener('resize', computeFit);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', computeFit);
    };
  }, [data, style]);

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="page-view resume-page-root">
      <section className="page-section container" aria-labelledby="resume-page-title">
        {/* Page Header (hidden on print) */}
        <div className="page-header no-print">
          <div>
            <span className="eyebrow">Resume · Single-Page A4 PDF</span>
            <h1
              id="resume-page-title"
              style={{ fontSize: 'clamp(2.2rem, 4.6vw, 3.6rem)', marginBottom: 0 }}
            >
              Curriculum <span className="accent-gradient">Vitae.</span>
            </h1>
          </div>
          <p>
            Preview my latest resume below and download it cleanly as a single A4 PDF page.
          </p>
        </div>

        {/* Public Viewer Toolbar — PDF ONLY as requested! */}
        <div className="resume-toolbar no-print" role="toolbar" aria-label="Resume actions">
          <div className="resume-toolbar-left">
            {data.customPdfDataUrl ? (
              <a
                className="btn btn-primary"
                href={data.customPdfDataUrl}
                download={data.customPdfName || 'Radheshyam_Suthar_Resume.pdf'}
              >
                Download PDF (A4) <span aria-hidden="true">↓</span>
              </a>
            ) : (
              <button className="btn btn-primary" type="button" onClick={handlePrintPdf}>
                Download PDF (1 Page A4) <span aria-hidden="true">↓</span>
              </button>
            )}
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

        {/* Public Resume Document Preview */}
        <div className="resume-workspace">
          <div className="resume-preview-stage" ref={paperHostRef}>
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
                  '--rp-print-scale': String(fitScale),
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: 'top center',
                } as React.CSSProperties}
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
