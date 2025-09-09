"use client"

import { Handle, Position } from "@xyflow/react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Brain, Globe, Zap } from "lucide-react"

interface LLMEngineNodeProps {
  data: {
    label: string
    config: {
      model?: string
      temperature?: number
      maxTokens?: number
      useWebSearch?: boolean
      customPrompt?: string
    }
  }
  selected?: boolean
}

export function LLMEngineNode({ data, selected }: LLMEngineNodeProps) {
  return (
    <Card className={`min-w-[240px] ${selected ? "ring-2 ring-purple-500" : ""} shadow-lg`}>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-md bg-purple-500 text-white">
            <Brain className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">LLM Engine</h3>
            <p className="text-xs text-muted-foreground">AI Component</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 bg-muted rounded">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-purple-500" />
              <span className="text-xs font-medium">{data.config.model || "GPT-3.5 Turbo"}</span>
            </div>
            <div className="text-xs text-muted-foreground">T: {data.config.temperature || 0.7}</div>
          </div>

          {data.config.useWebSearch && (
            <div className="flex items-center gap-2 p-1 bg-blue-50 dark:bg-blue-950 rounded">
              <Globe className="w-3 h-3 text-blue-500" />
              <span className="text-xs text-blue-600 dark:text-blue-400">Web Search Enabled</span>
            </div>
          )}

          {data.config.customPrompt && (
            <div className="p-2 bg-amber-50 dark:bg-amber-950 rounded border-l-2 border-amber-400">
              <p className="text-xs text-amber-700 dark:text-amber-300">Custom Prompt Active</p>
            </div>
          )}

          <div className="text-xs text-muted-foreground">
            Processes queries with AI and generates intelligent responses
          </div>
        </div>
      </CardContent>

      {/* Input handles */}
      <Handle
        type="target"
        position={Position.Left}
        id="query"
        style={{ top: "30%" }}
        className="w-3 h-3 bg-purple-500 border-2 border-white"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="context"
        style={{ top: "70%" }}
        className="w-3 h-3 bg-purple-300 border-2 border-white"
      />

      {/* Output handle */}
      <Handle type="source" position={Position.Right} className="w-3 h-3 bg-purple-500 border-2 border-white" />
    </Card>
  )
}
