"use client"

import { Handle, Position } from "@xyflow/react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Database, FileText } from "lucide-react"

interface KnowledgeBaseNodeProps {
  data: {
    label: string
    config: {
      allowedFileTypes?: string[]
      maxFileSize?: string
      embeddingModel?: string
    }
  }
  selected?: boolean
}

export function KnowledgeBaseNode({ data, selected }: KnowledgeBaseNodeProps) {
  return (
    <Card className={`min-w-[220px] ${selected ? "ring-2 ring-green-500" : ""} shadow-lg`}>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-md bg-green-500 text-white">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Knowledge Base</h3>
            <p className="text-xs text-muted-foreground">Data Component</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <div className="flex items-center gap-2 p-2 bg-muted rounded">
            <FileText className="w-4 h-4 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-xs font-medium">Document Upload</p>
              <p className="text-xs text-muted-foreground">
                {data.config.allowedFileTypes?.join(", ") || ".pdf, .txt, .docx"}
              </p>
            </div>
          </div>
          <div className="text-xs text-muted-foreground">
            Processes documents and retrieves relevant context using {data.config.embeddingModel || "OpenAI"} embeddings
          </div>
        </div>
      </CardContent>

      {/* Input handle */}
      <Handle type="target" position={Position.Left} className="w-3 h-3 bg-green-500 border-2 border-white" />

      {/* Output handle */}
      <Handle type="source" position={Position.Right} className="w-3 h-3 bg-green-500 border-2 border-white" />
    </Card>
  )
}
