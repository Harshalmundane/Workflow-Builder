"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Send, Bot, User, Clock, AlertCircle, Loader2, MessageSquare, Zap, Database, Globe } from "lucide-react"
import type { Node, Edge } from "reactflow"
import { WorkflowAPI } from "@/lib/api"

interface ChatModalProps {
  isOpen: boolean
  onClose: () => void
  workflow: { nodes: Node[]; edges: Edge[] }
}

interface ChatMessage {
  id: string
  type: "user" | "assistant" | "system"
  content: string
  timestamp: Date
  metadata?: {
    execution_time?: number
    token_usage?: any
    knowledge_sources?: number
    web_search_used?: boolean
    error?: boolean
  }
}

interface ChatSession {
  id: string
  workflow_id: number
  messages: ChatMessage[]
  status: "idle" | "typing" | "processing" | "error"
}

export function ChatModal({ isOpen, onClose, workflow }: ChatModalProps) {
  const [session, setSession] = useState<ChatSession | null>(null)
  const [inputMessage, setInputMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [session?.messages])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen && !session) {
      initializeSession()
    }
  }, [isOpen])

  const initializeSession = async () => {
    try {
      const sessionResponse = await WorkflowAPI.createChatSession(1)

      const newSession: ChatSession = {
        id: sessionResponse.session_id || `session-${Date.now()}`,
        workflow_id: sessionResponse.workflow_id || 1,
        messages: [
          {
            id: "welcome",
            type: "system",
            content: "Welcome! I'm ready to help you with your workflow. Ask me anything!",
            timestamp: new Date(),
          },
        ],
        status: "idle",
      }
      setSession(newSession)
      setError(null)
    } catch (err) {
      console.log("[v0] Failed to create session, using offline mode:", err)
      const newSession: ChatSession = {
        id: `session-${Date.now()}`,
        workflow_id: 1,
        messages: [
          {
            id: "welcome",
            type: "system",
            content: "⚠️ Backend not connected. Running in demo mode. Connect your backend to get real AI responses!",
            timestamp: new Date(),
          },
        ],
        status: "idle",
      }
      setSession(newSession)
      setError("Backend not connected - using demo mode")
    }
  }

  const validateWorkflow = () => {
    const hasUserQuery = workflow.nodes.some((node) => node.type === "userQuery")
    const hasOutput = workflow.nodes.some((node) => node.type === "output")
    const hasConnections = workflow.edges.length > 0

    if (!hasUserQuery) {
      throw new Error("Workflow must have a User Query component")
    }
    if (!hasOutput) {
      throw new Error("Workflow must have an Output component")
    }
    if (!hasConnections) {
      throw new Error("Workflow components must be connected")
    }
  }

  const sendMessage = async () => {
    if (!inputMessage.trim() || !session || isLoading) return

    try {
      validateWorkflow()

      const userMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        type: "user",
        content: inputMessage.trim(),
        timestamp: new Date(),
      }

      setSession((prev) =>
        prev
          ? {
              ...prev,
              messages: [...prev.messages, userMessage],
              status: "processing",
            }
          : null,
      )

      setInputMessage("")
      setIsLoading(true)
      setError(null)

      const response = await WorkflowAPI.executeWorkflow(session.workflow_id, inputMessage.trim(), session.id)

      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now()}-response`,
        type: "assistant",
        content: response.response || response.message || "I received your message but couldn't generate a response.",
        timestamp: new Date(),
        metadata: {
          execution_time: response.execution_time,
          token_usage: response.token_usage,
          knowledge_sources: response.knowledge_sources,
          web_search_used: response.web_search_used,
        },
      }

      setSession((prev) =>
        prev
          ? {
              ...prev,
              messages: [...prev.messages, assistantMessage],
              status: "idle",
            }
          : null,
      )
    } catch (err) {
      console.log("[v0] API Error:", err)
      const errorMessage = err instanceof Error ? err.message : "An error occurred"

      let userFriendlyError = errorMessage
      if (
        errorMessage.includes("fetch") ||
        errorMessage.includes("NetworkError") ||
        errorMessage.includes("Failed to fetch")
      ) {
        userFriendlyError =
          "Cannot connect to backend. Make sure your FastAPI server is running on http://localhost:8000"
      }

      setError(userFriendlyError)

      const systemMessage: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        type: "system",
        content: `Error: ${userFriendlyError}. Try starting your backend server with: cd backend && python main.py`,
        timestamp: new Date(),
        metadata: { error: true },
      }

      setSession((prev) =>
        prev
          ? {
              ...prev,
              messages: [...prev.messages, systemMessage],
              status: "error",
            }
          : null,
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    if (session) {
      setSession({
        ...session,
        messages: [session.messages[0]],
        status: "idle",
      })
    }
    setError(null)
  }

  const getWorkflowSummary = () => {
    const nodeTypes = workflow.nodes.map((node) => node.type)
    const hasKB = nodeTypes.includes("knowledgeBase")
    const hasLLM = nodeTypes.includes("llmEngine")
    const hasWeb = workflow.nodes.some((node) => node.type === "llmEngine" && node.data?.config?.useWebSearch)

    return { hasKB, hasLLM, hasWeb, nodeCount: workflow.nodes.length }
  }

  const workflowSummary = getWorkflowSummary()

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Chat with Workflow
          </DialogTitle>

          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="text-xs">
              {workflowSummary.nodeCount} Components
            </Badge>
            {workflowSummary.hasKB && (
              <Badge variant="outline" className="text-xs">
                <Database className="w-3 h-3 mr-1" />
                Knowledge Base
              </Badge>
            )}
            {workflowSummary.hasLLM && (
              <Badge variant="outline" className="text-xs">
                <Zap className="w-3 h-3 mr-1" />
                AI Engine
              </Badge>
            )}
            {workflowSummary.hasWeb && (
              <Badge variant="outline" className="text-xs">
                <Globe className="w-3 h-3 mr-1" />
                Web Search
              </Badge>
            )}
          </div>
        </DialogHeader>

        <Separator />

        {error && (
          <Alert className="flex-shrink-0">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {session?.messages.map((message) => (
              <ChatMessageComponent key={message.id} message={message} />
            ))}

            {session?.status === "processing" && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Avatar className="w-8 h-8">
                  <AvatarFallback>
                    <Bot className="w-4 h-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex items-center gap-1">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Processing your request...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        <Separator />

        <div className="flex-shrink-0 p-4">
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about your workflow..."
              disabled={isLoading || !session}
              className="flex-1"
            />
            <Button onClick={sendMessage} disabled={!inputMessage.trim() || isLoading || !session} size="icon">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
            <Button variant="outline" onClick={clearChat} disabled={!session}>
              Clear
            </Button>
          </div>

          <p className="text-xs text-muted-foreground mt-2">Press Enter to send, Shift+Enter for new line</p>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ChatMessageComponent({ message }: { message: ChatMessage }) {
  const isUser = message.type === "user"
  const isSystem = message.type === "system"
  const isError = message.metadata?.error

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <Avatar className="w-8 h-8 flex-shrink-0">
        <AvatarFallback
          className={
            isUser ? "bg-blue-500 text-white" : isSystem ? "bg-gray-500 text-white" : "bg-green-500 text-white"
          }
        >
          {isUser ? (
            <User className="w-4 h-4" />
          ) : isSystem ? (
            <AlertCircle className="w-4 h-4" />
          ) : (
            <Bot className="w-4 h-4" />
          )}
        </AvatarFallback>
      </Avatar>

      <div className={`flex-1 space-y-1 ${isUser ? "text-right" : ""}`}>
        <div
          className={`inline-block max-w-[80%] p-3 rounded-lg ${
            isUser
              ? "bg-blue-500 text-white ml-auto"
              : isError
                ? "bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800"
                : isSystem
                  ? "bg-gray-50 dark:bg-gray-900 border"
                  : "bg-muted"
          }`}
        >
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        </div>

        <div className={`flex items-center gap-2 text-xs text-muted-foreground ${isUser ? "justify-end" : ""}`}>
          <Clock className="w-3 h-3" />
          <span>{message.timestamp.toLocaleTimeString()}</span>

          {message.metadata?.execution_time && (
            <>
              <span>•</span>
              <span>{message.metadata.execution_time}ms</span>
            </>
          )}

          {message.metadata?.knowledge_sources && (
            <>
              <span>•</span>
              <span>{message.metadata.knowledge_sources} sources</span>
            </>
          )}

          {message.metadata?.web_search_used && (
            <>
              <span>•</span>
              <Globe className="w-3 h-3" />
              <span>Web search</span>
            </>
          )}
        </div>

        {message.metadata?.token_usage && (
          <div className="text-xs text-muted-foreground">
            <Badge variant="outline" className="text-xs">
              {message.metadata.token_usage.total_tokens} tokens
            </Badge>
          </div>
        )}
      </div>
    </div>
  )
}
