import { ReactNode } from 'react';

interface SectionHeaderProps {
  children: ReactNode;
  className?: string;
}

export default function SectionHeader({ children, className = '' }: SectionHeaderProps) {
  return (
    <h2 className={`text-xs font-bold uppercase tracking-wider text-zinc-400 ${className}`}>
      {children}
    </h2>
  );
}
