# UstaHub

Production-ready monorepo scaffold for the UstaHub marketplace platform.

## Stack

- `apps/mobile`: Expo + React Native + TypeScript
- `apps/web`: Next.js + TypeScript
- `backend`: Express + Prisma + PostgreSQL + Socket.IO-ready server setup
- `packages/i18n`: shared locale metadata and starter translations
- `database`: local PostgreSQL container setup

## Getting started

1. Copy `.env.example` to `.env`.
2. Start PostgreSQL from `database/docker-compose.yml`.
3. Run `pnpm install`.
4. Run `pnpm --filter @ustahub/backend prisma:generate`.
5. Start apps with the root scripts.

