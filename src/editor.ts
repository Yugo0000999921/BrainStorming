import { Network, DataSet } from "vis-network/standalone";
import { createNode, createEdge, initialGraph } from "./graph";
import type { GraphNode, GraphEdge } from "./graph";

export class GraphEditor {
  private network: Network;
  private nodes: DataSet<GraphNode>;
  private edges: DataSet<GraphEdge>;
  private connectMode = false;
  private connectSource: string | null = null;

  constructor(container: HTMLElement) {
    const init = initialGraph();
    this.nodes = new DataSet(init.nodes);
    this.edges = new DataSet(init.edges);

    this.network = new Network(
      container,
      { nodes: this.nodes, edges: this.edges },
      {
        nodes: {
          shape: "box",
          font: { size: 16, face: "sans-serif", color: "#fff" },
          color: { background: "#4a90d9", border: "#2c6fad", highlight: { background: "#f0a500", border: "#c07800" } },
          margin: { top: 10, right: 10, bottom: 10, left: 10 },
        },
        edges: {
          arrows: { to: { enabled: true, scaleFactor: 0.8 } },
          color: { color: "#888", highlight: "#f0a500" },
          smooth: { enabled: true, type: "dynamic", roundness: 0.5 },
        },
        physics: {
          enabled: true,
          solver: "forceAtlas2Based",
          forceAtlas2Based: { gravitationalConstant: -80, springLength: 120 },
        },
        interaction: {
          multiselect: true,
          hover: true,
        },
        manipulation: { enabled: false },
      }
    );

    this.network.on("doubleClick", (params) => {
      if (params.nodes.length === 1) {
        this.editNodeLabel(params.nodes[0]);
      }
    });

    this.network.on("click", (params) => {
      if (!this.connectMode) return;
      if (params.nodes.length !== 1) return;
      const clicked = String(params.nodes[0]);

      if (this.connectSource === null) {
        this.connectSource = clicked;
        this.network.selectNodes([clicked]);
        this.updateStatus("接続元を選択しました。次に接続先ノードをクリック");
      } else if (this.connectSource !== clicked) {
        this.edges.add(createEdge(this.connectSource, clicked));
        this.connectSource = null;
        this.setConnectMode(false);
        this.updateStatus("エッジを追加しました");
      }
    });
  }

  addChildNode() {
    const selected = this.network.getSelectedNodes();
    const parentId = selected.length === 1 ? String(selected[0]) : null;
    const label = prompt("新しいノードのラベル:", "アイデア");
    if (!label) return;

    const node = createNode(label);
    this.nodes.add(node);
    if (parentId) {
      this.edges.add(createEdge(parentId, node.id));
    }
    this.network.focus(node.id, { animation: true, scale: 1.0 });
  }

  deleteSelected() {
    const selNodes = this.network.getSelectedNodes().map(String);
    const selEdges = this.network.getSelectedEdges().map(String);
    if (selNodes.length === 0 && selEdges.length === 0) return;
    if (!confirm(`選択中の ${selNodes.length} ノード / ${selEdges.length} エッジを削除しますか？`)) return;
    this.edges.remove(selEdges);
    this.nodes.remove(selNodes);
  }

  setConnectMode(on: boolean) {
    this.connectMode = on;
    if (!on) {
      this.connectSource = null;
    }
    this.updateStatus(on ? "接続元ノードをクリックしてください" : "");
    document.getElementById("btn-connect")?.classList.toggle("active", on);
  }

  toggleConnectMode() {
    this.setConnectMode(!this.connectMode);
  }

  getNodesData(): GraphNode[] {
    return this.nodes.get() as GraphNode[];
  }

  getEdgesData(): GraphEdge[] {
    return this.edges.get() as GraphEdge[];
  }

  getNodePositions() {
    return this.network.getPositions();
  }

  private editNodeLabel(nodeId: string | number) {
    const id = String(nodeId);
    const node = this.nodes.get(id) as GraphNode | null;
    if (!node) return;
    const newLabel = prompt("ラベルを編集:", node.label);
    if (newLabel === null || newLabel === node.label) return;
    this.nodes.update({ id, label: newLabel });
  }

  private updateStatus(msg: string) {
    const el = document.getElementById("status-bar");
    if (el) el.textContent = msg;
  }
}
