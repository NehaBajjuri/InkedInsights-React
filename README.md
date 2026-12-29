
# Inked Insights - Blog Website

## Overview

Inked Insights is a fully functional blog website where users can create, manage, and explore blogs on various topics. This platform provides an intuitive and seamless experience for content creators and readers alike, with a clean UI and a robust backend to support user interactions.

---

## Features

- **Create Blogs**: Users can write and publish their own blogs with ease.
- **Explore Blogs**: Browse blogs by categories, tags, or recent posts.
- **User Authentication**: Secure sign-up and login functionality.
- **Engage**: Like posts, comment on them, and save drafts before publishing.
- **AI Writing Assistant** (Claude): Draft a post from your notes, polish your writing, and get title, tag and category suggestions.
- **AI for Readers**: One-click post summaries and "Ask AI about this post" Q&A, answered only from the post itself.
- **Responsive Design**: Accessible on all devices - mobile, tablet, and desktop.
- **Dynamic UI**: Powered by React for a fast and interactive user experience.

---

## Tech Stack

### Frontend:

- **React.js**: Dynamic and responsive user interface.
- **CSS**: Styling for a modern and clean design.

### Backend:

- **Node.js**: Server-side environment.
- **Express.js**: Framework for API development.
- **MongoDB**: Database for storing blog data and user details.

---

## Installation

Requirements: Node.js 18+ and a MongoDB database (local, or a free MongoDB Atlas cluster).

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/NehaBajjuri/InkedInsights-React.git
   cd InkedInsights-React
   npm run install:all
   ```

2. Create `server/.env` from the example and fill it in:

   ```bash
   cp server/.env.example server/.env
   ```

   | Variable | Description |
   | --- | --- |
   | `MONGO_URI` | MongoDB connection string (Atlas `mongodb+srv://...` for production) |
   | `JWT_SECRET` | Long random string (32+ characters required in production) |
   | `JWT_EXPIRES_IN` | Token lifetime, default `7d` |
   | `PORT` | API port, default `5000` |
   | `CLIENT_URL` | Comma-separated frontend origins allowed by CORS |
   | `SERVE_CLIENT` | `true` to serve `client/build` from the API (single-host deploy) |
   | `ANTHROPIC_API_KEY` | Optional. Claude API key; turns on the AI features. Without it they're hidden and everything else works |
   | `AI_MODEL` | Optional. Claude model, default `claude-opus-5-5` |

3. Run in development (two terminals):

   ```bash
   npm run dev:server   # API on http://localhost:5000
   npm run dev:client   # React on http://localhost:3000 (proxies /api to :5000)
   ```

---

## Deployment

**Render (quickest):** in Render choose New > Blueprint and pick this repository. `render.yaml` sets everything up and generates `JWT_SECRET`; you only enter `MONGO_URI` (a MongoDB Atlas connection string). Add `ANTHROPIC_API_KEY` in the dashboard to turn on the AI features.

**Option A, one host (Render, Railway, etc.):** use build command `npm run install:all && npm run build` and start command `npm start`. Set `NODE_ENV=production`, `SERVE_CLIENT=true`, `MONGO_URI` and `JWT_SECRET`.

**Option B, separate hosts:** deploy `server/` as a Node service (`npm start`) with `CLIENT_URL=https://your-frontend.app`. Deploy `client/` as a static site (Vercel and Netlify both work) with `REACT_APP_API_URL=https://your-api.app/api`, and add an SPA rewrite so every route serves `index.html`.

Health check: `GET /api/health` returns 200 when the database is connected.

---

## API

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | | `{ name, email, password }` returns `{ token, user }` |
| POST | `/api/auth/login` | | `{ email, password }` returns `{ token, user }` |
| GET | `/api/auth/me` | yes | Current user |
| GET | `/api/posts` | | Query: `page`, `limit`, `category`, `search`, `author`, `sort=latest\|popular` |
| GET | `/api/posts/categories` | | Category names with post counts |
| GET | `/api/posts/trending` | | Most viewed posts |
| GET | `/api/posts/mine` | yes | Your posts, including drafts |
| GET | `/api/posts/:id` | | One post |
| POST | `/api/posts/:id/view` | | Record a view |
| POST | `/api/posts` | yes | `{ title, content, category, image, tags, isPublished }` |
| PUT | `/api/posts/:id` | owner | Update a post |
| DELETE | `/api/posts/:id` | owner | Delete a post and its comments |
| POST | `/api/posts/:id/like` | yes | Toggle your like, returns `{ liked, likeCount }` |
| GET | `/api/posts/:id/comments` | | List comments |
| POST | `/api/posts/:id/comments` | yes | `{ content }` |
| DELETE | `/api/posts/:id/comments/:commentId` | comment or post author | Delete a comment |
| PUT | `/api/auth/me` | yes | Update `{ name, bio }` |
| GET | `/api/ai/status` | | `{ enabled }`: whether AI features are configured |
| POST | `/api/ai/assist` | yes | `{ action: "draft" \| "improve" \| "suggest", title, content, notes, category, instruction }` |
| GET | `/api/posts/:id/summary` | | AI summary (generated once, then cached until the post changes) |
| POST | `/api/posts/:id/ask` | | `{ question }` returns an AI answer based only on the post |

AI endpoints are rate-limited to 30 requests per 15 minutes per client.

Send the token as `Authorization: Bearer <token>`.

---

## Folder Structure

```plaintext
InkedInsights-React/
├── client/                 # React frontend (CRA)
│   └── src/
│       ├── api.js          # axios instance (base URL, auth header)
│       ├── context/        # AuthContext
│       ├── hooks/          # useApi data-fetching hook
│       └── components/     # Header, Footer, Sidebar, posts, auth pages
├── server/                 # Express + MongoDB API
│   ├── config/             # env validation, DB connection
│   ├── middleware/         # auth, error handling
│   ├── models/             # User, Post
│   ├── routes/             # /api/auth, /api/posts
│   ├── app.js              # Express app
│   └── server.js           # entry point
└── package.json            # root helper scripts
```

---

## Contributing

Contributions are welcome! To contribute:

1. Fork the repository.
2. Create a new branch (`git checkout -b feature-name`).
3. Commit your changes (`git commit -m 'Add some feature'`).
4. Push to the branch (`git push origin feature-name`).
5. Open a Pull Request.

---

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.

---

## Contact

For any queries or suggestions, feel free to contact:

- **Name**: Neha Bajjuri
- **GitHub**: [NehaBajjuri](https://github.com/NehaBajjuri)
- **Email**: [nehabajjuri244@gmail.com](nehabajjuri244@gmail.com)

---

Happy Blogging! ✉️

