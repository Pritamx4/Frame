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
- Full-screen **Post Lightbox** with **Download** (Blob fetch, respects creator privacy), **Share** (copies `/post/:postId`), and keyboard `Escape` support.
- Dedicated public **`/post/:postId`** detail page for direct sharing and deep-linking (shows private lock screen when restricted).
- Owner-only **Edit Caption** modal & **Delete** menu (desktop popover + mobile bottom sheet).
- Live caption filtering + **debounced global creator search** (`250ms` + `AbortController`, hides own profile when signed in).
- Upload flow with drag/click preview, file-type (`JPG`, `PNG`, `WEBP`) & `5 MB` validation.

### 👤 Creator Profiles, Follows & Notifications
- Clean root-level profile URLs (`/:username`) with legacy `/profile/:username` redirect support.
- **Pinterest-style 3-column mobile** & auto-adjustable desktop masonry post grid.
- Editable **avatar**, **banner**, **nickname**, **bio**, **location**, and up to **3 skills** stored on ImageKit.
- **Follow / Unfollow** system with live counts, **Followers / Following modal** (with inline **Remove** & **Following** toggles on your own profile), and **Private Follow Requests** (`Requested` → Accept/Decline, auto-accepted if switching private → public).
- Dedicated **`/notifications`** screen with pinned **Follow Requests**, **Activity** feed (`follow`, `follow_accepted`), unread badge dot/count, **Mark read**, and **Clear**.

### 🔐 Authentication & Security
- Short-lived **JWT access tokens** + hashed **rotating refresh-token sessions** (`httpOnly` cookies + MongoDB session store) + `optionalJWT` for public/owner-aware routes.
- Instant **`tokenVersion`** revocation middleware — changing your password or clicking **Log out other devices** invalidates all other sessions immediately (`0ms`).
- **`helmet`** security HTTP headers + **`express-rate-limit`** (global `/api`, strict `/api/auth`, dedicated `/api/profiles/search`).
- Strict **Origin/CSRF validation** on unsafe HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`).
- Internal field stripping (`imageFileId` & `__v` omitted from API responses) and shared Instagram-style **username validation** (`3–20` chars, reserved route blocklist).
- Full account lifecycle: update username/email, change password, or permanently delete account with password confirmation.

### ⚙️ Settings & Appearance
- Focused full-screen `/settings` workspace with pinned desktop sidebar & native grouped mobile menu.
- **Privacy** controls (`Private Account`, `Allow Downloads`, `Show Location`) backed by MongoDB & enforced server-side.
- **Notification Preferences** grouped into **Push Notifications** (real DB toggles) & **Email Notifications** (coming soon).
- Built-in **Dark / Light / System** theme switcher powered by Tailwind v4 `@theme` CSS tokens with pre-render FOUC prevention (`System` default + live OS listener).
- Route-level **React `lazy()` + `Suspense`** code splitting, **GSAP** loading/empty-state illustrations, and **Lucide React** icons.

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
| **Backend** | Node.js (ESM), Express `5.2`, `cors`, `cookie-parser`, `dotenv`, `helmet`, `express-rate-limit` |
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
│       ├── controllers/      # auth, user, profile, privacy, search, follow, notification, post
│       ├── db/               # MongoDB connection
│       ├── middleware/       # auth (verifyJWT/optionalJWT), rateLimit, upload (multer)
│       ├── models/           # user, profile, post, session, follow, notification
│       ├── routes/           # auth, user, profile, notification, post
│       ├── services/         # ImageKit storage service
│       └── utils/            # pagination, validateUsername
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
│       ├── screens/          # Feed, UserProfile, PostDetail, Notifications, CreatePost, Auth, Settings, NotFound
│       └── components/       # auth, create-post, drawers, illustrations, navigation, posts, profile, search, settings, ui
│
├── docs/
│   ├── banner.svg
│   └── screenshots/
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
| `GET` | `/api/profiles/me` | JWT | Get authenticated user's profile (counts & prefs) |
| `PATCH` | `/api/profiles/me` | JWT | Update nickname, bio, location & skills (max 3) |
| `PATCH` | `/api/profiles/me/privacy` | JWT | Update `isPrivate`, `allowDownloads`, `showLocation` |
| `PUT` | `/api/profiles/me/avatar` | JWT | Upload / replace avatar image |
| `DELETE` | `/api/profiles/me/avatar` | JWT | Reset avatar to default |
| `PUT` | `/api/profiles/me/banner` | JWT | Upload / replace banner image |
| `DELETE` | `/api/profiles/me/banner` | JWT | Reset banner to default |
| `GET` | `/api/profiles/me/posts` | JWT | List authenticated user's posts (`?page=&limit=`) |
| `GET` | `/api/profiles/me/follow-requests` | JWT | List pending follow requests |
| `PATCH` | `/api/profiles/me/follow-requests/:username` | JWT | Accept or decline a follow request |
| `DELETE` | `/api/profiles/me/followers/:username` | JWT | Remove a follower from your account |
| `GET` | `/api/profiles/search` | Optional JWT | Search creators by username/nickname (`?q=&limit=`) |
| `GET` | `/api/profiles/:username` | Optional JWT | Get a creator's public profile |
| `GET` | `/api/profiles/:username/posts` | Optional JWT | List a creator's public posts (`?page=&limit=`) |
| `POST` | `/api/profiles/:username/follow` | JWT | Follow/unfollow (or request/cancel on private accounts) |
| `GET` | `/api/profiles/:username/followers` | Optional JWT | List a creator's followers |
| `GET` | `/api/profiles/:username/following` | Optional JWT | List accounts a creator follows |

</details>

<details>
<summary><b>Notifications — <code>/api/notifications</code></b></summary>

| Method | Endpoint | Auth | Description |
| --- | --- | :---: | --- |
| `GET` | `/api/notifications` | JWT | Pending follow requests + activity feed + unread counts |
| `PATCH` | `/api/notifications/read-all` | JWT | Mark all activity notifications as read |
| `PATCH` | `/api/notifications/preferences` | JWT | Update `newFollowers`, `followAccepted`, `showBadge` |
| `DELETE` | `/api/notifications` | JWT | Clear all activity notifications |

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

- [x] Global user search dropdown (`GET /api/profiles/search?q=`)
- [x] Follow / unfollow system, followers/following modal & private follow requests
- [x] Privacy settings (`Private Account`, `Allow Downloads`, `Show Location`)
- [x] Notifications feed, unread badge & push preferences
- [x] Rate limiting (`express-rate-limit`), security headers (`helmet`) & route code splitting
- [ ] Post likes & saved shots (`Bookmarks` tab)
- [ ] Comments on posts
- [ ] Email notification digests

---

## 👨‍💻 Author

**Pritam Singh** — [@Pritamx4](https://github.com/Pritamx4)

<div align="center">
  <br />
  <sub>If you like Frame, consider giving it a ⭐ on GitHub!</sub>
</div>
