# Codex Cloud development setup

This guide is for Linux-based source development and automated checks. The DMS runtime
also needs a configured database; hardware-dependent validation remains a separate
local task.

## Requirements

- Python 3.11 (the version used for the current project setup)
- Node.js 22 and npm
- Git
- A MySQL/MariaDB or PostgreSQL service only when running the full backend against a
  database

Do not use a virtual environment stored outside the checkout. The commands below create
one inside the backend directory; `.venv/` is ignored by Git.

## Install dependencies

From the repository root:

```bash
cd DiQuaMuaHaa/backend
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

cd ../frontend/demothuattoanpro
npm ci
```

The base Python requirements and frontend lockfile are sufficient for core development.
Install optional backend integrations only when working on them:

```bash
python -m pip install -r ../backend/requirements-phone.txt
python -m pip install -r ../backend/requirements-adas.txt
python -m pip install -r ../backend/requirements-gaze.txt
```

The optional ADAS and gaze requirements include large ML frameworks and model
dependencies; they are not needed for the default unit tests or frontend build.

## Configuration and running the services

Use the checked-in `.env.example` files as a list of supported configuration names.
For a local development database, copy the backend example to `backend/.env` and supply
development-only credentials. In Codex Cloud, prefer the environment's secret-variable
settings instead of copying a local `.env` file. Never use production credentials or
real driver records in a cloud development environment.

The backend entry point is `DiQuaMuaHaa/backend/app.py`. A full backend session needs a
reachable, explicitly configured MySQL/MariaDB or PostgreSQL database. Do not run
migrations automatically; use a disposable development database and follow the
repository's migration runbook when database-backed work requires it.

Run the backend from `DiQuaMuaHaa/backend` with the project virtual environment active:

```bash
python -B app.py
```

Run the frontend in a second terminal:

```bash
cd DiQuaMuaHaa/frontend/demothuattoanpro
npm run dev -- --host 0.0.0.0
```

Keep development services private to the cloud workspace. Do not expose unauthenticated
development endpoints publicly.

## Automated checks

Backend unit tests:

```bash
cd DiQuaMuaHaa/backend
source .venv/bin/activate
python -B -m unittest discover -s tests -v
```

Frontend tests, lint, and production build:

```bash
cd DiQuaMuaHaa/frontend/demothuattoanpro
node --test tests/*.test.js
npm run lint
VITE_API_BASE=/ npm run build
```

These automated checks use software fixtures and mocks; they do not require a webcam,
microphone, ESP32, USB device, or a physical vehicle. Hardware checks and validation
against real drivers or recorded biometric data must not be run in Codex Cloud.

## Cloud versus local validation

Codex Cloud is suitable for code changes, synthetic/mock unit tests, linting, and
frontend builds. Camera capture, microphone playback, browser permission flows, ESP32
or USB integration, and real-time DMS acceptance must be validated separately on an
authorized local device. A cloud test pass is not evidence of model accuracy, hardware
readiness, or safe vehicle operation.

The repository includes the tracked runtime artifacts documented in `docs/RUN_PROJECT.md`.
Private training datasets, personal media, runtime caches, local model downloads,
`.env` files, and generated logs are not part of the cloud snapshot. Optional models
absent from the repository must be obtained through their documented, approved source
when needed; do not download or promote unverified artifacts as part of routine tests.
