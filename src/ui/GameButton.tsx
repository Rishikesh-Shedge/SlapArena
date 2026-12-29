import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { soundEngine } from '../audio/SoundEngine';

export type GameButtonVariant =
  | 'primary'
  | 'blue'
  | 'yellow'
  | 'secondary'
  | 'ghost';

export type GameButtonSize = 'sm' | 'md' | 'lg';

interface GameButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GameButtonVariant;
  size?: GameButtonSize;
  icon?: ReactNode;
  children: ReactNode;
}

/**
 * Reusable arcade-styled button with hover/press feedback, neon variants, and UI sound.
 */
export function GameButton({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  type = 'button',
  onClick,
  onMouseEnter,
  ...rest
}: GameButtonProps) {
  return (
    <button
      type={type}
      className={`sa-btn sa-btn-${variant} sa-btn-${size} ${className}`.trim()}
      onMouseEnter={(e) => {
        soundEngine.playUIHover();
        onMouseEnter?.(e);
      }}
      onClick={(e) => {
        soundEngine.playUIClick();
        onClick?.(e);
      }}
      {...rest}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      <span>{children}</span>
    </button>
  );
}
