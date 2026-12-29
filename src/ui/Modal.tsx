import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { GameButton } from './GameButton';

interface ModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Reusable glassmorphic modal with backdrop blur, ESC close, and smooth transitions.
 */
export function Modal({ isOpen, title, onClose, children }: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="sa-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sa-panel sa-modal-box">
        <div className="sa-modal-header">
          <h2 className="sa-modal-title">{title}</h2>
          <GameButton variant="ghost" size="sm" onClick={onClose}>
            ✕
          </GameButton>
        </div>
        <div className="sa-modal-body">{children}</div>
      </div>
    </div>
  );
}
