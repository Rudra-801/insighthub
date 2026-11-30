# InsightHub

InsightHub is a full-stack technology blog built by **Rudra Sharma** for an internship project. Readers can browse, search, filter and sort published articles. Signed-in readers can save published articles to a personal reading list. Admins can draft and publish Markdown articles with cover uploads, live preview and highlighted code.

## Open in VS Code Live Server

Right-click `frontend/index.html` and choose **Open with Live Server**. This opens `frontend/go-live/index.html`, the standalone edition with browser-local content and demo accounts. You can also open that file directly with Live Server.

Run the React and MongoDB edition using the setup below for real account and article persistence, Markdown and reading lists.

## Run locally

Use Node.js 24 LTS, npm and a local MongoDB instance or an Atlas connection string. From the repository root in PowerShell:

```powershell
npm ci
npm run install:all
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Set `MONGODB_URI`, replace `JWT_SECRET` with a random value, and set your own `ADMIN_PASSWORD` in `backend/.env`. To generate a secret locally:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

```powershell
npm --prefix backend run seed
npm run dev
```

Open [the React app](http://localhost:5173) and use the email and password from `backend/.env` to access the admin dashboard. The seed command adds six sample articles. You can rerun it without overwriting existing articles or changing an existing admin password.

## Project structure

| Path | Responsibility |
| --- | --- |
| `frontend/index.html` | Main HTML entry for Vite and the VS Code Live Server shortcut |
| `frontend/go-live/` | Standalone edition with its CSS, JavaScript and assets |
| `frontend/src/pages` | Reader, authentication and admin routes |
| `frontend/src/components`, `frontend/src/hooks` | Shared UI, route guards and API query state |
| `frontend/src/features/admin` | Article editor, dashboard metrics and article management |
| `frontend/src/context`, `frontend/src/services` | Session state and API requests |
| `backend/src/routes`, `backend/src/validation` | HTTP endpoints and request schemas |
| `backend/src/controllers`, `backend/src/models` | Request handlers and MongoDB data models |
| `backend/src/middleware` | Authentication, authorization, validation and error responses |
| `demos/` | Recorded walkthrough and earlier standalone version |

## API

The local API runs on port 5000. The browser sends the JWT as a Bearer token for authenticated requests.

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | `/api/health` | Public |
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/auth/me` | Signed in |
| GET | `/api/posts`, `/api/posts/:slug`, `/api/categories` | Public for published articles. Drafts require an admin. |
| POST | `/api/posts` | Admin |
| PATCH, DELETE | `/api/posts/:id` | Admin |
| GET | `/api/posts/admin/stats` | Admin |
| GET | `/api/bookmarks`, `/api/bookmarks/:postId` | Signed in |
| PUT, DELETE | `/api/bookmarks/:postId` | Signed in |
| POST | `/api/media/covers` | Admin |
| GET | `/api/media/covers/:id` | Public |

The posts endpoint supports `page`, `limit`, `status`, `category`, `tag`, `search`, `featured` and `sort` query parameters.

## Verify and demo

Run `npm test` with MongoDB running. The integration test uses `TEST_MONGODB_URI` if set, or the server from `backend/.env`, and creates and removes a uniquely named test database. It covers sign-in, publishing, cover upload and reading-list isolation.

Watch the [recorded walkthrough](demos/InsightHub-walkthrough.webm) for article discovery, Markdown preview, publishing and saving to a reading list.

## Build and deploy

Run `npm run build` from the root. The frontend build is written to `frontend/dist`. Render uses `render.yaml` for the backend. Set `CLIENT_URL` to the deployed frontend origin. Firebase Hosting serves the React build from `frontend/dist`. Set `VITE_API_URL` to the Render API URL ending in `/api` before building. Use the Firebase site origin for Render's `CLIENT_URL`.

Render deploys the backend from GitHub and needs a MongoDB Atlas connection with valid database credentials. Set `MONGODB_URI` to that database and use the public frontend origin for `CLIENT_URL`. To seed demo content, run the backend seed against the deployment database with its own `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Use the same database as the deployed API so the admin and sample articles appear in the hosted app.

Build and deploy the React edition after the Render health endpoint returns HTTP 200:

```powershell
$env:VITE_API_URL = 'https://insighthub-hr2j.onrender.com/api'
npm run build
firebase deploy --only hosting --project codecollab-rudra
```

The standalone edition can be published separately with `firebase deploy --only hosting --project codecollab-rudra --config firebase.demo.json`. It saves changes in the browser.

© 2026 Rudra Sharma
