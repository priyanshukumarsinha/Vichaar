# Vichaar

A full-stack blogging platform where people can sign up, write formatted posts, read what others publish and ask questions that are answered from the posts.

[Live site](https://vichaar-rose.vercel.app)

![Vichaar home page](project.png)

> **Version 1.** New ideas go into [Repeat](https://github.com/priyanshukumarsinha/Repeat), the next version, which is in progress.

## Features

- **Write:** headings, lists, checklists, tables, pictures and a cover. Unsaved text survives a closed tab, and drafts stay private until you publish.
- **Read:** a feed that loads page by page, topics, public profiles, likes and comments. Reading needs no account.
- **Find:** search by title, subtitle, topic or author, and save posts for later.
- **Ask this blog:** answers a question from published posts and links the posts it used.
- **Your account:** change your details or password, or delete the account with everything in it.
- Works on phones and laptops, and can be installed from the browser.

## Tech stack

| Part | Built with |
| --- | --- |
| Frontend | React, TypeScript, Tailwind CSS, Zustand, Editor.js, Vite |
| Backend | Hono on Cloudflare Workers, Zod |
| Database | PostgreSQL with Prisma ORM and Prisma Accelerate |
| AI | Gemini for embeddings and answers, pgvector for search |
| Tests | Vitest, with a real PostgreSQL (PGlite) for the backend |
| Deployment | Vercel, Cloudflare Workers, GitHub Actions, Docker |

## Try it on your computer

You need Node.js 22 or later. No keys or database are needed.

```bash
cd backend
npm install
npm run demo        # the API with sample posts, forgotten when it stops
```

In a second terminal:

```bash
cd frontend
npm install
echo "VITE_BACKEND_URL=http://localhost:8787/api/v1" > .env.local
npm run dev
```

Sign in as `demo` with the password `demo123`. Only "Ask this blog" needs a `GEMINI_API_KEY`.

Without `.env.local`, the site uses the live API.

### Use your own database

```bash
cd backend
cp .dev.vars.example .dev.vars   # add your own values
npx prisma generate --no-engine
npm run dev
```

To create the tables, put two values in `backend/.env`, then run `npx prisma migrate deploy`:

- `DATABASE_URL`: the Prisma Accelerate connection string
- `DIRECT_URL`: the direct PostgreSQL connection string

## API

All routes start with `/api/v1`. Routes marked "Yes" need an `Authorization: Bearer <token>` header. Lists return ten posts, and `?page=2` gets the next ten.

| Method | Route | What it does | Sign-in needed |
| --- | --- | --- | --- |
| POST | `/user/signup` | Create an account | No |
| POST | `/user/signin` | Sign in with an email or username | No |
| PUT | `/user/update` | Update your details | Yes |
| PUT | `/user/password` | Change your password | Yes |
| DELETE | `/user/delete` | Delete your account and everything in it | Yes |
| GET | `/user/u/:username` | Get a public profile | No |
| GET | `/blog/blogs` | List posts. `?q=` searches, `?tag=` picks a topic. | No |
| GET | `/blog/u/:username` | List a user's posts | No |
| GET | `/blog/drafts` | List your drafts | Yes |
| GET | `/blog/bookmarks` | List the posts you saved | Yes |
| GET | `/blog/bookmarks/ids` | Only the ids of those posts | Yes |
| GET | `/blog/b/:id` | Get one post. A draft opens only for its author. | No |
| POST | `/blog/create` | Create a post or a draft | Yes |
| PUT | `/blog` | Edit, publish or unpublish your post | Yes |
| DELETE | `/blog/:id` | Delete your post | Yes |
| GET, POST | `/blog/:id/like` | Check, add or take back your like | Yes |
| POST | `/blog/:id/bookmark` | Save a post, or remove it | Yes |
| GET | `/blog/:id/comments` | List comments, newest first | No |
| POST | `/blog/:id/comment` | Add a comment | Yes |
| DELETE | `/blog/:id/comment/:commentId` | Delete your comment | Yes |
| POST | `/image` | Save a picture. The body is the file. | Yes |
| GET | `/image/:id` | Get a picture | No |
| POST | `/ask` | Answer a question from the posts, with sources | Yes |

[How "Ask this blog" works](backend/README.md#ask-this-blog), with its limits and a 20-question test.

## Security

- Passwords are hashed with PBKDF2-SHA-256 and a random salt for each user. Older plain-text passwords are replaced with a hash at the next sign-in.
- A sign-in lasts 30 days. A wrong password and an unknown name get the same answer.
- Post content is cleaned before it is shown, so a post cannot run code in a reader's browser.
- Uploads are checked by their first bytes. SVG is refused, because it can contain code.
- Secrets are stored as Cloudflare Worker secrets and are not kept in this repository.

## Tests

Run `npm test` in `backend` and in `frontend`. No keys are needed. GitHub runs them, with the build and the code check, on every pull request.

**Load test:** 20 connections for 10 seconds on the feed gave about 600 requests a second, with half answered within 31 ms and 99% within 60 ms. This was the demo API with six posts on a two-core machine. It says nothing about the speed of the live site.

## Deploy

Update the database first. The changes only add to it, apart from removing repeated likes, so the old version keeps working meanwhile.

```bash
cd backend
npm ci
npx prisma generate --no-engine
npx prisma migrate status            # shows what is waiting
npx prisma migrate deploy
npm run deploy
npx wrangler secret put DATABASE_URL
npx wrangler secret put JWT_SECRET
npx wrangler secret put GEMINI_API_KEY   # only for "Ask this blog"
```

The secrets are needed only the first time. Vercel publishes the site when `main` changes, so merge after the backend works.

## Limits

- There is no "forgot password" email. An account without its password cannot be opened.
- Search looks at titles, subtitles, topics and authors, not at the full text. "Ask this blog" does read the text.
- Pictures are kept in the database, at up to 500 KB each after the browser shrinks them. GIFs lose their movement.
- Nothing slows down repeated password guesses yet, apart from Cloudflare's own protection.

## Authors

[Priyanshu Kumar Sinha](https://priyanshukumarsinha.vercel.app), with [Sneha R](https://github.com/SnehaR17) and Harshith, who worked on the profile and settings pages.
