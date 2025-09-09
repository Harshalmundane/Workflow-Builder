"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, MessageCircle, CheckCircle, AlertCircle } from "lucide-react"
import type { Node, Edge } from "reactflow"

interface ExecutionControlsProps {
  workflow: { nodes: Node[]; edges: Edge[] }
  onChatOpen: () => void
}

export function ExecutionControls({ workflow, onChatOpen }: ExecutionControlsProps) {
  const [isValidating, setIsValidating] = useState(false)
  const [validationStatus, setValidationStatus] = useState<"valid" | "invalid" | null>(null)

  const validateWorkflow = async () => {
    setIsValidating(true)

    // Basic validation logic
    const hasUserQuery = workflow.nodes.some((node) => node.type === "userQuery")
    const hasOutput = workflow.nodes.some((node) => node.type === "output")
    const hasConnections = workflow.edges.length > 0

    // Simulate validation delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const isValid = hasUserQuery && hasOutput && hasConnections
    setValidationStatus(isValid ? "valid" : "invalid")
    setIsValidating(false)

    return isValid
  }

  const handleBuildStack = async () => {
    const isValid = await validateWorkflow()
    if (isValid) {
      // Here you would typically send the workflow to the backend
      console.log("Building workflow stack...", workflow)
    }
  }

  const handleChatWithStack = () => {
    if (validationStatus === "valid") {
      onChatOpen()
    } else {
      // Validate first
      validateWorkflow().then((isValid) => {
        if (isValid) {
          onChatOpen()
        }
      })
    }
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        <Badge variant="outline">Nodes: {workflow.nodes.length}</Badge>
        <Badge variant="outline">Connections: {workflow.edges.length}</Badge>
      </div>

      {validationStatus && (
        <div className="flex items-center gap-1">
          {validationStatus === "valid" ? (
            <CheckCircle className="w-4 h-4 text-green-500" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-500" />
          )}
          <span className="text-sm text-muted-foreground">{validationStatus === "valid" ? "Valid" : "Invalid"}</span>
        </div>
      )}

      <Button onClick={handleBuildStack} disabled={isValidating} variant="outline">
        <Play className="w-4 h-4 mr-2" />
        {isValidating ? "Validating..." : "Build Stack"}
      </Button>

      <Button onClick={handleChatWithStack} disabled={validationStatus === "invalid"}>
        <MessageCircle className="w-4 h-4 mr-2" />
        Chat with Stack
      </Button>
    </div>
  )
}
