# No-Code Workflow Builder

A comprehensive full-stack application that enables users to visually create and interact with intelligent workflows using drag-and-drop components.

## Features

- **Visual Workflow Builder**: Drag-and-drop interface using React Flow
- **4 Core Components**:
  - User Query: Accept user input
  - Knowledge Base: Document upload and processing with embeddings
  - LLM Engine: AI language model integration (OpenAI GPT, Gemini)
  - Output: Display results in chat interface
- **Document Processing**: PDF text extraction and vector embeddings
- **Web Search Integration**: SerpAPI for enhanced responses
- **Chat Interface**: Interactive query execution
- **Containerized Deployment**: Docker and Kubernetes support

## Tech Stack

### Frontend
- React.js with Next.js 15
- React Flow for drag-and-drop
- Tailwind CSS with shadcn/ui components
- TypeScript

### Backend
- FastAPI (Python)
- PostgreSQL database
- ChromaDB vector store
- OpenAI/Gemini API integration
- PyMuPDF for document processing

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- Docker and Docker Compose
- API keys for OpenAI, Gemini, and SerpAPI

### Environment Setup

1. Clone the repository
2. Create `.env` file in the backend directory:

\`\`\`env
DATABASE_URL=postgresql://workflow_user:workflow_pass@localhost:5432/workflow_db
OPENAI_API_KEY=your_openai_api_key
GEMINI_API_KEY=your_gemini_api_key
SERP_API_KEY=your_serp_api_key
\`\`\`

### Development Setup

#### Using Docker Compose (Recommended)

\`\`\`bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
\`\`\`

#### Manual Setup

**Frontend:**
\`\`\`bash
npm install
npm run dev
\`\`\`

**Backend:**
\`\`\`bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
\`\`\`

**Database:**
\`\`\`bash
# Start PostgreSQL and ChromaDB
docker run -d --name postgres -e POSTGRES_DB=workflow_db -e POSTGRES_USER=workflow_user -e POSTGRES_PASSWORD=workflow_pass -p 5432:5432 postgres:15-alpine
docker run -d --name chromadb -p 8001:8000 chromadb/chroma:latest
\`\`\`

## Usage

1. **Build Workflow**: Drag components from the library to the canvas
2. **Connect Components**: Draw connections between components to define flow
3. **Configure Components**: Select components to configure their settings
4. **Validate Workflow**: Click "Build Stack" to validate the workflow
5. **Chat with Stack**: Use the chat interface to interact with your workflow

## API Endpoints

- `GET /api/workflows` - List workflows
- `POST /api/workflows` - Create workflow
- `POST /api/documents/upload` - Upload documents
- `POST /api/chat/query` - Execute workflow query
- `POST /api/llm/generate` - Generate LLM response

## Kubernetes Deployment

\`\`\`bash
# Apply Kubernetes manifests
kubectl apply -f k8s/

# Check deployment status
kubectl get pods -n workflow-builder

# Access services
kubectl port-forward -n workflow-builder svc/frontend-service 3000:3000
kubectl port-forward -n workflow-builder svc/backend-service 8000:8000
\`\`\`

## Architecture

\`\`\`
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Database      │
│   (React/Next)  │◄──►│   (FastAPI)     │◄──►│  (PostgreSQL)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   ChromaDB      │
                       │ (Vector Store)  │
                       └─────────────────┘
\`\`\`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details
