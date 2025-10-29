import React, { useCallback, useEffect, useRef, useState } from "react"
import ReactFlow, { Background, Controls, MiniMap } from "reactflow"
import "reactflow/dist/style.css"
import html2canvas from 'html2canvas'

import { resetId, buildNodesEdges } from "./treeBuilder"
import { normalizePath } from "./pathUtils"

export default function JSONTree({ data, searchQuery, searchTrigger, theme = 'light' }) {
    const [nodes, setNodes] = useState([])
    const [edges, setEdges] = useState([])
    const rfRef = useRef(null)
    const flowWrapperRef = useRef(null)
    const [status, setStatus] = useState("Ready")

    useEffect(() => {
        resetId()
        if (!data) {
            setNodes([])
            setEdges([])
            setStatus("Paste JSON and click Visualize")
            return
        }
        const positions = {}
        const { nodes: builtNodes, edges: builtEdges } = buildNodesEdges(data, "$", 0, null, "$", positions)
        setNodes(builtNodes)
        setEdges(builtEdges)
        setStatus("Ready")
    }, [data])

    useEffect(() => {
        if (!searchQuery || !nodes.length) {
            if (!searchQuery) setStatus("Ready")
            return
        }

        const normalized = normalizePath(searchQuery)
        const match = nodes.find((n) => normalizePath(n.data.path) === normalized)

        if (!match) {
            setNodes((ns) => ns.map((n) => ({ ...n, style: { ...n.style, boxShadow: "none", border: "1px solid #222" } })))
            setStatus("No match found")
            return
        }

        setNodes((ns) =>
            ns.map((n) => {
                if (n.id === match.id) {
                    return {
                        ...n,
                        style: {
                            ...n.style,
                            boxShadow: "0 0 0 6px rgba(245,158,11,0.25)",
                            border: "2px solid #f59e0b",
                        },
                    }
                }
                return { ...n, style: { ...n.style, boxShadow: "none", border: "1px solid #222" } }
            })
        )

        if (rfRef.current) {
            try {
                const inst = rfRef.current
                const { x, y } = match.position
                inst.setCenter(x + 70, y + 30, { duration: 400 })
            } catch (e) {
                console.warn(e)
            }
        }

        setStatus("Match found")
    }, [searchTrigger])

    // copy node path code
    const handleNodeClick = useCallback((event, node) => {
        if (!node || !node.data || !node.data.path) return
        const text = node.data.path
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                setStatus(`Copied path: ${text}`)
                setTimeout(() => setStatus('Ready'), 2000)
            }).catch(() => {
                setStatus('Copy failed')
            })
        } else {
            try {
                const ta = document.createElement('textarea')
                ta.value = text
                document.body.appendChild(ta)
                ta.select()
                document.body.removeChild(ta)
                setStatus(`Copied path: ${text}`)
                setTimeout(() => setStatus('Ready'), 2000)
            } catch {
                setStatus('Copy failed')
            }
        }
    }, [])

    // Image Code
    const handleDownloadPNG = useCallback(async () => {
        const el = flowWrapperRef.current
        if (!el) {
            setStatus('Nothing to export')
            return
        }
        try {
            setStatus('Preparing image...')
            const canvas = await html2canvas(el, { backgroundColor: theme === 'dark' ? '#0b1220' : '#ffffff', scale: 2 })
            const url = canvas.toDataURL('image/png')
            const a = document.createElement('a')
            a.href = url
            a.download = 'json-tree.png'
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            setStatus('Image downloaded')
            setTimeout(() => setStatus('Ready'), 2000)
        } catch {
            setStatus('Export failed')
        }
    }, [theme])
    const onInit = useCallback((instance) => {
        rfRef.current = instance
    }, [])

    const handleFitView = useCallback(() => rfRef.current?.fitView({ padding: 0.15 }), [])
    const handleZoomIn = useCallback(() => {
        const inst = rfRef.current
        if (!inst) {
            return
        }
        const cur = inst.getZoom ? inst.getZoom() : 1
        inst?.zoomIn(Math.min(2.5, cur + 0.25))
    }, [])
    const handleZoomOut = useCallback(() => {
        const inst = rfRef.current
        if (!inst) {
            return
        }
        const cur = inst.getZoom ? inst.getZoom() : 1
        inst?.zoomOut(Math.max(0.25, cur - 0.25))
    }, [])
    function NodeWithTooltip({ data }) {
        return (
            <div
                title={`Path: ${data.path}\nValue: ${typeof data.value === "object" ? JSON.stringify(data.value) : data.value}`}
                style={{ width: "100%", height: "100%" }}
            >
                {data.label}
            </div>
        )
    }

    const nodeTypes = {
        default: NodeWithTooltip
    }

    return (
        <div style={{ width: "100%", height: "100%", position: "relative" }}>
            <div style={{ position: "absolute", zIndex: 10, right: 12, top: 12, display: "flex", gap: 8 }}>
                <button onClick={handleZoomIn}>Zoom In</button>
                <button onClick={handleZoomOut}>Zoom Out</button>
                <button onClick={handleFitView}>Fit View</button>
                <button onClick={handleDownloadPNG}>Download PNG</button>
            </div>

            <div style={{ padding: 10, borderBottom: "1px solid #eee" }}>
                <strong>Status:</strong> {status}
            </div>

            <div ref={flowWrapperRef} style={{ width: '100%', height: 'calc(100% - 44px)' }}>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onInit={onInit}
                    onNodeClick={handleNodeClick}
                    fitView
                    style={{ width: "100%", height: "100%" }}
                    nodesDraggable
                    nodesConnectable={false}
                    nodeTypes={nodeTypes}
                    zoomOnScroll
                    panOnDrag
                >
                    <MiniMap nodeColor={(n) => (n.data.type === "object" ? "#6d28d9" : n.data.type === "array" ? "#059669" : "#b45309")} />
                    <Controls />
                    <Background color="#aaa" gap={16} />
                </ReactFlow>
            </div>
        </div>
    )
}