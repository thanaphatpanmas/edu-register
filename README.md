# Edu Register

A student course registration system with an admin dashboard and a LINE LIFF app.

**Project context:** Academic project. No longer in active development.

## Tech Stack

TypeScript, Next.js, NestJS, MongoDB, and LINE LIFF.

## Getting Started

Each component has its own `.env.example` and pnpm lockfile. Set up and start the [API](server/README.md) first, then configure the [admin dashboard](client/README.md) and [LINE LIFF app](liff/README.md) to use it.

In a separate terminal for each component, run the following from that component's directory:

```bash
pnpm install
pnpm start:watch
```

## Project Structure

- [client/](client/) — Admin dashboard.
- [liff/](liff/) — Student-facing LINE LIFF app.
- [server/](server/) — Registration API and MongoDB integration.
