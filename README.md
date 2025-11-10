project-root/
│
├─ frontend/                # React frontend
│  ├─ public/
│  └─ src/
│     ├─ components/        # Reusable UI components
│     ├─ pages/             # MainPage, SettingsPage, etc.
│     ├─ api/               # API calls
│     ├─ App.js
│     └─ index.js
│
├─ backend/                 # Node.js + Express backend
│  ├─ controllers/          # Route logic
│  ├─ routes/               # API endpoints
│  ├─ models/               # DB models
│  ├─ utils/                # Helpers (e.g., auth, validation)
│  ├─ app.js
│  └─ server.js
│
├─ package.json
└─ README.md


backend/
├─ src/
│  ├─ lambda_function.py          # Main Lambda handler
│  ├─ requirements.txt            # Python dependencies (PyJWT, boto3)
│  └─ utils/
│      └─ auth.py                 # Optional helper for hashing & JWT
├─ template.yaml                  # SAM template
├─ README.md                      # Optional project info


                       ┌─────────────────┐
                       │  React Frontend │
                       └───────┬─────────┘
                               │ HTTPS
                               ▼
                      ┌───────────────────┐
                      │   API Gateway     │
                      │  (REST API)       │
                      └───────┬───────────┘
          POST /signup  │  POST /signin
                         ▼
                  ┌─────────────┐
                  │  Lambda     │
                  │ Python 3.12 │
                  └─────┬───────┘
                        │
        DynamoDB Access via boto3
                        ▼
                ┌─────────────┐
                │ DynamoDB    │
                │ Users Table │
                └─────────────┘
