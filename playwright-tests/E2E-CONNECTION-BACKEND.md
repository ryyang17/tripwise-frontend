## E2E Integration Test: Real Backend API — Quick Guide

### 1. CI/CD Setup

- In `.gitlab-ci.yml`, add backend and DB as services:
  ```yaml
  playwright-e2e-job:
    services:
      - name: registry.gitlab.com/ruyi-group/s3-ip-tripwise-api:latest
        alias: backend
      - name: postgres:16
        alias: postgres
        variables:
          POSTGRES_DB: tripwise_test
          POSTGRES_USER: tripwise
          POSTGRES_PASSWORD: tripwise123
  ```
- Set `REACT_APP_API_URL=http://backend:8080` for frontend build.

### 2. Frontend API Config

- Use in all API service files:
  ```typescript
  const API_HOST = process.env.REACT_APP_API_URL || "http://localhost:8080";
  const API_BASE_URL = `${API_HOST}/api/trips`;
  ```

### 3. How CI Works

1. CI starts backend & DB containers
2. Builds frontend with correct API URL
3. Runs Playwright E2E tests (frontend calls backend)

### Local Development

```bash
./gradlew bootRun   # Backend
npm start           # Frontend
npm run test:e2e    # E2E tests
```

### Troubleshooting

- Backend Docker image must exist in GitLab Registry
- Backend must allow CORS from `http://localhost:3000`
- Health check: `/actuator/health` or `/api/trips` must be available
- DB config must match service variables


