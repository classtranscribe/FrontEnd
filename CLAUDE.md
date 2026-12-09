# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ClassTranscribe is a React.js frontend for searchable transcribed video lectures, serving both instructors and students at the University of Illinois.

## Commands

```bash
yarn start          # Vite dev server (port 3000)
yarn build          # Vite production build to /dist
yarn preview        # Serve the production build locally
yarn test           # Run Jest tests
yarn test -- --watch                    # Run tests in watch mode
yarn test -- path/to/file.test.js       # Run single test file
yarn lint           # ESLint check
yarn lint:fix       # Auto-fix lint errors
yarn prettier:fix   # Format code
yarn backend        # Switch backend API URL
```

## Architecture

**Stack**: React 16, Redux Toolkit 2, React Router v6, Vite 7, Jest 29 (jsdom)

`.js` files under `src/` contain JSX; `vite.config.js` has a plugin that compiles them as JSX.

**Directory Structure**:
- `src/screens/` - Page components (lazy-loaded routes)
- `src/components/` - Reusable components (prefixed with "CT", e.g., CTPlayer, CTNavHeader)
- `src/utils/cthttp/` - API layer with entity-based endpoints
- `src/utils/user/` - Authentication and role management
- `src/hooks/` - Custom React hooks
- `src/entities/` - Data models (EPubs, Playlists, UserEvent)

**State Management**:
- Redux slices per screen/feature in `src/screens/*/xxxSlice.js`
- Store configuration in `src/store.js`
- Async thunks registered in `src/model/thunks.js`

**Routing** (`src/App.js`):
- Admin routes: `/admin/*` (requires `user.isAdmin`)
- Instructor routes: `/instructor/*`, `/offering/:id/*`, `/media-settings/:id/*`
- Student/Public: `/`, `/video`, `/search`, `/history`, `/offering/:id`

## Code Conventions

**Imports**: Use absolute imports from `src/`. They're configured in three places that must stay in sync: `jsconfig.json` (editor), `resolve.alias` in `vite.config.js` (build), and `moduleNameMapper` in `package.json` (Jest). A new top-level `src/` directory needs an entry in all three.
```javascript
// Good
import { api } from 'utils/cthttp';
// Avoid
import { api } from '../../../utils/cthttp';
```

**Component Naming**: Custom components use "CT" prefix (CTPlayer, CTMarkdown, CTForm)

**Max Line Length**: 200 characters (ESLint configured)

**Redux Pattern**: Legacy code uses `dispatch({type: "slice/action"})`, newer code uses direct function dispatch

## Key Files

- `src/App.js` - Main routing
- `src/store.js` - Redux store configuration
- `src/utils/env.js` - Environment variables (Auth0, CILogon, API URLs)
- `vite.config.js` - Build configuration
- `config/jest/` - Jest transforms
- `Dockerfile` - Builds with `node:24`, copies `dist/` to `/build` in an `nginx:alpine` image (`nginx.conf`). At container start, `config.template` is run through `envsubst` to produce `/build/config.js` from env vars

## Node Version

v24 (see `.nvmrc`; the Dockerfile uses `node:24`)

## Development Notes

Project documentation and development notes live in the `DEVNOTES/` directory. It's gitignored, so it may not exist in every checkout:
- `TEST-STATUS.md` - Current test suite status and lint results
- `TESTING-PATTERNS.md` - Jest patterns, common pitfalls, and testing tips
- `TODOs.md` - Known code bugs and issues to fix
