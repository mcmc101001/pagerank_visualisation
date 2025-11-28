import { ReactNode, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface AccordionProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

export default function Accordion({ 
  title, 
  children, 
  defaultOpen = false,
  className = ''
}: AccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`glass-panel rounded-2xl overflow-hidden ${className}`}>
      <button
        className="w-full flex items-center justify-between p-4 text-left hover:bg-zinc-800/30 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="font-medium text-zinc-200">{title}</span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-zinc-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-zinc-400" />
        )}
      </button>
      {isOpen && (
        <div className="p-4 pt-0">
          {children}
        </div>
      )}
    </div>
  );
}
