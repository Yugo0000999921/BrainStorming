import "./style.css";
import { GraphEditor } from "./editor";
import { exportHtml, exportPng } from "./exporter";

const container = document.getElementById("graph-container")!;
const editor = new GraphEditor(container);

document.getElementById("btn-add")!.addEventListener("click", () => editor.addChildNode());
document.getElementById("btn-connect")!.addEventListener("click", () => editor.toggleConnectMode());
document.getElementById("btn-delete")!.addEventListener("click", () => editor.deleteSelected());

document.getElementById("btn-export-html")!.addEventListener("click", async () => {
  const btn = document.getElementById("btn-export-html") as HTMLButtonElement;
  btn.disabled = true;
  btn.textContent = "出力中...";
  try {
    await exportHtml(editor.getNodesData(), editor.getEdgesData(), editor.getNodePositions());
  } finally {
    btn.disabled = false;
    btn.textContent = "HTML保存";
  }
});

document.getElementById("btn-export-png")!.addEventListener("click", async () => {
  const btn = document.getElementById("btn-export-png") as HTMLButtonElement;
  btn.disabled = true;
  btn.textContent = "出力中...";
  try {
    await exportPng(editor.getNodesData(), editor.getEdgesData(), editor.getNodePositions());
  } finally {
    btn.disabled = false;
    btn.textContent = "PNG保存";
  }
});

document.addEventListener("keydown", (e) => {
  const tag = (e.target as HTMLElement).tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (e.key === "Delete" || e.key === "Backspace") {
    editor.deleteSelected();
  }
  if (e.key === "n" && !e.ctrlKey && !e.metaKey) {
    editor.addChildNode();
  }
});
