# NoteX - Cloud-Native Note Management Application

A simple, scalable note management application built with React, Node.js, and deployed on Google Cloud Platform.


## Table of Contents
- [Features](#features)
- [Architecture](#architecture)
- [GCP Services](#gcp-services)
---

## Features

- **Create Notes**: Add notes with title and description
- **View Notes**: Display all notes in a responsive grid layout
- **Edit Notes**: Inline editing with save/cancel functionality
- **Delete Notes**: Remove notes with confirmation dialog
- **Real-time Updates**: Automatic refresh after CRUD operations
- **Cloud-Native**: Fully serverless architecture on GCP
- **Responsive Design**: Works on desktop, tablet, and mobile
---

## Architecture

For detailed architecture documentation with diagrams, see [ARCHITECTURE.md](./ARCHITECTURE.md)

### Quick Overview

```mermaid
graph TD
    User[User Browser] -->|HTTPS| Frontend[React App - Cloud Run]
    Frontend -->|API Requests| Backend[Node.js API - Cloud Functions]
    Backend -->|Read/Write| DB[(Firestore Database)]
    Build[Cloud Build] -.->|Builds| Frontend
```

### Architecture Components

1. **Frontend**: React + Vite application served via Nginx on Cloud Run
2. **Backend**: Node.js + Functions Framework REST API on Cloud Functions (Gen 2)
3. **Database**: Firestore (NoSQL) for data persistence
4. **Build**: Cloud Build for containerization

---

## ☁️ GCP Services

This project uses **4 Google Cloud Platform services**:

| Service | Purpose |
|---------|---------|
| **Cloud Functions (Backend)** | Hosts Node.js API |
| **Cloud Run (Frontend)** | Serves React app |
| **Firestore** | NoSQL database |
| **Cloud Build** | Container builds |

---
