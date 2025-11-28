import { cn } from '@/lib/utils';

interface DividerProps {
  className?: string;
  spacing?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'faint';
}

export default function Divider({ 
  className = '',
  spacing = 'md',
  variant = 'default'
}: DividerProps) {
  const spacingClasses = {
    sm: 'my-3',
    md: 'my-4',
    lg: 'my-6',
  };

  const variantClasses = {
    default: 'bg-gradient-to-r from-transparent via-zinc-800/50 to-transparent',
    faint: 'bg-gradient-to-r from-transparent via-zinc-800/30 to-transparent',
  };

  return (
    <div 
      className={cn(
        'h-px w-full',
        spacingClasses[spacing],
        variantClasses[variant],
        className
      )}
      role="separator"
      aria-orientation="horizontal"
    />
  );
}
