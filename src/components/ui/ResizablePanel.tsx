'use client';

import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface ResizablePanelProps {
  children: React.ReactNode;
  className?: string;
  initialWidth?: number;
  minWidth?: number;
  side?: 'left' | 'right';
}

export default function ResizablePanel({
  children,
  className = '',
  initialWidth = 400,
  minWidth = 400,
  side = 'right',
  ...props
}: ResizablePanelProps) {
  // Calculate max width as 50% of viewport width
  const [maxWidth, setMaxWidth] = useState<number>(0);
  
  // Update max width on mount and window resize
  useEffect(() => {
    const updateMaxWidth = () => {
      setMaxWidth(Math.max(400, Math.floor(window.innerWidth * 0.5)));
    };
    
    // Set initial max width
    updateMaxWidth();
    
    // Update on window resize
    window.addEventListener('resize', updateMaxWidth);
    return () => window.removeEventListener('resize', updateMaxWidth);
  }, []);
  
  // Ensure initial width is within bounds
  const [width, setWidth] = useState(() => {
    return Math.min(maxWidth, Math.max(minWidth, initialWidth));
  });
  
  // Update width if maxWidth or minWidth changes
  useEffect(() => {
    setWidth(current => {
      const newWidth = Math.min(maxWidth, Math.max(minWidth, current));
      return newWidth;
    });
  }, [maxWidth, minWidth]);
  const [isResizing, setIsResizing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    startXRef.current = e.clientX;
    startWidthRef.current = width;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing) return;
    
    const delta = side === 'right' 
      ? startXRef.current - e.clientX 
      : e.clientX - startXRef.current;
    
    const newWidth = Math.min(maxWidth, Math.max(minWidth, startWidthRef.current + delta));
    setWidth(newWidth);
  };

  const handleMouseUp = () => {
    if (isResizing) {
      setIsResizing(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }
  };

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  return (
    <div 
      ref={panelRef}
      className={cn(
        'relative flex h-full pl-4',
        side === 'right' ? 'flex-row' : 'flex-row-reverse',
        className
      )}
      style={{ 
        width: `${width}px`,
      }}
      {...props}
    >
      <div 
        className={`relative w-1.5 h-full flex-shrink-0 z-10 ${
          side === 'left' ? '-ml-0.5' : '-mr-0.5'
        }`}
      >
        <div
          className="absolute left-1/2 z-50 -translate-x-1/2 top-0 bottom-0 w-8 cursor-col-resize flex justify-center items-center group"
          onMouseDown={handleMouseDown}
        >
          <div className="w-1.5 h-full bg-transparent group-hover:bg-red-500/30 group-active:bg-red-500/50 transition-colors duration-150">
            <div className="w-px h-full bg-zinc-800 group-hover:bg-transparent mx-auto" />
          </div>
        </div>
      </div>
      <div className="h-full flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
