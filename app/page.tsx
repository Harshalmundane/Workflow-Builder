"use client"

import { useState } from "react"
import { WorkflowCanvasWrapper } from "@/components/workflow/workflow-canvas"
import { ComponentLibrary } from "@/components/workflow/component-library"
import { ConfigurationPanel } from "@/components/workflow/configuration-panel"
import { ExecutionControls } from "@/components/workflow/execution-controls"
import { ChatModal } from "@/components/workflow/chat-modal"

export default function WorkflowBuilder() {
  const [selectedNode, setSelectedNode] = useState(null)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [workflow, setWorkflow] = useState({ nodes: [], edges: [] })

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Workflow Builder</h1>
            <p className="text-sm text-muted-foreground">Create intelligent workflows with drag & drop</p>
          </div>
          <ExecutionControls workflow={workflow} onChatOpen={() => setIsChatOpen(true)} />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Component Library Sidebar */}
        <div className="w-80 border-r border-border bg-card">
          <ComponentLibrary />
        </div>

        {/* Workflow Canvas */}
        <div className="flex-1 relative">
          <WorkflowCanvasWrapper
            workflow={workflow}
            setWorkflow={setWorkflow}
            selectedNode={selectedNode}
            setSelectedNode={setSelectedNode}
          />
        </div>

        {/* Configuration Panel */}
        <div className="w-80 border-l border-border bg-card">
          <ConfigurationPanel selectedNode={selectedNode} workflow={workflow} setWorkflow={setWorkflow} />
        </div>
      </div>

      {/* Chat Modal */}
      <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} workflow={workflow} />
    </div>
  )
}
