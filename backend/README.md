# Todo App (FastAPI)

This is a minimal FastAPI todo app scaffold. First step: authentication (register + login using JWT). Follow the README to run locally.

Quick start

1. Create virtualenv and install deps:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

2. Run the app:

```bash
uvicorn app.main:app --reload
```

API endpoints implemented in this step:

- `POST /register` — create a user
- `POST /login` — obtain JWT access token

Next: implement todo endpoints and protect them with authentication.
