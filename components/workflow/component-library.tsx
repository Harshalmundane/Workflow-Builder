"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { MessageSquare, Database, Brain, Monitor, Search, Info, Zap } from "lucide-react"

const components = [
  {
    id: "userQuery",
    name: "User Query",
    description: "Accepts user input and queries",
    detailedDescription:
      "Entry point for workflows. Captures user questions and forwards them to processing components.",
    icon: MessageSquare,
    color: "bg-blue-500",
    category: "Input",
    features: ["Text Input", "Query Validation", "User Interface"],
    connections: { inputs: 0, outputs: 1 },
  },
  {
    id: "knowledgeBase",
    name: "Knowledge Base",
    description: "Upload and process documents",
    detailedDescription:
      "Processes documents, extracts text, generates embeddings, and retrieves relevant context for queries.",
    icon: Database,
    color: "bg-green-500",
    category: "Data",
    features: ["Document Upload", "Text Extraction", "Vector Embeddings", "Context Retrieval"],
    connections: { inputs: 1, outputs: 1 },
  },
  {
    id: "llmEngine",
    name: "LLM Engine",
    description: "AI language model processing",
    detailedDescription:
      "Processes queries using AI models like GPT or Gemini. Supports web search and custom prompts.",
    icon: Brain,
    color: "bg-purple-500",
    category: "AI",
    features: ["Multiple LLM Models", "Web Search", "Custom Prompts", "Temperature Control"],
    connections: { inputs: 2, outputs: 1 },
  },
  {
    id: "output",
    name: "Output",
    description: "Display results and responses",
    detailedDescription:
      "Displays final responses in various formats. Supports chat interface and follow-up questions.",
    icon: Monitor,
    color: "bg-orange-500",
    category: "Output",
    features: ["Chat Interface", "Multiple Formats", "Follow-up Support", "Response History"],
    connections: { inputs: 1, outputs: 0 },
  },
]

const categories = ["All", "Input", "Data", "AI", "Output"]

export function ComponentLibrary() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [draggedComponent, setDraggedComponent] = useState<string | null>(null)

  const filteredComponents = components.filter((component) => {
    const matchesSearch =
      component.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      component.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "All" || component.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData("application/reactflow", nodeType)
    event.dataTransfer.effectAllowed = "move"
    setDraggedComponent(nodeType)
  }

  const onDragEnd = () => {
    setDraggedComponent(null)
  }

  return (
    <TooltipProvider>
      <div className="p-4 h-full overflow-y-auto">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-foreground">Components</h2>
          <p className="text-sm text-muted-foreground">Drag components to the canvas</p>
        </div>

        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search components..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="text-xs"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        <Separator className="mb-4" />

        {/* Components */}
        <div className="space-y-3">
          {filteredComponents.map((component) => {
            const Icon = component.icon
            const isDragging = draggedComponent === component.id

            return (
              <Tooltip key={component.id}>
                <TooltipTrigger asChild>
                  <Card
                    className={`cursor-grab active:cursor-grabbing hover:shadow-md transition-all duration-200 ${
                      isDragging ? "opacity-50 scale-95" : "hover:scale-[1.02]"
                    }`}
                    draggable
                    onDragStart={(event) => onDragStart(event, component.id)}
                    onDragEnd={onDragEnd}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-md ${component.color} text-white`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-sm">{component.name}</CardTitle>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-xs">
                              {component.category}
                            </Badge>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <span>
                                {component.connections.inputs}→{component.connections.outputs}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <CardDescription className="text-xs mb-2">{component.description}</CardDescription>

                      {/* Features */}
                      <div className="flex flex-wrap gap-1">
                        {component.features.slice(0, 2).map((feature) => (
                          <Badge key={feature} variant="outline" className="text-xs px-1 py-0">
                            {feature}
                          </Badge>
                        ))}
                        {component.features.length > 2 && (
                          <Badge variant="outline" className="text-xs px-1 py-0">
                            +{component.features.length - 2}
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <div className="space-y-2">
                    <div className="font-semibold">{component.name}</div>
                    <div className="text-sm">{component.detailedDescription}</div>
                    <div className="space-y-1">
                      <div className="text-xs font-medium">Features:</div>
                      <ul className="text-xs space-y-0.5">
                        {component.features.map((feature) => (
                          <li key={feature}>• {feature}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Inputs: {component.connections.inputs} | Outputs: {component.connections.outputs}
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            )
          })}
        </div>

        {filteredComponents.length === 0 && (
          <div className="text-center py-8">
            <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-sm font-medium text-foreground mb-2">No components found</h3>
            <p className="text-xs text-muted-foreground">Try adjusting your search or category filter</p>
          </div>
        )}

        <Separator className="my-6" />

        {/* Usage Guide */}
        <div className="p-3 bg-muted rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-blue-500" />
            <h3 className="text-sm font-medium text-foreground">Quick Guide</h3>
          </div>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Drag components to canvas</li>
            <li>• Connect components with arrows</li>
            <li>• Configure each component</li>
            <li>• Build and test your workflow</li>
          </ul>
        </div>

        {/* Workflow Tips */}
        <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 rounded-lg border">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-purple-500" />
            <h3 className="text-sm font-medium text-foreground">Pro Tips</h3>
          </div>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Start with User Query component</li>
            <li>• End with Output component</li>
            <li>• Use Knowledge Base for document processing</li>
            <li>• Enable web search in LLM Engine for current info</li>
          </ul>
        </div>

        {/* Component Stats */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="p-2 bg-card rounded border text-center">
            <div className="text-lg font-bold text-foreground">{components.length}</div>
            <div className="text-xs text-muted-foreground">Components</div>
          </div>
          <div className="p-2 bg-card rounded border text-center">
            <div className="text-lg font-bold text-foreground">{categories.length - 1}</div>
            <div className="text-xs text-muted-foreground">Categories</div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
