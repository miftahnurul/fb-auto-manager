# Architecture and Safety Boundary

## Included

- React dashboard for content, schedules, reply templates, logs, and settings
- Express REST API
- SQLite data model for posts, content bank, reply settings, replied users, logs, and settings
- Scheduler state machine and quote-card generation utilities
- Unit and API integration test code

## Excluded

- Browser automation against Facebook
- Cookie or password collection
- Saved sessions and local databases
- Uploads, screenshots, and scratch test scripts
- Build output and installed dependencies

## Production direction

Publishing and messaging should be implemented through Meta's official APIs, with the required app review, permissions, access-token handling, and Page-level authorization. The public adapter is disabled by design.
