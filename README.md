# InsightHub

A full-stack editorial blog platform built with **React + Vite**, **Node.js + Express** and **MongoDB**.

![CI](https://github.com/Rudra-801/insighthub/actions/workflows/ci.yml/badge.svg)

## Features

- Public home page, article library, full-text search, categories, sorting and pagination
- Article pages with view counts, tags and reading time
- Register / login with bcrypt password hashing and JWT authentication
- Role-based authorization enforced on the server (`user` / `admin`)
- Admin studio: create, edit, publish/draft, feature and delete articles, plus stats
- Security: Helmet (CSP), rate limiting, Mongo query sanitization, HPP, Zod validation
- Responsive dark / light UI

## Tech stack

| Layer    | Tech                                                 |
| -------- | ---------------------------------------------------- |
| Frontend | React 19, React Router 7, Vite 6, lucide-react       |
| Backend  | Express 4, Mongoose 8, Zod 4, JWT, bcrypt            |
| Database | MongoDB (local or MongoDB Atlas)                     |
| Tooling  | ESLint 9, Prettier, GitHub Actions CI                |
| Hosting  | Render (single web service) + MongoDB Atlas          |

## Project structure

```
InsightHub/
├── backend/            Express REST API
│   └── src/
│       ├── config/       DB connection
│       ├── controllers/  Route handlers
│       ├── middleware/   auth, validation, errors
│       ├── models/       Mongoose models (User, Post)
│       ├── routes/       /api/auth, /api/posts, /api/categories
│       ├── app.js        Express app (also serves frontend/dist)
│       ├── server.js     Entry point
│       └── seed.js       Creates admin + sample articles
├── frontend/           React SPA (Vite)
│   └── src/  components/ context/ pages/ services/
├── legacy/             Old static & "Go Live" versions (not used by the app)
├── .github/workflows/  CI (format, lint, build)
└── render.yaml         Render deployment blueprint
```

## Run locally

Requirements: Node.js 20+, and MongoDB (local install or a free [Atlas](https://www.mongodb.com/atlas) cluster).

```bash
npm install            # root tooling
npm run install:all    # backend + frontend deps
cp backend/.env.example backend/.env   # then edit MONGODB_URI, JWT_SECRET, ADMIN_*
npm run seed           # creates the admin user + sample articles
npm run dev            # API on :5000, web on http://localhost:5173
```

In development Vite proxies `/api` to the backend, so no CORS setup is needed.

### Scripts

| Command                | What it does                                    |
| ---------------------- | ----------------------------------------------- |
| `npm run dev`          | Run API + frontend together with hot reload     |
| `npm run build`        | Build the frontend into `frontend/dist`         |
| `npm start`            | Start the API (serves the built frontend too)   |
| `npm run seed`         | Create admin user and sample posts              |
| `npm run lint`         | ESLint                                          |
| `npm run format`       | Prettier                                        |

## API

| Method | Endpoint                  | Access |
| ------ | ------------------------- | ------ |
| GET    | `/api/health`             | public |
| POST   | `/api/auth/register`      | public |
| POST   | `/api/auth/login`         | public |
| GET    | `/api/auth/me`            | user   |
| GET    | `/api/posts`              | public (`page, limit, sort, search, category, tag, featured`) |
| GET    | `/api/posts/:slug`        | public |
| GET    | `/api/categories`         | public |
| POST   | `/api/posts`              | admin  |
| PATCH  | `/api/posts/:id`          | admin  |
| DELETE | `/api/posts/:id`          | admin  |
| GET    | `/api/posts/admin/all`    | admin  |
| GET    | `/api/posts/admin/stats`  | admin  |

## Deploy (Render + MongoDB Atlas)

1. **Atlas:** create a free M0 cluster → Database Access: add a user → Network Access: allow `0.0.0.0/0` → copy the connection string (add a DB name, e.g. `.../insighthub?retryWrites=true&w=majority`).
2. **Render:** New → **Blueprint** → select this GitHub repo. Render reads `render.yaml`.
3. When prompted, set `MONGODB_URI` (Atlas string), `ADMIN_EMAIL`, `ADMIN_PASSWORD`. `JWT_SECRET` is generated automatically.
4. After the first deploy, seed the database once from your machine against Atlas:
   ```bash
   MONGODB_URI="<atlas-uri>" ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="<strong-password>" npm run seed
   ```
5. Open `https://<your-service>.onrender.com` — health check: `/api/health`.

Every push to `main` redeploys automatically. (Free Render services sleep after inactivity; the first request may take ~30s.)

## License

MIT © Rudra Sharma
