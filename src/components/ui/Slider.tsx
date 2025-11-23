import { InputHTMLAttributes } from 'react';

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  formatValue?: (value: number) => string;
  leftLabel?: string;
  rightLabel?: string;
  className?: string;
}

export default function Slider({
  label,
  value,
  min,
  max,
  step,
  formatValue = (val) => val.toFixed(2),
  leftLabel,
  rightLabel,
  className = '',
  disabled,
  ...props
}: SliderProps) {
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex justify-between items-center">
        {label}
        <span className="px-2 py-1 rounded bg-zinc-800 text-zinc-200 font-mono text-xs border border-zinc-700">
          {formatValue(value)}
        </span>
      </label>
      <div className="relative h-6 flex items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-disabled={disabled}
          className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-500 hover:accent-red-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          {...props}
        />
      </div>
      {(leftLabel || rightLabel) && (
        <div className="flex justify-between text-[10px] text-zinc-600 font-medium uppercase tracking-widest">
          <span>{leftLabel}</span>
          <span>{rightLabel}</span>
        </div>
      )}
    </div>
  );
}
