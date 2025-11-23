import { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  color?: string;
  className?: string;
}

export default function Badge({ children, color = 'zinc', className = '' }: BadgeProps) {
  const colorClasses = {
    zinc: 'bg-zinc-500',
    blue: 'bg-blue-500',
    red: 'bg-red-500',
  };

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 bg-zinc-800/50 rounded-full border border-zinc-700/50 ${className}`}>
      <span className={`w-2 h-2 rounded-full ${colorClasses[color as keyof typeof colorClasses] || colorClasses.zinc}`}></span>
      {children}
    </div>
  );
}
