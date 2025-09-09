"use client"

import { useState, useEffect } from "react"
import type { Node } from "reactflow"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Settings, Upload, FileText, AlertCircle, CheckCircle, Download, Copy, RotateCcw } from "lucide-react"

interface ConfigurationPanelProps {
  selectedNode: Node | null
  workflow: { nodes: Node[]; edges: any[] }
  setWorkflow: (workflow: { nodes: Node[]; edges: any[] }) => void
}

export function ConfigurationPanel({ selectedNode, workflow, setWorkflow }: ConfigurationPanelProps) {
  const [config, setConfig] = useState<any>({})
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    if (selectedNode) {
      setConfig(selectedNode.data.config || {})
      setValidationErrors({})
    }
  }, [selectedNode])

  const validateConfig = (key: string, value: any) => {
    const errors = { ...validationErrors }

    switch (selectedNode?.type) {
      case "knowledgeBase":
        if (key === "maxFileSize") {
          const sizeRegex = /^\d+(\.\d+)?(MB|GB|KB)$/i
          if (!sizeRegex.test(value)) {
            errors[key] = "Invalid format. Use format like '10MB', '1GB', '500KB'"
          } else {
            delete errors[key]
          }
        }
        break
      case "llmEngine":
        if (key === "temperature") {
          if (value < 0 || value > 2) {
            errors[key] = "Temperature must be between 0 and 2"
          } else {
            delete errors[key]
          }
        }
        if (key === "maxTokens") {
          if (value < 1 || value > 4000) {
            errors[key] = "Max tokens must be between 1 and 4000"
          } else {
            delete errors[key]
          }
        }
        break
    }

    setValidationErrors(errors)
  }

  const updateConfig = (key: string, value: any) => {
    const newConfig = { ...config, [key]: value }
    setConfig(newConfig)
    validateConfig(key, value)

    if (selectedNode) {
      const updatedNodes = workflow.nodes.map((node) =>
        node.id === selectedNode.id ? { ...node, data: { ...node.data, config: newConfig } } : node,
      )
      setWorkflow({ ...workflow, nodes: updatedNodes })
    }
  }

  const resetToDefaults = () => {
    if (selectedNode) {
      const defaultConfig = getDefaultConfig(selectedNode.type)
      setConfig(defaultConfig)
      setValidationErrors({})
      updateConfig("reset", defaultConfig)
    }
  }

  const exportConfig = () => {
    const configData = JSON.stringify(config, null, 2)
    const blob = new Blob([configData], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${selectedNode?.type}-config.json`
    a.click()
  }

  const copyConfig = () => {
    navigator.clipboard.writeText(JSON.stringify(config, null, 2))
  }

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return

    setIsUploading(true)
    setUploadProgress(0)

    // Simulate file upload progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsUploading(false)
          return 100
        }
        return prev + 10
      })
    }, 200)

    // Here you would typically upload to your backend
    console.log(
      "Uploading files:",
      Array.from(files).map((f) => f.name),
    )
  }

  const renderConfiguration = () => {
    if (!selectedNode) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <Settings className="w-12 h-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground">No Component Selected</h3>
          <p className="text-sm text-muted-foreground">Select a component from the canvas to configure its settings</p>
        </div>
      )
    }

    switch (selectedNode.type) {
      case "userQuery":
        return (
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div>
                <Label htmlFor="placeholder">Input Placeholder</Label>
                <Input
                  id="placeholder"
                  value={config.placeholder || ""}
                  onChange={(e) => updateConfig("placeholder", e.target.value)}
                  placeholder="Enter placeholder text..."
                />
                <p className="text-xs text-muted-foreground mt-1">Text shown when input is empty</p>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="required"
                  checked={config.required || false}
                  onCheckedChange={(checked) => updateConfig("required", checked)}
                />
                <Label htmlFor="required">Required Input</Label>
              </div>
            </TabsContent>

            <TabsContent value="advanced" className="space-y-4">
              <div>
                <Label htmlFor="maxLength">Max Input Length</Label>
                <Input
                  id="maxLength"
                  type="number"
                  value={config.maxLength || 1000}
                  onChange={(e) => updateConfig("maxLength", Number.parseInt(e.target.value))}
                />
              </div>

              <div>
                <Label htmlFor="inputType">Input Type</Label>
                <Select value={config.inputType || "text"} onValueChange={(value) => updateConfig("inputType", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="textarea">Multi-line Text</SelectItem>
                    <SelectItem value="voice">Voice Input</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>
          </Tabs>
        )

      case "knowledgeBase":
        return (
          <Tabs defaultValue="upload" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="upload">Upload</TabsTrigger>
              <TabsTrigger value="processing">Processing</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-4">
              <div>
                <Label htmlFor="fileUpload">Document Upload</Label>
                <div className="mt-2 border-2 border-dashed border-border rounded-lg p-4 text-center">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground mb-2">Drag files here or click to browse</p>
                  <input
                    type="file"
                    multiple
                    accept={config.allowedFileTypes?.join(",") || ".pdf,.txt,.docx"}
                    onChange={(e) => handleFileUpload(e.target.files)}
                    className="hidden"
                    id="fileUpload"
                  />
                  <Button variant="outline" size="sm" onClick={() => document.getElementById("fileUpload")?.click()}>
                    <FileText className="w-4 h-4 mr-2" />
                    Choose Files
                  </Button>
                </div>

                {isUploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} />
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="fileTypes">Allowed File Types</Label>
                <Input
                  id="fileTypes"
                  value={config.allowedFileTypes?.join(", ") || ""}
                  onChange={(e) => updateConfig("allowedFileTypes", e.target.value.split(", "))}
                  placeholder=".pdf, .txt, .docx"
                />
              </div>

              <div>
                <Label htmlFor="maxSize">Max File Size</Label>
                <Input
                  id="maxSize"
                  value={config.maxFileSize || ""}
                  onChange={(e) => updateConfig("maxFileSize", e.target.value)}
                  placeholder="10MB"
                  className={validationErrors.maxFileSize ? "border-red-500" : ""}
                />
                {validationErrors.maxFileSize && (
                  <Alert className="mt-2">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-sm">{validationErrors.maxFileSize}</AlertDescription>
                  </Alert>
                )}
              </div>
            </TabsContent>

            <TabsContent value="processing" className="space-y-4">
              <div>
                <Label htmlFor="embeddingModel">Embedding Model</Label>
                <Select value={config.embeddingModel} onValueChange={(value) => updateConfig("embeddingModel", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="openai">OpenAI Embeddings</SelectItem>
                    <SelectItem value="gemini">Gemini Embeddings</SelectItem>
                    <SelectItem value="huggingface">HuggingFace Embeddings</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="chunkSize">Chunk Size</Label>
                <Input
                  id="chunkSize"
                  type="number"
                  value={config.chunkSize || 1000}
                  onChange={(e) => updateConfig("chunkSize", Number.parseInt(e.target.value))}
                />
                <p className="text-xs text-muted-foreground mt-1">Number of characters per text chunk</p>
              </div>

              <div>
                <Label htmlFor="overlap">Chunk Overlap</Label>
                <Input
                  id="overlap"
                  type="number"
                  value={config.chunkOverlap || 200}
                  onChange={(e) => updateConfig("chunkOverlap", Number.parseInt(e.target.value))}
                />
              </div>
            </TabsContent>

            <TabsContent value="advanced" className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="autoProcess"
                  checked={config.autoProcess || true}
                  onCheckedChange={(checked) => updateConfig("autoProcess", checked)}
                />
                <Label htmlFor="autoProcess">Auto-process uploads</Label>
              </div>

              <div>
                <Label htmlFor="similarity">Similarity Threshold</Label>
                <Input
                  id="similarity"
                  type="number"
                  min="0"
                  max="1"
                  step="0.1"
                  value={config.similarityThreshold || 0.7}
                  onChange={(e) => updateConfig("similarityThreshold", Number.parseFloat(e.target.value))}
                />
              </div>
            </TabsContent>
          </Tabs>
        )

      case "llmEngine":
        return (
          <Tabs defaultValue="model" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="model">Model</TabsTrigger>
              <TabsTrigger value="prompt">Prompt</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
            </TabsList>

            <TabsContent value="model" className="space-y-4">
              <div>
                <Label htmlFor="model">LLM Model</Label>
                <Select value={config.model} onValueChange={(value) => updateConfig("model", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                    <SelectItem value="gpt-4">GPT-4</SelectItem>
                    <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                    <SelectItem value="gemini-pro">Gemini Pro</SelectItem>
                    <SelectItem value="gemini-ultra">Gemini Ultra</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="temperature">Temperature: {config.temperature || 0.7}</Label>
                <Input
                  id="temperature"
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={config.temperature || 0.7}
                  onChange={(e) => updateConfig("temperature", Number.parseFloat(e.target.value))}
                  className={validationErrors.temperature ? "border-red-500" : ""}
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>Focused</span>
                  <span>Balanced</span>
                  <span>Creative</span>
                </div>
                {validationErrors.temperature && (
                  <Alert className="mt-2">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-sm">{validationErrors.temperature}</AlertDescription>
                  </Alert>
                )}
              </div>

              <div>
                <Label htmlFor="maxTokens">Max Tokens</Label>
                <Input
                  id="maxTokens"
                  type="number"
                  value={config.maxTokens || 1000}
                  onChange={(e) => updateConfig("maxTokens", Number.parseInt(e.target.value))}
                  className={validationErrors.maxTokens ? "border-red-500" : ""}
                />
                {validationErrors.maxTokens && (
                  <Alert className="mt-2">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-sm">{validationErrors.maxTokens}</AlertDescription>
                  </Alert>
                )}
              </div>
            </TabsContent>

            <TabsContent value="prompt" className="space-y-4">
              <div>
                <Label htmlFor="systemPrompt">System Prompt</Label>
                <Textarea
                  id="systemPrompt"
                  value={config.systemPrompt || ""}
                  onChange={(e) => updateConfig("systemPrompt", e.target.value)}
                  placeholder="You are a helpful assistant..."
                  rows={4}
                />
              </div>

              <div>
                <Label htmlFor="customPrompt">Custom Instructions</Label>
                <Textarea
                  id="customPrompt"
                  value={config.customPrompt || ""}
                  onChange={(e) => updateConfig("customPrompt", e.target.value)}
                  placeholder="Enter custom prompt instructions..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => updateConfig("systemPrompt", "You are a helpful and knowledgeable assistant.")}
                >
                  Default
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    updateConfig("systemPrompt", "You are an expert analyst. Provide detailed, accurate responses.")
                  }
                >
                  Analyst
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="advanced" className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="webSearch"
                  checked={config.useWebSearch || false}
                  onCheckedChange={(checked) => updateConfig("useWebSearch", checked)}
                />
                <Label htmlFor="webSearch">Enable Web Search</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="streaming"
                  checked={config.streaming || false}
                  onCheckedChange={(checked) => updateConfig("streaming", checked)}
                />
                <Label htmlFor="streaming">Streaming Response</Label>
              </div>

              <div>
                <Label htmlFor="topP">Top P</Label>
                <Input
                  id="topP"
                  type="number"
                  min="0"
                  max="1"
                  step="0.1"
                  value={config.topP || 1}
                  onChange={(e) => updateConfig("topP", Number.parseFloat(e.target.value))}
                />
              </div>
            </TabsContent>
          </Tabs>
        )

      case "output":
        return (
          <Tabs defaultValue="display" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="display">Display</TabsTrigger>
              <TabsTrigger value="export">Export</TabsTrigger>
            </TabsList>

            <TabsContent value="display" className="space-y-4">
              <div>
                <Label htmlFor="displayFormat">Display Format</Label>
                <Select value={config.displayFormat} onValueChange={(value) => updateConfig("displayFormat", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="chat">Chat Interface</SelectItem>
                    <SelectItem value="text">Plain Text</SelectItem>
                    <SelectItem value="markdown">Markdown</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="showTimestamp"
                  checked={config.showTimestamp || true}
                  onCheckedChange={(checked) => updateConfig("showTimestamp", checked)}
                />
                <Label htmlFor="showTimestamp">Show Timestamps</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="allowFollowUp"
                  checked={config.allowFollowUp || true}
                  onCheckedChange={(checked) => updateConfig("allowFollowUp", checked)}
                />
                <Label htmlFor="allowFollowUp">Allow Follow-up Questions</Label>
              </div>
            </TabsContent>

            <TabsContent value="export" className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="enableExport"
                  checked={config.enableExport || false}
                  onCheckedChange={(checked) => updateConfig("enableExport", checked)}
                />
                <Label htmlFor="enableExport">Enable Export</Label>
              </div>

              <div>
                <Label htmlFor="exportFormat">Export Format</Label>
                <Select
                  value={config.exportFormat || "txt"}
                  onValueChange={(value) => updateConfig("exportFormat", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="txt">Text File</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>
          </Tabs>
        )

      default:
        return <div>No configuration available for this component type.</div>
    }
  }

  const getValidationStatus = () => {
    const errorCount = Object.keys(validationErrors).length
    if (errorCount === 0) {
      return { status: "valid", message: "Configuration is valid", icon: CheckCircle, color: "text-green-500" }
    }
    return {
      status: "invalid",
      message: `${errorCount} validation error${errorCount > 1 ? "s" : ""}`,
      icon: AlertCircle,
      color: "text-red-500",
    }
  }

  const validationStatus = getValidationStatus()
  const StatusIcon = validationStatus.icon

  return (
    <div className="p-4 h-full overflow-y-auto">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-foreground">Configuration</h2>
        <p className="text-sm text-muted-foreground">
          {selectedNode ? `Configure ${selectedNode.data.label}` : "Select a component to configure"}
        </p>
      </div>

      {selectedNode && (
        <>
          <Card className="mb-4">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm">{selectedNode.data.label}</CardTitle>
                  <CardDescription className="text-xs">ID: {selectedNode.id}</CardDescription>
                </div>
                <Badge variant={validationStatus.status === "valid" ? "default" : "destructive"}>
                  <StatusIcon className="w-3 h-3 mr-1" />
                  {validationStatus.status}
                </Badge>
              </div>
            </CardHeader>
          </Card>

          <div className="flex gap-2 mb-4">
            <Button variant="outline" size="sm" onClick={resetToDefaults}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
            <Button variant="outline" size="sm" onClick={copyConfig}>
              <Copy className="w-4 h-4 mr-2" />
              Copy
            </Button>
            <Button variant="outline" size="sm" onClick={exportConfig}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </>
      )}

      <Separator className="mb-4" />

      {renderConfiguration()}

      {selectedNode && Object.keys(validationErrors).length > 0 && (
        <Alert className="mt-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-1">
              <div className="font-medium">Configuration Issues:</div>
              {Object.entries(validationErrors).map(([key, error]) => (
                <div key={key} className="text-sm">
                  • {error}
                </div>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

function getDefaultConfig(type: string) {
  switch (type) {
    case "userQuery":
      return {
        placeholder: "Enter your question...",
        required: false,
        maxLength: 1000,
        inputType: "text",
      }
    case "knowledgeBase":
      return {
        allowedFileTypes: [".pdf", ".txt", ".docx"],
        maxFileSize: "10MB",
        embeddingModel: "openai",
        chunkSize: 1000,
        chunkOverlap: 200,
        autoProcess: true,
        similarityThreshold: 0.7,
      }
    case "llmEngine":
      return {
        model: "gpt-3.5-turbo",
        temperature: 0.7,
        maxTokens: 1000,
        useWebSearch: false,
        streaming: false,
        topP: 1,
        systemPrompt: "You are a helpful assistant.",
        customPrompt: "",
      }
    case "output":
      return {
        displayFormat: "chat",
        showTimestamp: true,
        allowFollowUp: true,
        enableExport: false,
        exportFormat: "txt",
      }
    default:
      return {}
  }
}
