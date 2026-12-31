<div align="center">

<img src="./docs/banner.svg" alt="Frame — Minimal Visual Archive" width="100%" />

<br />

[![Live Demo](https://img.shields.io/badge/Live_Demo-frame--v6ho.onrender.com-0A0A0A?style=for-the-badge&logo=render&logoColor=00F0FF)](https://frame-v6ho.onrender.com/)
[![React](https://img.shields.io/badge/React-19-111111?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-111111?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com)
[![Express](https://img.shields.io/badge/Express-5-111111?style=for-the-badge&logo=express&logoColor=EDEDED)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-111111?style=for-the-badge&logo=mongodb&logoColor=47A248)](https://www.mongodb.com)
[![ImageKit](https://img.shields.io/badge/Media-ImageKit-111111?style=for-the-badge&logo=cloudinary&logoColor=00F0FF)](https://imagekit.io)

<p align="center">
  <a href="#-features">Features</a> ·
  <a href="#-screenshots">Screenshots</a> ·
  <a href="#-auth--security-flow">Architecture</a> ·
  <a href="#-api-reference">API</a> ·
  <a href="#-local-setup">Setup</a> ·
  <a href="#-deployment">Deployment</a>
</p>

</div>

---

## ✨ About

**Frame** is a full-stack photography & visual archive built with **React 19, Vite 8, Tailwind CSS v4, Express 5, MongoDB**, and **ImageKit**. Designed around a distraction-free photo-first interface, it pairs a crisp **dark / light / system** theme engine with production-style **JWT + rotating refresh-session authentication**.

- 🌐 **Live App:** https://frame-v6ho.onrender.com/
- 📦 **Repository:** https://github.com/Pritamx4/Frame

---

## 🚀 Features

### 🖼️ Visual Feed & Posts
- Responsive **2-column mobile masonry** and **dense desktop bento grid** with natural aspect-ratio sizing.
- Pure-photo cards by default; hover on desktop reveals the clickable creator chip and caption overlay.
- Full-screen **Post Lightbox** with **Download** (Blob fetch), **Share** (copies `/post/:postId`), and keyboard `Escape` support.
- Dedicated public **`/post/:postId`** detail page for direct sharing and deep-linking.
- Owner-only **Edit Caption** modal & **Delete** menu (desktop popover + mobile bottom sheet).
- Live client-side search across captions and creator usernames.
- Upload flow with drag/click preview, file-type (`JPG`, `PNG`, `WEBP`) & `5 MB` validation.

### 👤 Creator Profiles & Media
- Clean root-level profile URLs (`/:username`) with legacy `/profile/:username` redirect support.
- **Pinterest-style 3-column mobile** & auto-adjustable desktop masonry post grid.
- Editable **avatar**, **banner**, **nickname**, **bio**, **location**, and up to **3 skills** stored on ImageKit.
- Reset avatar or banner back to default images anytime via the shared photo action sheet/modal.

### 🔐 Authentication & Security
- Short-lived **JWT access tokens** + hashed **rotating refresh-token sessions** (`httpOnly` cookies + MongoDB session store).
- Instant **`tokenVersion`** revocation middleware — changing your password or clicking **Log out other devices** invalidates all other sessions immediately (`0ms`).
- Strict **Origin/CSRF validation** on unsafe HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`).
- Instagram-style shared **username validation** (`3–20` chars, lowercase, numbers, `.`, `_`, reserved route blocklist) on both frontend & backend.
- Full account lifecycle: update username/email, change password, or permanently delete account with password confirmation.

### ⚙️ Settings & Appearance
- Focused full-screen `/settings` workspace with pinned desktop sidebar & native grouped mobile menu.
- Built-in **Dark / Light / System** theme switcher powered by Tailwind v4 `@theme` CSS tokens.
- Pre-render `<head>` script prevents flash-of-wrong-theme (FOUC) on reload, defaulting to **`System`** with live OS theme change tracking.
- Smooth micro-animations with **GSAP** (loading aperture shutter & interactive empty-state illustrations) and **Lucide React** icons.

---

## 📸 Screenshots

<table width="100%">
  <tr>
    <td align="center" width="50%"><b>Explore Feed · Desktop</b></td>
    <td align="center" width="50%"><b>Post Lightbox</b></td>
  </tr>
  <tr>
    <td><img src="./docs/screenshots/feed.png" alt="Frame Explore Feed on Desktop" width="100%" /></td>
    <td><img src="./docs/screenshots/lightbox.png" alt="Frame Full-screen Post Lightbox" width="100%" /></td>
  </tr>
  <tr>
    <td align="center"><b>Creator Profile</b></td>
    <td align="center"><b>Settings &amp; Appearance</b></td>
  </tr>
  <tr>
    <td><img src="./docs/screenshots/profile.png" alt="Frame Creator Profile Page" width="100%" /></td>
    <td><img src="./docs/screenshots/settings.png" alt="Frame Settings and Theme Switcher" width="100%" /></td>
  </tr>
  <tr>
    <td align="center"><b>Sign In &amp; Register</b></td>
    <td align="center"><b>Mobile Feed</b></td>
  </tr>
  <tr>
    <td valign="middle"><img src="./docs/screenshots/auth.png" alt="Frame Sign In Screen" width="100%" /></td>
    <td align="center"><img src="./docs/screenshots/mobile.png" alt="Frame Mobile Responsive Feed" width="42%" /></td>
  </tr>
</table>

---

## 🔒 Auth & Security Flow

```mermaid
sequenceDiagram
    participant C as React Client
    participant A as Express API
    participant DB as MongoDB

    C->>A: POST /api/auth/login
    A->>DB: Verify bcrypt password & create hashed refresh session
    A-->>C: Set httpOnly cookies (accessToken + refreshToken) + tokenVersion

    C->>A: Protected Request (/api/profiles/me, /api/posts...)
    A->>DB: verifyJWT checks tokenVersion === user.tokenVersion
    A-->>C: 200 OK

    Note over C,DB: Password Change or "Log out other devices"
    C->>A: PATCH /api/users/me/password or POST /api/auth/logout-all
    A->>DB: Bump user.tokenVersion & revoke other refresh sessions
    A-->>C: Issue fresh accessToken for current device only
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React `19.2`, Vite `8.2`, Tailwind CSS `4.3` (`@tailwindcss/vite`), React Router `7.18` |
| **UI & Motion** | `lucide-react` `1.96`, `gsap` `3.15`, `Instrument Sans`, `Space Grotesk`, `JetBrains Mono`, `Manufacturing Consent` |
| **HTTP Client** | `axios` `1.19` |
| **Backend** | Node.js (ESM), Express `5.2`, `cors`, `cookie-parser`, `dotenv` |
| **Database** | MongoDB with Mongoose `9.9` |
| **Auth & Security** | `jsonwebtoken` `9.0`, `bcrypt` `6.0`, `tokenVersion` revocation, hashed refresh sessions |
| **Media Storage** | `multer` `2.2` + `@imagekit/nodejs` `7.10` |
| **Tooling** | ESLint `10`, Prettier `3.10` |

---

## 📁 Project Structure

```text
Frame/
├── Backend/
│   ├── server.js
│   ├── .env.example
│   └── src/
│       ├── app.js
│       ├── constants/        # defaultImages, reservedUsernames
│       ├── controllers/      # auth, user, profile, post
│       ├── db/               # MongoDB connection
│       ├── middleware/       # auth (verifyJWT), upload (multer)
│       ├── models/           # user, profile, post, session
│       ├── routes/           # auth, user, profile, post
│       ├── services/         # ImageKit storage service
│       └── utils/            # validateUsername
│
├── Frontend/
│   ├── index.html            # Pre-render theme bootstrap
│   ├── vite.config.js        # Dev /api proxy & LAN host
│   ├── .env.example
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css         # Tailwind v4 @theme dark/light tokens
│       ├── config/api.js
│       ├── hooks/usePostActions.js
│       ├── utils/            # theme.js, validateUsername.js
│       ├── screens/          # Feed, UserProfile, PostDetail, CreatePost, Auth, Settings, NotFound
│       └── components/       # auth, create-post, drawers, illustrations, navigation, posts, profile, search, settings, ui
│
├── docs/
│   └── banner.svg
├── render.yaml               # Render static site blueprint & SPA rewrite
└── README.md
```

---

## ⚙️ Local Setup

### Prerequisites
- **Node.js** `18+`
- **MongoDB** URI (Atlas or local)
- **ImageKit** account (for image uploads)

### 1. Clone the repository

```bash
git clone https://github.com/Pritamx4/Frame.git
cd Frame
```

### 2. Backend setup

```bash
cd Backend
npm install
cp .env.example .env
```

Fill in `Backend/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
JWT_SECRET=your_jwt_secret_key
FRONTEND_URL=http://localhost:5173
```

Start the API server:

```bash
npm run dev   # development (nodemon)
# or
npm start     # production
```

### 3. Frontend setup

Open a second terminal:

```bash
cd Frontend
npm install
cp .env.example .env
```

Check `Frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Start the Vite dev server:

```bash
npm run dev
```

Useful frontend scripts:

```bash
npm run build         # production bundle
npm run lint          # ESLint check
npm run format        # Prettier format
```

---

## 🔌 API Reference

Base URL: `http://localhost:5000` (health checks: `GET /` and `GET /health`)

<details open>
<summary><b>Auth — <code>/api/auth</code></b></summary>

| Method | Endpoint | Auth | Description |
| --- | --- | :---: | --- |
| `POST` | `/api/auth/register` | Public | Register a new account (username, email, password ≥ 8) |
| `POST` | `/api/auth/login` | Public | Authenticate with username/email & password |
| `POST` | `/api/auth/refresh` | Cookie | Rotate refresh session & issue new access token |
| `POST` | `/api/auth/logout` | Cookie | Revoke current refresh session |
| `POST` | `/api/auth/logout-all` | JWT | Revoke all other signed-in devices instantly |

</details>

<details>
<summary><b>User Account — <code>/api/users</code></b></summary>

| Method | Endpoint | Auth | Description |
| --- | --- | :---: | --- |
| `PATCH` | `/api/users/me` | JWT | Update username or email |
| `PATCH` | `/api/users/me/password` | JWT | Change password & revoke other sessions |
| `DELETE` | `/api/users/me` | JWT | Permanently delete account, profile & posts |

</details>

<details>
<summary><b>Profiles — <code>/api/profiles</code></b></summary>

| Method | Endpoint | Auth | Description |
| --- | --- | :---: | --- |
| `GET` | `/api/profiles/me` | JWT | Get authenticated user's profile |
| `PATCH` | `/api/profiles/me` | JWT | Update nickname, bio, location & skills (max 3) |
| `PUT` | `/api/profiles/me/avatar` | JWT | Upload / replace avatar image |
| `DELETE` | `/api/profiles/me/avatar` | JWT | Reset avatar to default |
| `PUT` | `/api/profiles/me/banner` | JWT | Upload / replace banner image |
| `DELETE` | `/api/profiles/me/banner` | JWT | Reset banner to default |
| `GET` | `/api/profiles/me/posts` | JWT | List authenticated user's posts (`?page=&limit=`) |
| `GET` | `/api/profiles/:username` | Public | Get a creator's public profile |
| `GET` | `/api/profiles/:username/posts` | Public | List a creator's public posts (`?page=&limit=`) |

</details>

<details>
<summary><b>Posts — <code>/api/posts</code></b></summary>

| Method | Endpoint | Auth | Description |
| --- | --- | :---: | --- |
| `GET` | `/api/posts` | Public | List community feed (`?page=&limit=`) |
| `GET` | `/api/posts/:postId` | Public | Get a single post by ID |
| `POST` | `/api/posts` | JWT | Upload a new post (`multipart/form-data`) |
| `PATCH` | `/api/posts/:postId` | JWT | Update own post caption |
| `DELETE` | `/api/posts/:postId` | JWT | Delete own post |

</details>

---

## 🌐 Deployment

### Render (Frontend Static Site)
This repo includes [`render.yaml`](./render.yaml) configured for `Frontend/`:
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **SPA Rewrite:** `/*` → `/index.html` *(Action: **Rewrite**, not Redirect — ensures deep links like `/:username` and `/post/:postId` work on reload).*

### Backend Environment Notes
- Set `NODE_ENV=production` and include your deployed frontend origin inside `FRONTEND_URL` (comma-separated if multiple) so CORS and Origin checks allow mutations cleanly.

---

## 🗺️ Roadmap

- [ ] Global user search dropdown (`GET /api/profiles/search?q=`)
- [ ] Follow / unfollow system & follower counts
- [ ] Privacy settings (`Privacy` tab)
- [ ] Notifications tab
- [ ] Rate limiting (`express-rate-limit`) & security headers (`helmet`)

---

## 👨‍💻 Author

**Pritam Singh** — [@Pritamx4](https://github.com/Pritamx4)

<div align="center">
  <br />
  <sub>If you like Frame, consider giving it a ⭐ on GitHub!</sub>
</div>
