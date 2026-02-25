# Architecture & Organization

Purpose

- Document the project's recommended layout and conventions for controllers, services, routers, models, and schemas.

Recommended structure

- `app/models/` — ORM models and DB helpers (e.g. `db.py`, `users.py`).
- `app/schemas/` — Pydantic schemas for request/response models (e.g. `user_schema.py`).
- `app/services/` — Pure business logic and utilities (hashing, JWT helpers, auth helpers). No FastAPI routers here.
- `app/controllers/` — HTTP layer: defines `APIRouter` instances and endpoint handlers. Controllers depend on `services` for logic.
- `app/router/` — small package that re-exports routers from controllers (single import point for `main.py`).
- `app/main.py` — application setup, include routers from `app.router` and lifecycle handlers.

Why this layout?

- Clear separation of concerns: `services` contain logic and are easy to test; `controllers` handle HTTP specifics and shape request/response with `schemas`.
- A small `router` package centralizes which routers are mounted by the application and avoids importing routers from service modules.

Notes & conventions

- Controllers should only import `services` and `schemas` and call `Session` via `Depends(get_session)` when needed.
- `services` should not import FastAPI classes like `APIRouter` or use HTTP-specific dependencies.
- Keep `SECRET_KEY` and other secrets in environment variables or `.env` (use `python-dotenv` or similar in production).
