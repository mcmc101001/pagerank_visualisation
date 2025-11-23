'use client';

import { Node, Edge, calculateTransitionMatrix } from '@/lib/pagerank';
import GlassPanel from '@/components/ui/GlassPanel';
import SectionHeader from '@/components/ui/SectionHeader';

interface MatrixViewProps {
  nodes: Node[];
  edges: Edge[];
}

export default function MatrixView({ nodes, edges }: MatrixViewProps) {
  if (nodes.length === 0) {
    return (
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 text-center text-gray-500">
        Add nodes to see the transition matrix.
      </div>
    );
  }

  const matrix = calculateTransitionMatrix(nodes, edges);

  return (
    <GlassPanel className="p-6 flex flex-col flex-1 min-h-0 overflow-hidden">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <SectionHeader>Transition Matrix (M)</SectionHeader>
        <div className="text-[10px] text-zinc-600 font-medium uppercase tracking-widest bg-zinc-900/50 px-2 py-1 rounded border border-zinc-800">
          Prob: Col → Row
        </div>
      </div>
      
      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="min-w-full text-sm text-center border-separate border-spacing-0">
          <thead>
            <tr>
              <th className="p-3 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur sticky top-0 left-0 z-20"></th>
              {nodes.map((node) => (
                <th key={node.id} className="p-3 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur font-bold text-zinc-300 sticky top-0 z-10">
                  {node.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {nodes.map((rowNode, i) => (
              <tr key={rowNode.id} className="group hover:bg-zinc-800/30 transition-colors">
                <td className="p-3 border-r border-zinc-800 bg-zinc-900/95 backdrop-blur font-bold text-zinc-300 sticky left-0 z-10">
                  {rowNode.label}
                </td>
                {nodes.map((colNode, j) => {
                  const val = matrix[i][j];
                  // Highlight non-zero values with refined red tint
                  const bgOpacity = val > 0 ? Math.max(0.05, val * 0.6) : 0;
                  return (
                    <td
                      key={`${rowNode.id}-${colNode.id}`}
                      className="p-3 border border-zinc-800/50 transition-all duration-300 font-mono text-xs relative"
                      style={{
                        backgroundColor: val > 0 ? `rgba(239, 68, 68, ${bgOpacity})` : 'transparent',
                        color: val > 0.5 ? 'white' : val > 0 ? '#fca5a5' : '#52525b',
                      }}
                    >
                      {val > 0 && (
                        <div className="absolute inset-0 border border-red-500/20 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity" />
                      )}
                      {val.toFixed(2)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassPanel>
  );
}
