import Plotly from "plotly.js-dist";
import type { GraphNode, GraphEdge } from "./graph";

interface Positions {
  [id: string]: { x: number; y: number };
}

function buildPlotlyTraces(nodes: GraphNode[], edges: GraphEdge[], positions: Positions) {
  const edgeX: (number | null)[] = [];
  const edgeY: (number | null)[] = [];

  for (const edge of edges) {
    const src = positions[edge.from];
    const dst = positions[edge.to];
    if (!src || !dst) continue;
    edgeX.push(src.x, dst.x, null);
    edgeY.push(src.y, dst.y, null);
  }

  const nodeX: number[] = [];
  const nodeY: number[] = [];
  const nodeText: string[] = [];

  for (const node of nodes) {
    const pos = positions[node.id];
    if (!pos) continue;
    nodeX.push(pos.x);
    nodeY.push(pos.y);
    nodeText.push(node.label);
  }

  const edgeTrace: Plotly.Data = {
    x: edgeX,
    y: edgeY,
    mode: "lines",
    type: "scatter",
    hoverinfo: "none",
    line: { color: "#888", width: 1.5 },
    showlegend: false,
  };

  const nodeTrace: Plotly.Data = {
    x: nodeX,
    y: nodeY,
    mode: "text+markers",
    type: "scatter",
    text: nodeText,
    textposition: "middle center",
    hoverinfo: "text",
    marker: {
      size: 40,
      color: "#4a90d9",
      line: { color: "#2c6fad", width: 2 },
    },
    textfont: { color: "#fff", size: 13 },
    showlegend: false,
  };

  return [edgeTrace, nodeTrace];
}

const layout: Partial<Plotly.Layout> = {
  title: { text: "ブレインストーミング", font: { size: 20 } },
  showlegend: false,
  hovermode: "closest",
  xaxis: { showgrid: false, zeroline: false, showticklabels: false },
  yaxis: { showgrid: false, zeroline: false, showticklabels: false },
  paper_bgcolor: "#f8f9fb",
  plot_bgcolor: "#f8f9fb",
  font: { color: "#222" },
  margin: { l: 20, r: 20, t: 60, b: 20 },
};

export async function exportHtml(nodes: GraphNode[], edges: GraphEdge[], positions: Positions) {
  const div = document.createElement("div");
  div.style.width = "1200px";
  div.style.height = "800px";
  div.style.visibility = "hidden";
  document.body.appendChild(div);

  const traces = buildPlotlyTraces(nodes, edges, positions);
  await Plotly.newPlot(div, traces, layout, { responsive: true });

  const html = (Plotly as any).toFullHtml(div);
  Plotly.purge(div);
  document.body.removeChild(div);

  const blob = new Blob([html], { type: "text/html" });
  triggerDownload(URL.createObjectURL(blob), "brainstorm.html");
}

export async function exportPng(nodes: GraphNode[], edges: GraphEdge[], positions: Positions) {
  const div = document.createElement("div");
  div.style.width = "1200px";
  div.style.height = "800px";
  div.style.visibility = "hidden";
  document.body.appendChild(div);

  const traces = buildPlotlyTraces(nodes, edges, positions);
  await Plotly.newPlot(div, traces, layout);
  await Plotly.downloadImage(div, { format: "png", filename: "brainstorm", width: 1200, height: 800 });

  Plotly.purge(div);
  document.body.removeChild(div);
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
