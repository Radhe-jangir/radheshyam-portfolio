import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface PortalModalProps {
  onClose: () => void;
  ariaLabelledBy: string;
  ariaDescribedBy?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const PortalModal: React.FC<PortalModalProps> = ({
  onClose,
  ariaLabelledBy,
  ariaDescribedBy,
  className = '',
  style,
  children,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`modal-card ${className}`} style={style}>
        {children}
      </div>
    </div>,
    document.body
  );
};
