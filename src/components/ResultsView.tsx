'use client';

import { Node } from '@/lib/pagerank';
import GlassPanel from '@/components/ui/GlassPanel';
import SectionHeader from '@/components/ui/SectionHeader';

interface ResultsViewProps {
  nodes: Node[];
  ranks: number[];
}

export default function ResultsView({ nodes, ranks }: ResultsViewProps) {
  if (nodes.length === 0) {
    return null;
  }

  // Sort nodes by rank for better visualization
  const sortedIndices = nodes
    .map((_, i) => i)
    .sort((a, b) => (ranks[b] || 0) - (ranks[a] || 0));

  // Find max rank for scaling
  const maxRank = Math.max(...ranks, 0.0001); // Avoid division by zero

  return (
    <GlassPanel className="p-6 flex flex-col h-full min-h-0">
      <SectionHeader className="mb-4 shrink-0">PageRank Scores</SectionHeader>
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <div className="flex flex-col gap-3">
        {sortedIndices.map((index) => {
          const node = nodes[index];
          const rank = ranks[index] || 0;
          const percentage = (rank * 100).toFixed(1);

          return (
            <div key={node.id} className="flex items-center gap-4 group shrink-0">
              <div className="w-8 text-sm font-bold text-zinc-500 text-right group-hover:text-zinc-300 transition-colors">{node.label}</div>
              <div className="flex-1 h-10 bg-zinc-900/50 rounded-lg overflow-hidden relative border border-zinc-800/50">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-red-500 transition-all duration-500 ease-out shadow-[0_0_20px_rgba(220,38,38,0.3)] relative"
                  style={{ width: `${Math.min(100, (rank / maxRank) * 100)}%` }} 
                >
                    <div className="absolute inset-0 bg-[url('/noise.png')] opacity-20 mix-blend-overlay"></div>
                </div>
                <div className="absolute inset-0 flex items-center justify-end px-3 text-sm font-mono font-bold text-zinc-100 mix-blend-difference">
                   {rank.toFixed(4)}
                </div>
              </div>
            </div>
          );
        })}
        </div>
      </div>
    </GlassPanel>
  );
}
