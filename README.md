# CharityFlow (CISC 3171 MVP)

React + Vite + Vitest. Zakat engine lives in `src/engine/`.

    npm install
    npm test        # engine tests
    npm run dev     # local site
    npm run build   # production build into dist/
    npm start       # Express server: serves dist/ and the /api routes

The server needs a `.env` file for prices, accounts and reminders; copy
`.env.example` and ask the team for the values. Never commit `.env`.

## Status
- MVP (milestones M0 to M7) is done and live on Render, served from `/`.
- 251 automated tests; the Zakat engine's 20 test cases were confirmed by
  Mufti Ahmad.
- Next work (exports, organizations) is listed in `PROJECT.md`.
