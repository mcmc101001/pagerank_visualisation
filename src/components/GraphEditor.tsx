'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { Node, Edge } from '@/lib/pagerank';
import GraphNode from '@/components/graph/GraphNode';
import GraphEdge from '@/components/graph/GraphEdge';

interface GraphEditorProps {
  nodes: Node[];
  edges: Edge[];
  ranks: number[];
  onAddNode: (node: Node) => void;
  onUpdateNode: (node: Node) => void;
  onRemoveNode: (id: string) => void;
  onAddEdge: (edge: Edge) => void;
  onRemoveEdge: (edge: Edge) => void;
}

export default function GraphEditor({
  nodes,
  edges,
  ranks,
  onAddNode,
  onUpdateNode,
  onRemoveNode,
  onAddEdge,
  onRemoveEdge,
}: GraphEditorProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [connectingNode, setConnectingNode] = useState<string | null>(null);
  const [editingNode, setEditingNode] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const mouseDownOnCanvas = useRef(false);

  // Keep a ref to nodes to access them in event handlers without triggering re-effects
  const nodesRef = useRef(nodes);
  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  const handleNodeDoubleClick = useCallback((e: React.MouseEvent, node: Node) => {
    e.stopPropagation();
    setEditingNode(node.id);
    setEditValue(node.label || '');
  }, []);

  const handleEditSubmit = useCallback(() => {
    if (editingNode) {
      const node = nodes.find(n => n.id === editingNode);
      if (node) {
        onUpdateNode({ ...node, label: editValue });
      }
      setEditingNode(null);
    }
  }, [editingNode, nodes, editValue, onUpdateNode]);

  const handleEditKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleEditSubmit();
    } else if (e.key === 'Escape') {
      setEditingNode(null);
    }
  }, [handleEditSubmit]);

  // Handle canvas click to add node
  const handleCanvasClick = (e: React.MouseEvent) => {
    if (!mouseDownOnCanvas.current) return;
    if (draggingNode || connectingNode) return;
    
    if (e.target === svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const id = `node-${Date.now()}`;
      onAddNode({ id, x, y, label: `${nodes.length + 1}` });
    }
  };

  const handleNodeMouseDown = useCallback((e: React.MouseEvent, id: string) => {
    e.preventDefault();
    if (e.shiftKey) {
      setConnectingNode(id);
    } else {
      setDraggingNode(id);
    }
  }, []);

  // Global mouse move/up handlers for robust dragging
  useEffect(() => {
    const handleWindowMouseMove = (e: MouseEvent) => {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;
      
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMousePos({ x, y });

      if (draggingNode) {
        const node = nodesRef.current.find(n => n.id === draggingNode);
        if (node) {
          const clampedX = Math.max(0, Math.min(x, rect.width));
          const clampedY = Math.max(0, Math.min(y, rect.height));
          onUpdateNode({ ...node, x: clampedX, y: clampedY });
        }
      }
    };

    const handleWindowMouseUp = () => {
      setDraggingNode(null);
      setConnectingNode(null);
    };

    if (draggingNode || connectingNode) {
      window.addEventListener('mousemove', handleWindowMouseMove);
      window.addEventListener('mouseup', handleWindowMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [draggingNode, connectingNode, onUpdateNode]);

  const handleNodeMouseUp = useCallback((e: React.MouseEvent, id: string) => {
    if (connectingNode && connectingNode !== id) {
      e.stopPropagation();
      onAddEdge({ source: connectingNode, target: id });
      setConnectingNode(null);
    }
  }, [connectingNode, onAddEdge]);

  // Calculate node radius based on rank
  const getNodeRadius = (index: number) => {
    const rank = ranks[index] || 0;
    return 25 + rank * 120; 
  };

  return (
    <svg
      ref={svgRef}
      className="w-full h-full flex-1 block cursor-crosshair bg-transparent"
      onMouseDown={(e) => {
        mouseDownOnCanvas.current = e.target === svgRef.current;
      }}
      onClick={handleCanvasClick}
    >
      <defs>
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="9" 
          refY="3.5"
          orient="auto"
        >
          <polygon points="0 0, 10 3.5, 0 7" fill="#52525b" />
        </marker>
        
        <radialGradient id="nodeGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
          <stop offset="0%" stopColor="#27272a" />
          <stop offset="100%" stopColor="#18181b" />
        </radialGradient>
        
        <radialGradient id="activeNodeGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0.05" />
        </radialGradient>

        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      {/* Edges */}
      {edges.map((edge) => {
        const sourceIndex = nodes.findIndex(n => n.id === edge.source);
        const targetIndex = nodes.findIndex(n => n.id === edge.target);
        const source = nodes[sourceIndex];
        const target = nodes[targetIndex];
        
        if (!source || !target) return null;

        const sourceRadius = getNodeRadius(sourceIndex);
        const targetRadius = getNodeRadius(targetIndex);

        return (
          <GraphEdge
            key={`${edge.source}-${edge.target}`}
            edge={edge}
            sourceNode={source}
            targetNode={target}
            sourceRadius={sourceRadius}
            targetRadius={targetRadius}
            onRemove={onRemoveEdge}
          />
        );
      })}

      {/* Connection Line */}
      {connectingNode && (() => {
        const source = nodes.find(n => n.id === connectingNode);
        if (!source) return null;
        return (
          <line
            x1={source.x}
            y1={source.y}
            x2={mousePos.x}
            y2={mousePos.y}
            stroke="#ef4444"
            strokeWidth="2"
            strokeDasharray="4,4"
            className="animate-pulse"
          />
        );
      })()}

      {/* Nodes */}
      {nodes.map((node, i) => {
        const radius = getNodeRadius(i);
        const isConnecting = connectingNode === node.id;
        const isEditing = editingNode === node.id;
        
        return (
          <GraphNode
            key={node.id}
            node={node}
            rank={ranks[i] || 0}
            radius={radius}
            isConnecting={isConnecting}
            isEditing={isEditing}
            editValue={editValue}
            onMouseDown={handleNodeMouseDown}
            onMouseUp={handleNodeMouseUp}
            onDoubleClick={handleNodeDoubleClick}
            onRemove={onRemoveNode}
            onEditChange={setEditValue}
            onEditSubmit={handleEditSubmit}
            onEditKeyDown={handleEditKeyDown}
          />
        );
      })}
    </svg>
  );
}
