# RealityOS API — first backend stage

This is a starter backend for real email/password signup and login using Express, PostgreSQL and server-side sessions.

## Included
- Signup and login endpoints
- Password hashing with bcrypt
- PostgreSQL user table and plans table
- HttpOnly session cookie stored in PostgreSQL
- Rate limiting for authentication routes
- Basic security headers and CORS
- Health endpoint

## Important
This backend is not deployed and is not connected to the current frontend yet. Social login (Google, Apple, Facebook), email verification, password reset, and plan CRUD are not implemented in this starter.

## Local setup (Windows)
1. Install Node.js 20+ and PostgreSQL, or create a free PostgreSQL database on a hosting provider.
2. Extract this folder.
3. Open Command Prompt/PowerShell in the `realityos-api` folder.
4. Run `npm install`.
5. Copy `.env.example` to `.env`.
6. Put your PostgreSQL connection string in `DATABASE_URL`.
7. Set `FRONTEND_ORIGIN` to the origin serving your frontend. For a local VS Code Live Server, it is commonly `http://localhost:5500`.
8. Set `SESSION_SECRET` to a long random secret (32+ characters).
9. Run the SQL in `schema.sql` against your database.
10. Run `npm run dev`.
11. Open `http://localhost:4000/api/health`.

## Endpoints
- `GET /api/health`
- `POST /api/auth/signup` body: `{ "name": "...", "email": "...", "password": "..." }`
- `POST /api/auth/login` body: `{ "email": "...", "password": "..." }`
- `GET /api/auth/me`
- `POST /api/auth/logout`

Use HTTPS in production. Configure frontend and backend origins carefully. Before public launch, add email verification, password reset, CSRF protection appropriate to the deployment, OAuth provider flows and account recovery.
