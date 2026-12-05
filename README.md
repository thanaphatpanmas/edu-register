# Edu Register

A course registration system with a web dashboard for administrators and a LINE LIFF app for students.

> **Status** · Academic project · Discontinued

## Tech Stack

TypeScript, Next.js, NestJS, MongoDB, and LINE LIFF.

## Getting Started

Use Node.js 20 and pnpm. Set up a local MongoDB instance. Configure [the API](server/.env.example) in `server/.env` and each web app in its own `.env.local` using the [Admin example](client/.env.example) and [LIFF example](liff/.env.example).

Point `NEXT_PUBLIC_SERVER_URL` in both web apps at the API. Set `NEXT_PUBLIC_LIFF_ID` to your LIFF app ID for the student flow.

Start each component in its own terminal from the repository root.

| Component | Commands | Local address |
| --- | --- | --- |
| Registration API | `cd server`, `pnpm install`, `pnpm start` | Port from `server/.env` |
| Admin dashboard | `cd client`, `pnpm install`, `pnpm start` | `http://localhost:3000` |
| Student LIFF app | `cd liff`, `pnpm install`, `pnpm start` | `http://localhost:4000` |

## Project Structure

- [server/](server/) — Registration API and MongoDB integration.
- [client/](client/) — Admin dashboard.
- [liff/](liff/) — Student-facing LINE LIFF app.
