"use client"

import type React from "react"

import { useCallback, useRef } from "react"
import {
  ReactFlow,
  type Node,
  type Edge,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  type Connection,
  ReactFlowProvider,
  type ReactFlowInstance,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"

import { UserQueryNode } from "./nodes/user-query-node"
import { KnowledgeBaseNode } from "./nodes/knowledge-base-node"
import { LLMEngineNode } from "./nodes/llm-engine-node"
import { OutputNode } from "./nodes/output-node"

const nodeTypes = {
  userQuery: UserQueryNode,
  knowledgeBase: KnowledgeBaseNode,
  llmEngine: LLMEngineNode,
  output: OutputNode,
}

interface WorkflowCanvasProps {
  workflow: { nodes: Node[]; edges: Edge[] }
  setWorkflow: (workflow: { nodes: Node[]; edges: Edge[] }) => void
  selectedNode: Node | null
  setSelectedNode: (node: Node | null) => void
}

export function WorkflowCanvas({ workflow, setWorkflow, selectedNode, setSelectedNode }: WorkflowCanvasProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(workflow.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(workflow.edges)
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const reactFlowInstance = useRef<ReactFlowInstance | null>(null)

  const onConnect = useCallback(
    (params: Connection) => {
      const sourceNode = nodes.find((node) => node.id === params.source)
      const targetNode = nodes.find((node) => node.id === params.target)

      // Validate connection logic
      if (sourceNode && targetNode) {
        const validConnections = {
          userQuery: ["knowledgeBase", "llmEngine"],
          knowledgeBase: ["llmEngine"],
          llmEngine: ["output"],
          output: [],
        }

        if (validConnections[sourceNode.type as keyof typeof validConnections]?.includes(targetNode.type)) {
          const newEdge = addEdge(
            {
              ...params,
              animated: true,
              style: { stroke: "#6366f1", strokeWidth: 2 },
            },
            edges,
          )
          setEdges(newEdge)
          setWorkflow({ nodes, edges: newEdge })
        }
      }
    },
    [edges, nodes, setEdges, setWorkflow],
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()

      const type = event.dataTransfer.getData("application/reactflow")
      if (typeof type === "undefined" || !type) {
        return
      }

      const position = reactFlowInstance.current?.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })

      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type,
        position: position || { x: 0, y: 0 },
        data: {
          label: `${type} node`,
          config: getDefaultConfig(type),
        },
      }

      const newNodes = [...nodes, newNode]
      setNodes(newNodes)
      setWorkflow({ nodes: newNodes, edges })
    },
    [nodes, edges, setNodes, setWorkflow],
  )

  const onNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      setSelectedNode(node)
    },
    [setSelectedNode],
  )

  return (
    <div className="w-full h-full" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={(instance) => (reactFlowInstance.current = instance)}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        className="bg-background"
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: "#6366f1", strokeWidth: 2 },
        }}
      >
        <Controls className="bg-card border border-border" />
        <Background color="#e2e8f0" gap={20} size={1} className="dark:opacity-20" />
      </ReactFlow>
    </div>
  )
}

function getDefaultConfig(type: string) {
  switch (type) {
    case "userQuery":
      return { placeholder: "Enter your question..." }
    case "knowledgeBase":
      return {
        allowedFileTypes: [".pdf", ".txt", ".docx"],
        maxFileSize: "10MB",
        embeddingModel: "openai",
      }
    case "llmEngine":
      return {
        model: "gpt-3.5-turbo",
        temperature: 0.7,
        maxTokens: 1000,
        useWebSearch: false,
        customPrompt: "",
      }
    case "output":
      return { displayFormat: "chat" }
    default:
      return {}
  }
}

export function WorkflowCanvasWrapper(props: WorkflowCanvasProps) {
  return (
    <ReactFlowProvider>
      <WorkflowCanvas {...props} />
    </ReactFlowProvider>
  )
}
