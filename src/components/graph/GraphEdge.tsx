import { Node, Edge } from '@/lib/pagerank';

interface GraphEdgeProps {
  edge: Edge;
  sourceNode: Node;
  targetNode: Node;
  sourceRadius: number;
  targetRadius: number;
  onRemove: (edge: Edge) => void;
}

export default function GraphEdge({
  edge,
  sourceNode,
  targetNode,
  sourceRadius,
  targetRadius,
  onRemove,
}: GraphEdgeProps) {
  // Calculate start and end points at the edge of the nodes
  const getIntersection = (p1: {x: number, y: number}, p2: {x: number, y: number}, r: number) => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist === 0) return p1;
    
    return {
      x: p1.x + (dx / dist) * r,
      y: p1.y + (dy / dist) * r
    };
  };

  const start = getIntersection(sourceNode, targetNode, sourceRadius);
  const end = getIntersection(targetNode, sourceNode, targetRadius + 4); // +4 for marker offset

  return (
    <g className="group">
      <line
        x1={start.x}
        y1={start.y}
        x2={end.x}
        y2={end.y}
        stroke="#52525b"
        strokeWidth="1.5"
        markerEnd="url(#arrowhead)"
        className="transition-all duration-300 opacity-40 group-hover:opacity-100 group-hover:stroke-zinc-400"
      />
      {/* Invisible thick line for easier clicking/hovering */}
      <line
        x1={sourceNode.x}
        y1={sourceNode.y}
        x2={targetNode.x}
        y2={targetNode.y}
        stroke="transparent"
        strokeWidth="20"
        className="cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          onRemove(edge);
        }}
      />
    </g>
  );
}
