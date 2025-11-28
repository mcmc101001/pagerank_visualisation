export interface Node {
  id: string;
  x: number;
  y: number;
  label?: string;
}

export interface Edge {
  source: string;
  target: string;
}

export interface Graph {
  nodes: Node[];
  edges: Edge[];
}

export type Matrix = number[][];

/**
 * Calculates the transition matrix M where M[i][j] is the probability of moving from j to i.
 * Handles dangling nodes (nodes with no outgoing edges) by distributing probability equally to all nodes.
 */
export function calculateTransitionMatrix(nodes: Node[], edges: Edge[]): Matrix {
  const n = nodes.length;
  if (n === 0) return [];

  const matrix: Matrix = Array(n).fill(0).map(() => Array(n).fill(0));
  const nodeIndices = new Map(nodes.map((node, i) => [node.id, i]));

  // Count outgoing edges for each node
  const outDegree = new Array(n).fill(0);
  edges.forEach(edge => {
    const sourceIndex = nodeIndices.get(edge.source);
    if (sourceIndex !== undefined) {
      outDegree[sourceIndex]++;
    }
  });

  // Fill the matrix
  // M[i][j] = 1 / outDegree[j] if there is a link from j to i
  // If outDegree[j] == 0 (dangling node), M[i][j] = 1 / n for all i
  for (let j = 0; j < n; j++) {
    if (outDegree[j] === 0) {
      // Dangling node: distribute equally
      for (let i = 0; i < n; i++) {
        matrix[i][j] = 1 / n;
      }
    } else {
      // Normal node
      edges.forEach(edge => {
        const sourceIndex = nodeIndices.get(edge.source);
        const targetIndex = nodeIndices.get(edge.target);
        
        if (sourceIndex === j && targetIndex !== undefined) {
          matrix[targetIndex][j] = 1 / outDegree[j];
        }
      });
    }
  }

  return matrix;
}

/**
 * Performs one step of the power iteration: v(t+1) = M * v(t)
 * Incorporates the damping factor (teleportation):
 * v(t+1) = d * M * v(t) + (1 - d) / n * 1
 */
export function stepPageRank(
  currentRanks: number[],
  matrix: Matrix,
  dampingFactor: number = 0.85,
  teleportSet?: number[]
): number[] {
  const n = currentRanks.length;
  const newRanks = new Array(n).fill(0);
  
  // If teleport set is provided, use it for personalization
  // Otherwise, use uniform distribution (original behavior)
  const teleportProbs = teleportSet 
    ? teleportSet.map(v => (1 - dampingFactor) * v)
    : new Array(n).fill((1 - dampingFactor) / n);

  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let j = 0; j < n; j++) {
      sum += matrix[i][j] * currentRanks[j];
    }
    newRanks[i] = dampingFactor * sum + (teleportSet ? teleportProbs[i] : teleportProbs[0]);
  }

  return newRanks;
}

/**
 * Calculates PageRank until convergence or max iterations.
 */
export function calculatePageRank(
  nodes: Node[],
  edges: Edge[],
  dampingFactor: number = 0.85,
  iterations: number = 100,
  epsilon: number = 1e-6,
  teleportSet?: string[] // Array of node IDs in the teleport set
): { ranks: number[]; history: number[][] } {
  const n = nodes.length;
  if (n === 0) return { ranks: [], history: [] };

  const matrix = calculateTransitionMatrix(nodes, edges);
  
  // Initialize ranks equally
  let ranks = new Array(n).fill(1 / n);
  const history: number[][] = [ranks];

  // Convert teleport set node IDs to a probability distribution
  let teleportDistribution: number[] | undefined;
  if (teleportSet && teleportSet.length > 0) {
    teleportDistribution = new Array(n).fill(0);
    const teleportSize = teleportSet.length;
    nodes.forEach((node, i) => {
      if (teleportSet.includes(node.id)) {
        teleportDistribution![i] = 1 / teleportSize;
      }
    });
  }

  for (let iter = 0; iter < iterations; iter++) {
    const newRanks = stepPageRank(ranks, matrix, dampingFactor, teleportDistribution);
    history.push(newRanks);

    // Check convergence (Optional: commented out for visualization purposes to show full history)
    /*
    let diff = 0;
    for (let i = 0; i < n; i++) {
      diff += Math.abs(newRanks[i] - ranks[i]);
    }
    
    ranks = newRanks;
    
    if (diff < epsilon) break;
    */
    ranks = newRanks;
  }

  return { ranks, history };
}
