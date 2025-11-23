interface DividerProps {
  className?: string;
}

export default function Divider({ className = '' }: DividerProps) {
  return (
    <div 
      className={`h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent ${className}`}
      role="separator"
      aria-orientation="horizontal"
    />
  );
}
