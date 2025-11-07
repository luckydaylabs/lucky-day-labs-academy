import { ReactNode } from 'react';

interface GlassButtonProps {
  children: ReactNode;
  variant?: 'prominent' | 'standard';
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

export default function GlassButton({ 
  children, 
  variant = 'standard',
  onClick,
  disabled = false,
  type = 'button',
  className = ''
}: GlassButtonProps) {
  const handleClick = () => {
    if (!disabled && onClick) {
      onClick();
    }
  };

  return (
    <button
      type={type}
      onClick={handleClick}
      disabled={disabled}
      className={`w-full rounded-xl py-3.5 px-6 transition-all duration-200 cursor-pointer select-none border border-[hsl(0,0%,21%)] pointer-events-auto ${
        variant === 'prominent' 
          ? 'bg-[hsl(210,70%,55%)] hover:bg-[hsl(210,70%,60%)] shadow-[0_4px_20px_rgba(59,130,246,0.4)] hover:shadow-[0_6px_30px_rgba(59,130,246,0.5)]' 
          : 'glass-morphism neo-blur shadow-lg hover:bg-secondary/10'
      } ${
        disabled 
          ? 'opacity-50 cursor-not-allowed' 
          : 'hover:scale-[1.02] active:scale-[0.98]'
      } ${className}`}
    >
      <span className="text-secondary font-medium text-base drop-shadow-lg relative z-10">
        {children}
      </span>
    </button>
  );
}
