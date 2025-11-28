'use client';

import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import GlassPanel from '@/components/ui/GlassPanel';
import SectionHeader from '@/components/ui/SectionHeader';
import Button from '@/components/ui/Button';
import Slider from '@/components/ui/Slider';
import Divider from '@/components/ui/Divider';
import Accordion from '@/components/ui/Accordion';

interface ControlPanelProps {
  dampingFactor: number;
  setDampingFactor: (val: number) => void;
  iterations: number;
  setIterations: (val: number) => void;
  currentStep: number;
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>;
  maxSteps: number;
  onPresetSelect: (type: 'basic' | 'spider trap') => void;
  nodes: { id: string; label?: string }[];
  teleportSet: string[];
  setTeleportSet: (ids: string[]) => void;
  isPersonalized: boolean;
  setIsPersonalized: (val: boolean) => void;
}

export default function ControlPanel({
  dampingFactor,
  setDampingFactor,
  iterations,
  setIterations,
  currentStep,
  setCurrentStep,
  maxSteps,
  nodes,
  teleportSet,
  setTeleportSet,
  onPresetSelect,
  isPersonalized,
  setIsPersonalized,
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
    <GlassPanel className="p-0 overflow-hidden">
      <Accordion title="PageRank Controls" defaultOpen={true}>
      {/* Presets */}
      <div className="flex flex-col gap-4">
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

      <div className="flex gap-6 items-center flex-wrap">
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

      {/* Teleport Set Selection */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <SectionHeader>
            <div className="flex items-center gap-2">
              <span>Personalized PageRank</span>
              {isPersonalized && teleportSet.length > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full">
                  {teleportSet.length} selected
                </span>
              )}
            </div>
          </SectionHeader>
          
          <button
            onClick={() => setIsPersonalized(!isPersonalized)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-red-500/50 ${
              isPersonalized ? 'bg-red-500' : 'bg-zinc-700'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                isPersonalized ? 'translate-x-4.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        
        {isPersonalized && (
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-3 max-h-48 overflow-y-auto transition-all duration-200">
            <p className="text-xs text-zinc-400 mb-2">Select nodes for teleport set:</p>
            {nodes.length === 0 ? (
              <p className="text-xs text-zinc-500 italic">No nodes available</p>
            ) : (
              <div className="grid grid-cols-1 gap-1.5">
                {nodes.map((node) => {
                  const isSelected = teleportSet.includes(node.id);
                  return (
                    <label 
                      key={node.id} 
                      className={`flex items-center gap-3 p-1.5 rounded-md transition-colors ${
                        isSelected 
                          ? 'bg-red-500/10 border border-red-500/20' 
                          : 'hover:bg-zinc-800/50 border border-transparent'
                      }`}
                    >
                      <div className="relative">
                        <div className={`w-4 h-4 rounded border ${
                          isSelected 
                            ? 'bg-red-500 border-red-500' 
                            : 'bg-zinc-800 border-zinc-600'
                        } flex items-center justify-center`}>
                          {isSelected && (
                            <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                      </div>
                      <span className={`text-sm ${isSelected ? 'text-white' : 'text-zinc-300'}`}>
                        {node.label || node.id}
                      </span>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setTeleportSet([...teleportSet, node.id]);
                          } else {
                            setTeleportSet(teleportSet.filter(id => id !== node.id));
                          }
                        }}
                        className="sr-only"
                      />
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        )}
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
      </Accordion>
    </GlassPanel>
  );
}
