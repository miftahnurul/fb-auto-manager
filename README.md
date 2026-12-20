# FB Auto Manager — Public Portfolio Edition

A full-stack content planning dashboard for managing Facebook Page content: drafts, scheduling, quote-card generation, reply templates, activity logs, and settings.

> **Safety note:** This public edition intentionally excludes browser automation, Facebook cookie/password collection, saved sessions, local databases, uploads, and screenshots. The integration adapter is disabled. A production version should use an official, approved Meta API flow rather than automating a personal Facebook account.

## Features

- Dashboard with content, reply, scheduler, and activity summaries
- Content bank and draft management
- Scheduled post queue with automatic time-slot spacing
- Quote-card preview and generation
- Reply-template settings with a one-reply-per-sender rule in the data model
- Activity logs and application settings
- SQLite persistence with an Express API
- React + Vite + Tailwind CSS frontend

## Tech stack

- React, Vite, React Router, Tailwind CSS
- Node.js and Express
- SQLite
- node-cron

## Architecture

```text
React dashboard
      |
      v
Express API ---- SQLite
      |
      v
Scheduler ---- disabled integration adapter
                    |
                    v
        official approved Meta API (production)
```

## Run locally

```bash
npm install
npm run server
```

In another terminal:

```bash
npm run dev
```

Copy `.env.example` to `.env` for local configuration. Never commit a real API key, session file, database, or upload.

## What was removed for publication

The original private prototype experimented with Playwright-based account automation. For security and platform-policy reasons, this repository does **not** include:

- Facebook cookies, passwords, or saved browser sessions
- Playwright login, posting, or message-reply automation
- Local SQLite data
- Uploaded avatars or generated quote images
- Test screenshots or scratch scripts
- `node_modules` or production build output

The disabled adapter in `server/automation/disabledAdapter.js` marks the boundary where an official Meta API integration would be implemented.

## Project context

This project was built as a personal full-stack learning project and is published in a sanitized form as part of my development portfolio.
