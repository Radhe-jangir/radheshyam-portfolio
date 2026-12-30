import React, { useRef, useState } from 'react';

interface MediaUploaderProps {
  label: string;
  value: string;
  folder: 'logos' | 'images' | 'certificates';
  accept: string;
  hint?: string;
  remoteMode?: boolean;
  publishConfigured?: boolean;
  onChange: (url: string, meta?: { fileType: 'image' | 'pdf'; fileName: string }) => void;
  onNotice?: (msg: string) => void;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({
  label,
  value,
  folder,
  accept,
  hint,
  remoteMode = false,
  publishConfigured = false,
  onChange,
  onNotice,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string>('');

  const displayUrl = localPreview || value;
  const isPdf =
    displayUrl.toLowerCase().includes('.pdf') ||
    displayUrl.startsWith('data:application/pdf');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      onNotice?.('File too large (max 3 MB). Compress it or paste an external URL.');
      return;
    }

    const fileType: 'image' | 'pdf' = file.type === 'application/pdf' ? 'pdf' : 'image';
    setUploading(true);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });

      if (remoteMode && publishConfigured) {
        const base64 = dataUrl.replace(/^data:[^;]+;base64,/, '');
        const res = await fetch('/api/admin/upload-asset', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            mimeType: file.type,
            base64,
            folder,
          }),
        });
        const json = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          url?: string;
          fileName?: string;
          fileType?: 'image' | 'pdf';
          error?: string;
        };
        if (!res.ok || !json.ok || !json.url) {
          onNotice?.(json.error || `Upload failed (HTTP ${res.status}).`);
          return;
        }
        setLocalPreview(dataUrl);
        onChange(json.url, {
          fileType: json.fileType || fileType,
          fileName: json.fileName || file.name,
        });
        onNotice?.(`Uploaded ${file.name} to GitHub! Click "Publish Full Website ↑" to save the link live.`);
      } else {
        if (file.size > 900 * 1024) {
          onNotice?.('Local inline preview is limited to 900 KB. Set GITHUB_TOKEN in Vercel for up to 3 MB uploads.');
          return;
        }
        setLocalPreview('');
        onChange(dataUrl, { fileType, fileName: file.name });
        onNotice?.(`Loaded ${file.name} locally.`);
      }
    } catch {
      onNotice?.('Failed to upload file.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="media-uploader">
      <div className="media-uploader-top">
        <label style={{ margin: 0 }}>{label}</label>
        {hint && <small className="media-hint">{hint}</small>}
      </div>

      <div className="media-uploader-row">
        <div className="media-thumb-box" aria-hidden="true">
          {displayUrl ? (
            isPdf ? (
              <span className="media-pdf-tag">PDF</span>
            ) : (
              <img src={displayUrl} alt="" />
            )
          ) : (
            <span className="media-empty">—</span>
          )}
        </div>

        <input
          type="text"
          value={value}
          placeholder="Upload file or paste URL (/uploads/... or https://...)"
          onChange={(e) => {
            setLocalPreview('');
            const next = e.target.value;
            const inferredType: 'image' | 'pdf' = next.toLowerCase().includes('.pdf')
              ? 'pdf'
              : 'image';
            onChange(next, { fileType: inferredType, fileName: next.split('/').pop() || '' });
          }}
        />

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          hidden
          onChange={handleFile}
        />

        <button
          type="button"
          className="mini-chip active"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? 'Uploading...' : 'Upload'}
        </button>

        {displayUrl && (
          <button
            type="button"
            className="mini-chip danger"
            onClick={() => {
              setLocalPreview('');
              onChange('', { fileType: 'image', fileName: '' });
            }}
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
};
