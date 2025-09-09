"use client"

import { Handle, Position } from "@xyflow/react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { MessageSquare } from "lucide-react"

interface UserQueryNodeProps {
  data: {
    label: string
    config: {
      placeholder?: string
    }
  }
  selected?: boolean
}

export function UserQueryNode({ data, selected }: UserQueryNodeProps) {
  return (
    <Card className={`min-w-[200px] ${selected ? "ring-2 ring-blue-500" : ""} shadow-lg`}>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-md bg-blue-500 text-white">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">User Query</h3>
            <p className="text-xs text-muted-foreground">Input Component</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <div className="p-2 bg-muted rounded border-2 border-dashed border-border">
            <p className="text-xs text-muted-foreground">{data.config.placeholder || "Enter your question..."}</p>
          </div>
          <div className="text-xs text-muted-foreground">Accepts user queries and forwards to next component</div>
        </div>
      </CardContent>

      {/* Output handle */}
      <Handle type="source" position={Position.Right} className="w-3 h-3 bg-blue-500 border-2 border-white" />
    </Card>
  )
}
