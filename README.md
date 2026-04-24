# DeviceHub — Device Management App

A full-stack device management web application built with **Node.js**, **React**, and **SQLite**, fully Dockerized.

---

## Features

- **Authentication** — Login/logout with session tokens
- **Device CRUD** — Register and remove devices per user
- **Platforms** — Android, iOS, Web (validated)
- **Search & Filter** — Filter by platform, search by name (partial match)
- **Sorting** — By creation date or name (asc/desc)
- **Pagination** — 5 devices per page
- **Persistent storage** — SQLite database via Docker volume

---

## Quick Start (Docker)

> Requires: Docker + Docker Compose

```bash
# Clone / enter the project
cd device-manager

# Build and start both services
docker compose up --build

# App is live at:
#   Frontend → http://localhost:3000
#   Backend  → http://localhost:4001
```

Default credentials: **admin / password123**

To stop:
```bash
docker compose down
```

To wipe data too:
```bash
docker compose down -v
```

---

## Local Development (without Docker)

### Backend

```bash
cd backend
npm install
node server.js
# Runs on http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
REACT_APP_API_URL=http://localhost:4000 npm start
# Runs on http://localhost:3000
```

---

## Project Structure

```
device-manager/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js          # Express API
│   └── db.js              # SQLite setup
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    └── src/
        ├── App.js
        ├── App.css
        ├── components/
        │   ├── Login.js
        │   ├── AddDevice.js
        │   └── DeviceList.js
        ├── hooks/
        │   └── useDevices.js
        └── utils/
            └── api.js
```

---

## API Reference

All device endpoints require `Authorization: <token>` header (token returned at login).

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login → returns token |
| GET | `/devices` | List devices (supports `platform`, `name`, `sortBy`, `sortOrder`, `page`) |
| POST | `/devices` | Register a device (`name`, `platform`) |
| DELETE | `/devices/:id` | Remove a device |
| GET | `/health` | Health check |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, plain CSS |
| Backend | Node.js, Express |
| Database | SQLite (better-sqlite3) |
| Validation | express-validator |
| Container | Docker, Docker Compose |
| Web server | Nginx (for React build) |
