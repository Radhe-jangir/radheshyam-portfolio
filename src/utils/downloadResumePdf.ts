export function getResumePdfFilename(fullName: string): string {
  const safe = fullName
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${safe || 'Resume'}_Resume.pdf`;
}

export async function downloadResumePdf(fullName: string, elementId = 'printable-resume'): Promise<string> {
  const source = document.getElementById(elementId);
  if (!source) {
    throw new Error('Resume preview element not found.');
  }

  // Wait for custom web fonts (Inter, JetBrains Mono, etc.) to finish loading
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  // Lazy-load PDF libraries so public landing pages stay tiny and fast
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas-pro'),
    import('jspdf'),
  ]);

  // Render an isolated off-screen clone at exact A4 desktop width (210mm = 793.7px at 96dpi)
  // so Android/iPhone screens and zoom levels STILL produce a full-res crisp A4 PDF!
  const A4_PX_WIDTH = 794;
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.position = 'fixed';
  host.style.left = '-10000px';
  host.style.top = '0';
  host.style.width = `${A4_PX_WIDTH}px`;
  host.style.background = '#ffffff';
  host.style.zIndex = '-1';
  host.style.pointerEvents = 'none';

  const clone = source.cloneNode(true) as HTMLElement;
  clone.removeAttribute('id');
  clone.style.width = `${A4_PX_WIDTH}px`;
  clone.style.minHeight = '1122px';
  clone.style.maxHeight = 'none';
  clone.style.height = 'auto';
  clone.style.margin = '0';
  clone.style.transform = 'none';
  clone.style.boxShadow = 'none';
  clone.style.borderRadius = '0';
  clone.style.overflow = 'visible';

  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    const canvas = await html2canvas(clone, {
      scale: 2.5,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      width: A4_PX_WIDTH,
      windowWidth: A4_PX_WIDTH,
      logging: false,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.96);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pdfW = pdf.internal.pageSize.getWidth(); // 210mm
    const pdfH = pdf.internal.pageSize.getHeight(); // 297mm

    let drawW = pdfW;
    let drawH = (canvas.height * pdfW) / canvas.width;

    // Guarantee EXACTLY 1 single A4 page — scale down proportionally if taller than 297mm
    if (drawH > pdfH) {
      drawH = pdfH;
      drawW = (canvas.width * pdfH) / canvas.height;
    }

    const offsetX = (pdfW - drawW) / 2;
    pdf.addImage(imgData, 'JPEG', offsetX, 0, drawW, drawH, undefined, 'FAST');

    const fileName = getResumePdfFilename(fullName);
    pdf.save(fileName);
    return fileName;
  } finally {
    host.remove();
  }
}
