# Deployment Guide for NoteX on Google Cloud Platform

This guide explains how to deploy the NoteX application (Backend + Frontend) to Google Cloud Platform using Cloud Run.

## Prerequisites

1.  **Google Cloud SDK (gcloud)** installed and authenticated.
2.  **PowerShell** (for Windows users).
3.  **Billing enabled** on your Google Cloud Project.

## Architecture

*   **Backend**: Node.js API running on **Cloud Run**.
*   **Frontend**: React App (served via Nginx) running on **Cloud Run**.
*   **Database**: **Firestore** (Native mode).

## Step-by-Step Deployment

### 1. Setup Project & Database

First, ensure you have a project selected and Firestore enabled.

```powershell
# Login to Google Cloud
gcloud auth login

# Set your project ID
gcloud config set project [YOUR_PROJECT_ID]

# Enable necessary APIs
gcloud services enable run.googleapis.com cloudbuild.googleapis.com firestore.googleapis.com
```

**Important**: Go to the [Google Cloud Console > Firestore](https://console.cloud.google.com/firestore) and create a database in **Native Mode** if you haven't already.

### 2. Run the Deployment Script

We have provided a PowerShell script to automate the deployment.

```powershell
./deploy.ps1
```

**What this script does:**
1.  Deploys the **Backend** to Cloud Run.
2.  Captures the **Backend URL**.
3.  Builds the **Frontend** container using Cloud Build, passing the Backend URL as a build argument (`VITE_API_URL`).
4.  Deploys the **Frontend** to Cloud Run.

### 3. Manual Deployment (Alternative)

If you prefer running commands manually:

**Backend:**
```bash
cd backend
gcloud run deploy notex-backend --source . --region us-central1 --allow-unauthenticated
# Copy the Service URL (e.g., https://notex-backend-xyz.a.run.app)
```

**Frontend:**
```bash
cd frontend
# Replace [BACKEND_URL] with the URL from above
gcloud builds submit --tag gcr.io/[PROJECT_ID]/notex-frontend --substitutions=_VITE_API_URL=[BACKEND_URL] .

gcloud run deploy notex-frontend --image gcr.io/[PROJECT_ID]/notex-frontend --region us-central1 --allow-unauthenticated --port 8080
```

## Troubleshooting

*   **500 Error on Notes**: Ensure Firestore is created in the Google Cloud Console. The backend logs will show "No GCP credentials found" if running locally without setup, but on Cloud Run it uses the default service account. Ensure that service account has `Cloud Datastore User` role (usually automatic).
*   **Frontend can't connect**: Check the browser console. Ensure `VITE_API_URL` was correctly set during the build. You can verify this by inspecting the network requests.
