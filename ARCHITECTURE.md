# NoteX Architecture Diagram

## Visual Architecture

### Complete System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        User[👤 User Browser<br/>Chrome, Firefox, Safari, Edge]
    end
    
    subgraph "Google Cloud Platform"
        subgraph "Application Layer"
            subgraph "Cloud Run - Frontend"
                Frontend["Frontend Service<br/>React 18 + Vite<br/>Nginx Alpine"]
            end
            
            subgraph "Cloud Functions - Backend"
                Backend["Backend Service<br/>Cloud Functions<br/>Node.js 22<br/>"]
            end
        end
        
        subgraph "Data Layer"
            Firestore["Firestore Database<br/>Native Mode<br/>NoSQL Document Store<br/>Collection: notes"]
        end
        
        subgraph "Build & Deployment"
            CloudBuild["Cloud Build<br/>Docker Image Builder"]
            GCR["Google Container Registry<br/>Image Storage"]
        end
        
    end
    
    %% User Flow
    User -->|HTTPS Request| Frontend
    Frontend -->|REST API Calls<br/>JSON/HTTP| Backend
    Backend -->|Read/Write Operations<br/>Firestore SDK| Firestore
    
    %% Deployment Flow
    CloudBuild -->|Build Docker Images| GCR
    GCR -->|Deploy Container| Frontend
  
    
    %% Styling
    style User fill:#e1f5ff,stroke:#333,stroke-width:2px
    style Frontend fill:#4285f4,color:#fff,stroke:#333,stroke-width:2px
    style Backend fill:#34a853,color:#fff,stroke:#333,stroke-width:2px
    style Firestore fill:#fbbc04,color:#000,stroke:#333,stroke-width:2px
    style CloudBuild fill:#ea4335,color:#fff,stroke:#333,stroke-width:2px
    style GCR fill:#9aa0a6,color:#fff,stroke:#333,stroke-width:2px
```

### Data Flow Diagram

```mermaid
sequenceDiagram
    participant U as User Browser
    participant F as Frontend (Cloud Run)
    participant B as Backend (Cloud Functions)
    participant FS as Firestore
    
    Note over U,FS: Create Note Flow
    U->>F: POST /notes (title, description)
    F->>B: HTTP POST /notes
    B->>B: Validate Input
    B->>FS: db.collection('notes').add()
    FS-->>B: Document ID
    B-->>F: 201 Created + Note Data
    F-->>U: Display New Note
    
    Note over U,FS: Read Notes Flow
    U->>F: GET /notes
    F->>B: HTTP GET /notes
    B->>FS: db.collection('notes').get()
    FS-->>B: Notes Array
    B-->>F: 200 OK + JSON Array
    F-->>U: Render Notes List
    
    Note over U,FS: Update Note Flow
    U->>F: PUT /notes/:id
    F->>B: HTTP PUT /notes/:id
    B->>FS: db.collection('notes').doc(id).update()
    FS-->>B: Success
    B-->>F: 200 OK
    F-->>U: Update UI
    
    Note over U,FS: Delete Note Flow
    U->>F: DELETE /notes/:id
    F->>B: HTTP DELETE /notes/:id
    B->>FS: db.collection('notes').doc(id).delete()
    FS-->>B: Success
    B-->>F: 200 OK
    F-->>U: Remove from UI
```

## Architecture Components

### 1. Client Layer
- **User Browser**: Accesses the application via HTTPS
- **Supported Browsers**: Chrome, Firefox, Safari, Edge
- **Protocol**: HTTPS (TLS 1.2+)
- **Content**: Static assets (HTML, CSS, JS) + API calls

### 2. Frontend Service (Cloud Run)
- **Technology Stack**:
  - React 18 (UI Framework)
  - Vite (Build Tool)
  - Axios (HTTP Client)
  - Nginx (Web Server - Alpine Linux)
- **Container**: Multi-stage Docker build
- **Deployment**: Containerized on Cloud Run

### 3. Backend Service (Cloud Functions Gen 2)
- **Service Type**: Cloud Functions (2nd Generation)
- **Technology Stack**:
  - Node.js 22 (Runtime)
  - Functions Framework (HTTP Server)
  - Firebase Admin SDK (Firestore Client)
- **Deployment**: Serverless function with HTTP trigger
- **Trigger**: HTTP (REST API)
- **API Endpoints**:
  - `GET /` - Health check
  - `GET /notes` - List all notes
  - `POST /notes` - Create note
  - `PUT /notes/:id` - Update note
  - `DELETE /notes/:id` - Delete note
- **Note**: Cloud Functions Gen 2 runs on Cloud Run infrastructure but provides a function-as-a-service model

### 4. Database (Firestore)
- **Type**: NoSQL Document Database
- **Collections**: `notes`
- **Document Structure**:
  ```json
  {
    "id": "auto-generated-document-id",
    "title": "string",
    "description": "string",
    "createdAt": "Firestore Timestamp"
  }
  ```

### 5. Build System (Cloud Build)
- **Purpose**: Automated container builds
- **Registry**: Google Container Registry (GCR)
- **Triggers**: Manual via `gcloud builds submit`
- **Build Config**: `cloudbuild.yaml` (Frontend)
- **Dockerfile**: Used for both services
- **Build Steps**:
  1. Pull source code
  2. Build Docker image
  3. Push to GCR
  4. Deploy to Cloud Run (optional)

### 6. Container Registry (GCR)
- **Service**: Google Container Registry
- **Format**: `gcr.io/PROJECT_ID/SERVICE_NAME`
- **Storage**: Regional storage in us-central1
- **Access**: Via Cloud Build and Cloud Run
- **Images**:
  - `gcr.io/PROJECT_ID/notex-frontend`
  - `gcr.io/PROJECT_ID/notex-backend`



## Deployment Flow

### Backend Deployment

1. **Source Code**: Developer has Node.js backend code ready
2. **Build Command**: `gcloud functions deploy notex-api --gen2 --runtime=nodejs22 --region=us-central1 --source=. --entry-point=api --trigger-http --allow-unauthenticated`
3. **Cloud Functions Deployment Process**:
   - Cloud Functions receives source code
   - Uses Functions Framework to package the function
   - Builds container image automatically (Gen 2 uses Cloud Run)
   - Installs dependencies (`npm install`)
   - Creates function revision
4. **Container Registry**: Image pushed to GCR automatically (managed by Cloud Functions)
5. **Cloud Functions Gen 2 Deployment**:
   - Cloud Functions Gen 2 runs on Cloud Run infrastructure
   - Creates new revision of the function
   - Allocates resources (CPU, memory)
   - Sets up HTTP trigger endpoint
   - Performs health check
6. **Service Update**: New revision becomes active (zero-downtime)
7. **URL Assignment**: Function receives Cloud Functions URL (runs on Cloud Run)

### Frontend Deployment

1. **Source Code**: Developer has React frontend code ready
2. **Backend URL**: Backend URL saved to `backend_url.txt`
3. **Build Command**: `gcloud builds submit --config cloudbuild.yaml --substitutions=_VITE_API_URL=<BACKEND_URL>`
4. **Cloud Build Process**:
   - Cloud Build receives source code
   - Reads `cloudbuild.yaml` configuration
   - Executes Docker build with build argument `VITE_API_URL`
   - Stage 1: Builds React app with Vite (`npm run build`)
   - Stage 2: Copies build artifacts to Nginx Alpine image
   - Creates production-ready container
5. **Container Registry**: Image pushed to GCR
6. **Cloud Run Deployment**:
   - `gcloud run deploy notex-frontend --image gcr.io/PROJECT_ID/notex-frontend`
   - Cloud Run pulls image from GCR
   - Creates new revision
   - Starts Nginx server on port 8080
7. **Service Update**: New revision becomes active
8. **URL Assignment**: Frontend receives Cloud Run URL

