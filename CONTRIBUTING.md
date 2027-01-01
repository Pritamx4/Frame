# Contributing to Frame

Thanks for checking out Frame! Here's everything you need to run the project locally and open clean pull requests.

## Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/Pritamx4/Frame.git
cd Frame
```

### 2. Backend
```bash
cd Backend
npm install
# Create .env with your MongoDB URI, JWT secret, ImageKit keys, and FRONTEND_URL
npm run dev
```

### 3. Frontend
```bash
cd Frontend
npm install
npm run dev
```

## Workflow & Branching

Direct pushes to `main` are protected. All changes go through pull requests:

1. Create a branch from `main` using a descriptive prefix:
   - `feat/<short-name>` — new features
   - `fix/<short-name>` — bug fixes
   - `refactor/<short-name>` — code cleanup with no behavior change
   - `chore/<short-name>` — config, CI, dependencies, tooling
   - `docs/<short-name>` — documentation updates
2. Make focused commits using **Conventional Commits** (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`).
3. Open a PR targeting `main` and fill out the PR template (link the issue with `Closes #<number>`).
4. Make sure all automated CI checks pass before merging with **Squash and merge**.

## Checks Run in CI

Before opening a PR, you can run the same checks CI runs:

**Frontend (`Frontend/`):**
```bash
npm run format:check
npm run lint
npm run build
```

**Backend (`Backend/`):**
```bash
npm run format:check
node --check server.js
```

To auto-format files with Prettier, run `npm run format` in `Frontend/` or `Backend/`.

## Code Conventions

- **Formatting:** Enforced by root `.prettierrc.json` (`LF` line endings, 2 spaces, double quotes, semicolons).
- **Line endings:** Normalized via `.gitattributes` and `.editorconfig`.
- **Secrets:** Never commit `.env` files, tokens, or credentials.
