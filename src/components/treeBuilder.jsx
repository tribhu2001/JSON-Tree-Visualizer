let idCounter = 1
export function resetId() {
  idCounter = 1
}

function nextId() {
  return `n_${idCounter++}`
}

export function valueType(v) {
  if (v === null){
    return "primitive";
  }
  if (Array.isArray(v)){
    return "array";
  }
  if (typeof v === "object"){
    return "object";
  }
  return "primitive";
}

export function buildNodesEdges(value, keyName = "$", depth = 0, parentId = null, path = "$", positions = {}) {
  const nodes = []
  const edges = []

  const id = nextId()
  const type = valueType(value)

  const spacingX = 220
  const spacingY = 110
  const x = (positions[depth] || 0) * spacingX
  const y = depth * spacingY
  positions[depth] = (positions[depth] || 0) + 1

  const label =
    type === "object" ? `${keyName} {}` :
    type === "array" ? `${keyName} []` :
    `${keyName}: ${String(value)}`

  nodes.push({
    id,
    position: { x, y },
    data: { label, type, path, value },
    style: {
      minWidth: 140,
      padding: 8,
      borderRadius: 8,
      border: "1px solid #222",
      background: type === "object" ? "#6d28d9" : type === "array" ? "#059669" : "#b45309",
      color: "white",
      boxShadow: "none",
    },
  })

  if (parentId) {
    edges.push({
      id: `e_${parentId}_${id}`,
      source: parentId,
      target: id,
      animated: false,
      style: { stroke: "#222" },
    })
  }

  if (type === "object") {
    for (const [k, v] of Object.entries(value)) {
      const childPath = `${path}.${k}`
      const { nodes: cn, edges: ce } = buildNodesEdges(v, k, depth + 1, id, childPath, positions)
      nodes.push(...cn)
      edges.push(...ce)
    }
  } else if (type === "array") {
    value.forEach((v, idx) => {
      const childPath = `${path}[${idx}]`
      const { nodes: cn, edges: ce } = buildNodesEdges(v, `[${idx}]`, depth + 1, id, childPath, positions)
      nodes.push(...cn)
      edges.push(...ce)
    })
  }

  return { nodes, edges }
}
