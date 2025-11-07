import { ReactNode, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface GlassSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  blur?: 'sm' | 'md' | 'lg' | 'xl';
  opacity?: 'light' | 'medium' | 'heavy';
  border?: boolean;
  rounded?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  shadow?: boolean;
}

const blurVariants = {
  sm: 'backdrop-blur-sm',
  md: 'backdrop-blur-md',
  lg: 'backdrop-blur-lg',
  xl: 'backdrop-blur-xl'
};

const opacityVariants = {
  light: 'bg-secondary/10',
  medium: 'bg-secondary/20',
  heavy: 'bg-secondary/30'
};

const roundedVariants = {
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  '3xl': 'rounded-3xl'
};

export default function GlassSurface({
  children,
  blur = 'xl',
  opacity = 'medium',
  border = true,
  rounded = '2xl',
  shadow = true,
  className,
  ...props
}: GlassSurfaceProps) {
  return (
    <div
      className={cn(
        // Base glass effect
        blurVariants[blur],
        opacityVariants[opacity],
        roundedVariants[rounded],
        
        // Border
        border && 'border border-secondary/30',
        
        // Shadow
        shadow && 'shadow-lg',
        
        // Transition
        'transition-all duration-300',
        
        // Custom className
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
