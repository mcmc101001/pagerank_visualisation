import { ReactNode, ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'icon' | 'preset' | 'primary';
  className?: string;
}

export default function Button({ 
  children, 
  variant = 'icon', 
  className = '', 
  disabled,
  ...props 
}: ButtonProps) {
  const baseClasses = 'transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-red-500/50';
  
  const variantClasses = {
    icon: 'p-2.5 hover:bg-zinc-800 rounded-xl text-zinc-500 hover:text-zinc-300 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed',
    preset: 'px-2 py-2 bg-zinc-800/50 hover:bg-zinc-700/50 border border-zinc-700/50 rounded-lg text-[10px] font-medium text-zinc-300 uppercase tracking-wide hover:text-white hover:border-zinc-600 truncate disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-zinc-800/50 disabled:hover:text-zinc-300',
    primary: 'p-3.5 bg-gradient-to-br from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 rounded-xl text-white shadow-lg shadow-red-900/20 transform hover:scale-105 border border-red-400/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:from-red-500 disabled:to-red-600',
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      disabled={disabled}
      aria-disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
