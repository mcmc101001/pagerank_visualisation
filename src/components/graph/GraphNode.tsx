import { Node } from '@/lib/pagerank';
import { X } from 'lucide-react';

interface GraphNodeProps {
  node: Node;
  rank: number;
  radius: number;
  isConnecting: boolean;
  isEditing: boolean;
  editValue: string;
  onMouseDown: (e: React.MouseEvent, id: string) => void;
  onMouseUp: (e: React.MouseEvent, id: string) => void;
  onDoubleClick: (e: React.MouseEvent, node: Node) => void;
  onRemove: (id: string) => void;
  onEditChange: (value: string) => void;
  onEditSubmit: () => void;
  onEditKeyDown: (e: React.KeyboardEvent) => void;
}

export default function GraphNode({
  node,
  rank,
  radius,
  isConnecting,
  isEditing,
  editValue,
  onMouseDown,
  onMouseUp,
  onDoubleClick,
  onRemove,
  onEditChange,
  onEditSubmit,
  onEditKeyDown,
}: GraphNodeProps) {
  return (
    <g
      transform={`translate(${node.x},${node.y})`}
      onMouseDown={(e) => onMouseDown(e, node.id)}
      onMouseUp={(e) => onMouseUp(e, node.id)}
      className="cursor-move transition-all duration-300 ease-out group"
    >
      {/* Glow effect behind node */}
      <circle
        r={radius + 8}
        fill="transparent"
        className={`transition-all duration-500 ${isConnecting ? 'fill-red-500/20' : 'group-hover:fill-zinc-700/30'}`}
      />
      
      {/* Main Node Circle */}
      <circle
        r={radius}
        fill="url(#nodeGradient)"
        stroke={isConnecting ? "#ef4444" : "#3f3f46"}
        strokeWidth={isConnecting ? 2 : 1.5}
        className={`shadow-lg transition-all duration-300 ${isConnecting ? 'filter drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'group-hover:stroke-zinc-400'}`}
        onDoubleClick={(e) => onDoubleClick(e, node)}
      />
      
      {/* Label or Input */}
      {isEditing ? (
        <foreignObject x={-40} y={-10} width="80" height="20">
          <input
            autoFocus
            value={editValue}
            onChange={(e) => onEditChange(e.target.value)}
            onBlur={onEditSubmit}
            onKeyDown={onEditKeyDown}
            className="w-full h-full bg-zinc-900/90 text-white text-xs text-center border border-red-500 rounded outline-none"
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          />
        </foreignObject>
      ) : (
        <text
          textAnchor="middle"
          dy=".3em"
          className="select-none pointer-events-none text-sm font-bold fill-zinc-200"
          style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}
        >
          {node.label}
        </text>
      )}
      
      {/* Rank Value */}
      <text
        textAnchor="middle"
        dy={`${radius + 26}px`}
        className="select-none pointer-events-none text-xs font-mono font-bold fill-zinc-400 bg-black/50 px-2 py-1 rounded"
      >
        {rank.toFixed(3)}
      </text>
      
      {/* Delete button on hover */}
      <foreignObject x={radius} y={-radius - 12} width="24" height="24" className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(node.id);
          }}
          className="bg-red-500/90 text-white rounded-full p-1 hover:bg-red-600 shadow-lg backdrop-blur-sm flex items-center justify-center w-6 h-6"
        >
          <X size={12} strokeWidth={3} />
        </button>
      </foreignObject>
    </g>
  );
}
