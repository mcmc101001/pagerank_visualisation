'use client';

import { useState, useCallback, useEffect } from 'react';
import { Node, Edge, calculatePageRank } from '@/lib/pagerank';
import GraphEditor from '@/components/GraphEditor';
import ControlPanel from '@/components/ControlPanel';
import ResultsView from '@/components/ResultsView';
import MatrixView from '@/components/MatrixView';
import GlassPanel from '@/components/ui/GlassPanel';
import ResizablePanel from '@/components/ui/ResizablePanel';
import Badge from '@/components/ui/Badge';

export default function Home() {
  const [nodes, setNodes] = useState<Node[]>([
    { id: 'node-1', x: 100, y: 100, label: 'A' },
    { id: 'node-2', x: 300, y: 100, label: 'B' },
    { id: 'node-3', x: 200, y: 300, label: 'C' },
  ]);
  const [edges, setEdges] = useState<Edge[]>([
    { source: 'node-1', target: 'node-2' },
    { source: 'node-2', target: 'node-3' },
    { source: 'node-3', target: 'node-1' },
  ]);
  const [dampingFactor, setDampingFactor] = useState(0.85);
  const [iterations, setIterations] = useState(20);
  const [currentStep, setCurrentStep] = useState(0);
  const [teleportSet, setTeleportSet] = useState<string[]>([]);
  const [isPersonalized, setIsPersonalized] = useState(false);

  const { ranks, history } = calculatePageRank(
    nodes, 
    edges, 
    dampingFactor, 
    iterations,
    1e-6,
    isPersonalized && teleportSet.length > 0 ? teleportSet : undefined
  );

  const handleAddNode = useCallback((node: Node) => {
    setNodes((prev) => [...prev, node]);
  }, []);

  const handleUpdateNode = useCallback((updatedNode: Node) => {
    setNodes((prev) => prev.map((n) => (n.id === updatedNode.id ? updatedNode : n)));
  }, []);

  const handleRemoveNode = useCallback((id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setEdges((prev) => prev.filter((e) => e.source !== id && e.target !== id));
  }, []);

  const handleAddEdge = useCallback((edge: Edge) => {
    // Prevent duplicate edges
    setEdges((prev) => {
      if (prev.some((e) => e.source === edge.source && e.target === edge.target)) {
        return prev;
      }
      return [...prev, edge];
    });
  }, []);

  const handleRemoveEdge = useCallback((edge: Edge) => {
    setEdges((prev) => prev.filter((e) => !(e.source === edge.source && e.target === edge.target)));
  }, []);

  const handlePresetSelect = useCallback((type: 'spider trap' | 'basic') => {
    const width = 600;
    const height = 400;
    const cx = width / 2;
    const cy = height / 2;
    
    let newNodes: Node[] = [];
    let newEdges: Edge[] = [];

    switch (type) {
      case 'basic':
        newNodes = [
          { id: 'node-1', x: cx, y: cy - 50, label: 'A' },
          { id: 'node-2', x: cx + 100, y: cy + 100, label: 'B' },
          { id: 'node-3', x: cx - 100, y: cy + 100, label: 'C' },
          { id: 'node-4', x: cx - 200, y: cy - 100, label: 'D' }
        ];
        newEdges = [
          { source: 'node-1', target: 'node-2' },
          { source: 'node-2', target: 'node-3' },
          { source: 'node-3', target: 'node-1' },
          { source: 'node-4', target: 'node-1' },
          { source: 'node-3', target: 'node-4' }
        ];
        break;
      case 'spider trap':
        newNodes = [
          { id: 'node-1', x: cx, y: cy - 50, label: 'A' },
          { id: 'node-2', x: cx + 100, y: cy + 100, label: 'B' },
          { id: 'node-3', x: cx - 100, y: cy + 100, label: 'C' },
          { id: 'node-4', x: cx - 200, y: cy - 100, label: 'Entry' }
        ];
        newEdges = [
          { source: 'node-1', target: 'node-2' },
          { source: 'node-2', target: 'node-3' },
          { source: 'node-3', target: 'node-1' },
          { source: 'node-4', target: 'node-1' }
        ];
        setDampingFactor(1);
        setIsPersonalized(false);
        break;
    }

    setNodes(newNodes);
    setEdges(newEdges);
    setCurrentStep(0);
  }, []);

  return (
    <main className="flex flex-col h-screen bg-[#09090b] text-zinc-100 font-sans overflow-hidden">
      {/* Header - Fixed height */}
      <div className="shrink-0">
        <GlassPanel className="mx-4 mt-4 mb-4 p-4">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div className="flex flex-col gap-0.5">
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">PageRank</span>
                <span className="font-light text-zinc-400">Visualizer</span>
              </h1>
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-widest">Interactive Algorithm Demo</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-zinc-400">
              <Badge color="zinc">Click to Add</Badge>
              <Badge color="blue">Drag to Move</Badge>
              <Badge color="red">Shift+Drag to Link</Badge>
            </div>
          </div>
        </GlassPanel>
      </div>

      {/* Main Content - Takes remaining space */}
      <div className="flex-1 flex flex-col lg:flex-row px-4 pb-4 overflow-hidden">
        {/* Graph Editor - Takes remaining space */}
        <div className="flex-1 flex flex-col min-h-0">
          <GlassPanel className="flex-1 overflow-hidden relative">
            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.03] pointer-events-none"></div>
            <GraphEditor
              nodes={nodes}
              edges={edges}
              ranks={history[Math.min(currentStep, history.length - 1)] || []}
              onAddNode={handleAddNode}
              onUpdateNode={handleUpdateNode}
              onRemoveNode={handleRemoveNode}
              onAddEdge={handleAddEdge}
              onRemoveEdge={handleRemoveEdge}
            />
          </GlassPanel>
        </div>

        {/* Right Sidebar - Resizable */}
        <ResizablePanel 
          className="flex-shrink-0 overflow-y-auto"
          initialWidth={400}
          minWidth={400}
        >
          <div className="p-4 flex flex-col gap-4 h-full">
            <ControlPanel
              dampingFactor={dampingFactor}
              setDampingFactor={setDampingFactor}
              iterations={iterations}
              setIterations={setIterations}
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
              maxSteps={history.length - 1}
              onPresetSelect={handlePresetSelect}
              nodes={nodes}
              teleportSet={teleportSet}
              setTeleportSet={setTeleportSet}
              isPersonalized={isPersonalized}
              setIsPersonalized={setIsPersonalized}
            />
            <div className="flex-1 flex flex-col gap-4 min-h-0">
              <div className="flex-1 min-h-0">
                <ResultsView nodes={nodes} ranks={history[Math.min(currentStep, history.length - 1)] || []} />
              </div>
              <div className="flex-1 min-h-0">
                <MatrixView nodes={nodes} edges={edges} />
              </div>
            </div>
          </div>
        </ResizablePanel>
      </div>
    </main>
  );
}
