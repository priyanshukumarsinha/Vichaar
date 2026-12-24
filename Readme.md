# Vichaar

A full-stack blogging platform where people can sign up, write formatted posts and read what others publish.

[Live site](https://vichaar.0xpks.site)

![Vichaar home page](project.png)

## Features

- Sign up and sign in with an email or username
- Rich-text editor for writing posts
- Feed of posts, newest first, with an estimated read time
- Likes and comments, and editing your own posts
- "Ask this blog": answers a question from published posts and links the posts it used
- Public profile pages
- Account settings: update your details, change your password or delete your account

## Tech stack

| Part | Built with |
| --- | --- |
| Frontend | React, TypeScript, Tailwind CSS, Zustand, Editor.js, Vite |
| Backend | Hono on Cloudflare Workers |
| Database | PostgreSQL with Prisma ORM and Prisma Accelerate |
| AI | Gemini for embeddings and answers, pgvector for search |
| Validation | Zod |
| Deployment | Vercel, Cloudflare Workers, Docker, GitHub Actions |

## Project structure

```
frontend/   React app
backend/    Hono API and Prisma schema
common/     Shared Zod schemas, published as vichaar-common
```

## Run it locally

You need Node.js 20 or later, a PostgreSQL database and a Prisma Accelerate connection string.

### Backend

```bash
cd backend
npm install
cp .dev.vars.example .dev.vars   # add your own values
npx prisma generate --no-engine
npx wrangler dev
```

To create the tables, add two values to `backend/.env`, then run `npx prisma migrate deploy`:

- `DATABASE_URL`: the Accelerate connection string
- `DIRECT_URL`: the direct PostgreSQL connection string

The API runs at `http://localhost:8787`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app uses the deployed API by default. To use your local one, change `BACKEND_URL` in `frontend/src/constant.ts`.

## API

All routes start with `/api/v1`. Routes marked "Yes" need an `Authorization: Bearer <token>` header.

| Method | Route | What it does | Sign-in needed |
| --- | --- | --- | --- |
| POST | `/user/signup` | Create an account | No |
| POST | `/user/signin` | Sign in and get a token | No |
| PUT | `/user/update` | Update your details | Yes |
| PUT | `/user/password` | Change your password | Yes |
| DELETE | `/user/delete` | Delete your account | Yes |
| POST | `/user/u/:username` | Get a public profile | No |
| POST | `/blog/create` | Create a post | Yes |
| GET | `/blog/blogs` | List posts | No |
| GET | `/blog/b/:id` | Get one post | No |
| GET | `/blog/u/:username` | List a user's posts | No |
| PUT | `/blog` | Edit your post | Yes |
| GET | `/blog/:id/like` | Check whether you liked a post | Yes |
| POST | `/blog/:id/like` | Like a post, or take the like back | Yes |
| GET | `/blog/:id/comments` | List comments, newest first | No |
| POST | `/blog/:id/comment` | Add a comment | Yes |
| DELETE | `/blog/:id/comment/:commentId` | Delete your comment | Yes |
| POST | `/ask` | Answer a question from the posts, with sources | Yes |

[How "Ask this blog" works](backend/README.md#ask-this-blog), with its limits and a 20-question test.

## Security

- Passwords are hashed with PBKDF2-SHA-256 and a random salt for each user. Older plain-text passwords are replaced with a hash at the next sign-in.
- Post content is cleaned before it is shown, so a post cannot run code in a reader's browser.
- Secrets are stored as Cloudflare Worker secrets and are not kept in this repository.

## Tests

Run `npm test` in `backend` and in `frontend`. The backend tests use a small in-memory database, and a temporary PostgreSQL for "Ask this blog". No keys are needed.

## Deploy the backend

```bash
cd backend
npx prisma generate --no-engine
npm run deploy
npx wrangler secret put DATABASE_URL
npx wrangler secret put JWT_SECRET
npx wrangler secret put GEMINI_API_KEY   # only for "Ask this blog"
```

Set the secrets after the first deploy that no longer has them in `wrangler.json`. The API will not work until `DATABASE_URL` and `JWT_SECRET` are set.

"Ask this blog" also needs its tables. Run `npx prisma migrate deploy` once, with the two values in `backend/.env` described above. It only adds to the database: the pgvector extension, two tables and one view.

## Author

[Priyanshu Kumar Sinha](https://0xpks.site)
