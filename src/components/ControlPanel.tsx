'use client';

import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import GlassPanel from '@/components/ui/GlassPanel';
import SectionHeader from '@/components/ui/SectionHeader';
import Button from '@/components/ui/Button';
import Slider from '@/components/ui/Slider';
import Divider from '@/components/ui/Divider';

interface ControlPanelProps {
  dampingFactor: number;
  setDampingFactor: (val: number) => void;
  iterations: number;
  setIterations: (val: number) => void;
  currentStep: number;
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>;
  maxSteps: number;
  onPresetSelect: (type: 'basic' | 'spider trap') => void;
}

export default function ControlPanel({
  dampingFactor,
  setDampingFactor,
  iterations,
  setIterations,
  currentStep,
  setCurrentStep,
  maxSteps,
  onPresetSelect,
}: ControlPanelProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= maxSteps) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, maxSteps, setCurrentStep]);

  return (
    <GlassPanel className="p-6 flex flex-col gap-6">
      {/* Presets */}
      <div className="flex flex-col gap-3">
        <SectionHeader>Load Preset</SectionHeader>
        <div className="grid grid-cols-4 gap-2">
          {['basic', 'spider trap'].map((preset) => (
            <Button
              key={preset}
              variant="preset"
              onClick={() => onPresetSelect(preset as any)}
              title={preset}
            >
              {preset}
            </Button>
          ))}
        </div>
      </div>

      <Divider />

      <div className="flex gap-8 items-center flex-wrap">
        <Slider
          label="Teleport Ratio (1-d)"
          value={dampingFactor}
          min={0}
          max={1}
          step={0.01}
          formatValue={(val) => (1 - val).toFixed(2)}
          leftLabel="Random Walk"
          rightLabel="Link Follow"
          onChange={(e) => setDampingFactor(parseFloat(e.target.value))}
          className="min-w-[240px] flex-1"
        />

        <div className="flex flex-col gap-3 min-w-[140px]">
          <SectionHeader>Iterations</SectionHeader>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="100"
              value={iterations}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                if (!isNaN(val)) {
                  setIterations(Math.max(1, Math.min(100, val)));
                } else if (e.target.value === '') {
                  // Allow clearing, but since parent expects number, we might need to handle this differently.
                  // For now, let's just not update if it's NaN, or set to 1?
                  // Better UX: Don't update state if invalid, or use a local string state.
                  // Given the constraints, let's just clamp to min if NaN/empty to avoid crashes.
                  setIterations(1);
                }
              }}
              className="flex-1 min-w-0 bg-zinc-900/50 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 focus:outline-none transition-all font-mono"
            />
            <span className="text-[10px] text-zinc-600 font-bold">STEPS</span>
          </div>
        </div>
      </div>

      <Divider />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="icon"
            onClick={() => {
              setIsPlaying(false)
              setCurrentStep(0)
            }}
            title="Reset"
          >
            <RotateCcw size={18} strokeWidth={2} />
          </Button>
          <Button
            variant="icon"
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            title="Previous Step"
          >
            <SkipBack size={18} strokeWidth={2} />
          </Button>
          <Button
            variant="primary"
            onClick={() => setIsPlaying(!isPlaying)}
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause size={20} fill="currentColor" className="text-white" /> : <Play size={20} fill="currentColor" className="text-white ml-0.5" />}
          </Button>
          <Button
            variant="icon"
            onClick={() => setCurrentStep(Math.min(maxSteps, currentStep + 1))}
            disabled={currentStep === maxSteps}
            title="Next Step"
          >
            <SkipForward size={18} strokeWidth={2} />
          </Button>
        </div>
        
        <div className="flex flex-col items-end">
          <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-0.5">Current Step</div>
          <div className="text-sm font-mono text-zinc-300">
            <span className="text-red-500 font-bold text-lg">{currentStep}</span>
            <span className="mx-1.5 text-zinc-700">/</span>
            {maxSteps}
          </div>
        </div>
      </div>
    </GlassPanel>
  );
}
