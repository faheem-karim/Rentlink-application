# RentLink on Docker Desktop Kubernetes

These manifests deploy the locally built RentLink frontend and API, plus a single MongoDB instance with persistent storage. The frontend's Nginx configuration proxies `/api` to the in-cluster `backend` Service.

## Prerequisites

- Docker Desktop with Kubernetes enabled and the `docker-desktop` kubectl context selected.
- The local images `rentlink-faheem-karim-frontend:local` and `rentlink-faheem-karim-backend:local`. From the repository root, rebuild them with `docker compose build frontend backend` if needed.
- A root `.env` file with a strong `JWT_SECRET`. Keep that file private; it is ignored by Git.

Enable the local cluster in Docker Desktop under **Settings → Kubernetes → Enable Kubernetes** if `kubectl config current-context` does not report `docker-desktop`.

## Deploy

From the repository root in PowerShell:

```powershell
kubectl config use-context docker-desktop
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
```

Create the Kubernetes Secret from the existing local `.env` without saving its value in a manifest:

```powershell
$jwtSecret = (Get-Content .env | Where-Object { $_ -match '^JWT_SECRET=' }) -replace '^JWT_SECRET=', ''
if (-not $jwtSecret) { throw 'Set JWT_SECRET in the root .env file first.' }
$secretFile = [System.IO.Path]::GetTempFileName()
try {
  [System.IO.File]::WriteAllText($secretFile, "JWT_SECRET=$jwtSecret", [System.Text.Encoding]::UTF8)
  kubectl create secret generic rentlink-secrets --namespace rentlink --from-env-file=$secretFile --dry-run=client -o yaml |
    kubectl apply -f -
  if ($LASTEXITCODE -ne 0) { throw 'Could not create the Kubernetes JWT Secret.' }
}
finally {
  Remove-Item $secretFile -Force -ErrorAction SilentlyContinue
  Remove-Variable jwtSecret -ErrorAction SilentlyContinue
}
```

Apply the database, then wait for its pod before deploying the API and frontend:

```powershell
kubectl apply -f k8s/mongodb.yaml
kubectl rollout status statefulset/mongodb --namespace rentlink --timeout=5m
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
kubectl rollout status deployment/backend --namespace rentlink --timeout=5m
kubectl rollout status deployment/frontend --namespace rentlink --timeout=5m
kubectl get pods,services,pvc --namespace rentlink
```

The MongoDB StatefulSet creates a 5Gi PersistentVolumeClaim using Docker Desktop's default StorageClass. Kubernetes storage is separate from the MongoDB volume used by Docker Compose.

## Seed demo data

The seed script **deletes and recreates the application's collections**. Check the `rentlink` database is empty before running this job; do not use it to migrate or refresh data you need to preserve.

```powershell
kubectl exec --namespace rentlink mongodb-0 -- mongosh rentlink --quiet --eval "print(db.getCollectionNames().map(name => name + ': ' + db.getCollection(name).countDocuments()).join('\n'))"
```

If the database is empty, run the one-time seed job:

```powershell
kubectl apply -f k8s/seed-job.yaml
kubectl wait --for=condition=complete job/rentlink-seed --namespace rentlink --timeout=5m
kubectl logs job/rentlink-seed --namespace rentlink
```

Do not rerun the seed job against a populated database: the script clears existing collections. To preserve data from Docker Compose, back it up and restore it into MongoDB in Kubernetes instead of seeding.

## Open and verify the app

The Compose app already uses port 8080, so forward the Kubernetes frontend to 8081 in a separate PowerShell terminal:

```powershell
kubectl port-forward --namespace rentlink service/frontend 8081:80
```

Open **http://localhost:8081**. The API health check is at **http://localhost:8081/api/health**. The ConfigMap allows this origin; update `CORS_ORIGIN` in `k8s/configmap.yaml` if you choose a different forwarded port, then reapply it and restart the backend Deployment.

The seeded demo tenant is `tenant@rentlink.pk` / `Password123!`.

## Stop or remove

Stop the port-forward with `Ctrl+C`. To remove the application workloads while keeping the MongoDB PVC, delete the frontend, backend, and MongoDB resources individually; deleting the `rentlink` namespace also deletes its PVC and data.
