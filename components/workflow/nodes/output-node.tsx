"use client"

import { Handle, Position } from "@xyflow/react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Monitor, MessageCircle, FileText, Code } from "lucide-react"

interface OutputNodeProps {
  data: {
    label: string
    config: {
      displayFormat?: string
    }
  }
  selected?: boolean
}

export function OutputNode({ data, selected }: OutputNodeProps) {
  const getFormatIcon = () => {
    switch (data.config.displayFormat) {
      case "chat":
        return MessageCircle
      case "text":
        return FileText
      case "markdown":
        return Code
      default:
        return MessageCircle
    }
  }

  const FormatIcon = getFormatIcon()

  return (
    <Card className={`min-w-[200px] ${selected ? "ring-2 ring-orange-500" : ""} shadow-lg`}>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-md bg-orange-500 text-white">
            <Monitor className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Output</h3>
            <p className="text-xs text-muted-foreground">Display Component</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <div className="flex items-center gap-2 p-2 bg-muted rounded">
            <FormatIcon className="w-4 h-4 text-orange-500" />
            <div className="flex-1">
              <p className="text-xs font-medium">
                {data.config.displayFormat === "chat" && "Chat Interface"}
                {data.config.displayFormat === "text" && "Plain Text"}
                {data.config.displayFormat === "markdown" && "Markdown"}
                {!data.config.displayFormat && "Chat Interface"}
              </p>
              <p className="text-xs text-muted-foreground">Interactive display</p>
            </div>
          </div>

          <div className="p-2 bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 rounded border">
            <div className="flex items-center gap-1 mb-1">
              <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
              <span className="text-xs font-medium text-orange-700 dark:text-orange-300">Live Output</span>
            </div>
            <p className="text-xs text-orange-600 dark:text-orange-400">
              Displays final responses and supports follow-up questions
            </p>
          </div>
        </div>
      </CardContent>

      {/* Input handle */}
      <Handle type="target" position={Position.Left} className="w-3 h-3 bg-orange-500 border-2 border-white" />
    </Card>
  )
}
