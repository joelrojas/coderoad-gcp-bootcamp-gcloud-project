# deploy.ps1
# Script to deploy NoteX to Google Cloud Platform

$PROJECT_ID = gcloud config get-value project
$REGION = "us-central1"
$BACKEND_SERVICE = "notex-backend"
$FRONTEND_SERVICE = "notex-frontend"

if (-not $PROJECT_ID) {
    Write-Error "No Google Cloud Project selected. Run 'gcloud config set project [PROJECT_ID]'"
    exit 1
}

Write-Host "Deploying to Project: $PROJECT_ID" -ForegroundColor Cyan

# 1. Deploy Backend (Cloud Functions)
Write-Host "`n[1/3] Deploying Backend (Cloud Functions)..." -ForegroundColor Yellow
cd backend
gcloud functions deploy notex-api --gen2 --runtime=nodejs22 --region $REGION --source=. --entry-point=api --trigger-http --allow-unauthenticated --format="value(serviceConfig.uri)" > ../backend_url.txt
$BACKEND_URL = Get-Content ../backend_url.txt
cd ..

if (-not $BACKEND_URL) {
    Write-Error "Backend deployment failed."
    exit 1
}
Write-Host "Backend deployed at: $BACKEND_URL" -ForegroundColor Green

# 2. Deploy Frontend
Write-Host "`n[2/3] Deploying Frontend..." -ForegroundColor Yellow
# We need to pass the backend URL to the frontend build
# Since Cloud Run builds from source via Cloud Build, we can use --set-env-vars or build-args if using a Dockerfile.
# For simplicity with 'gcloud run deploy --source', it uses Buildpacks or Dockerfile.
# We will use 'gcloud builds submit' to build the image with the ARG, then deploy.

$FRONTEND_IMAGE = "gcr.io/$PROJECT_ID/$FRONTEND_SERVICE"

cd frontend
Write-Host "Building Frontend Image with API URL..."
# Explicitly use cloudbuild.yaml to handle build arguments
gcloud builds submit --config cloudbuild.yaml --substitutions=_VITE_API_URL=$BACKEND_URL .

Write-Host "Deploying Frontend Service..."
gcloud run deploy $FRONTEND_SERVICE --image $FRONTEND_IMAGE --region $REGION --allow-unauthenticated --port 8080
cd ..

Write-Host "`n[3/3] Deployment Complete!" -ForegroundColor Green
Write-Host "Backend: $BACKEND_URL"
Write-Host "Frontend: (Check output above for URL)"
