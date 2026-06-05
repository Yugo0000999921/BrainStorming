export interface GraphNode {
  id: string;
  label: string;
  x?: number;
  y?: number;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

let nodeCounter = 1;
let edgeCounter = 1;

export function createNode(label: string, x?: number, y?: number): GraphNode {
  return { id: `n${nodeCounter++}`, label, x, y };
}

export function createEdge(from: string, to: string): GraphEdge {
  return { id: `e${edgeCounter++}`, from, to };
}

export function initialGraph(): GraphData {
  return {
    nodes: [{ id: "n0", label: "アイデア" }],
    edges: [],
  };
}
