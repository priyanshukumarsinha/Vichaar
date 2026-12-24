# Load test

Measured on 24 December 2026 with [wrk](https://github.com/wg/wrk).

**Not the live site.** The real backend runs on Cloudflare Workers and reaches its database through Prisma Accelerate. Testing that would use up quota and send traffic to other people's servers. Here the same code ran in one Node.js 22 process, with a local PostgreSQL 17 and 10 database connections. The numbers show which requests are expensive, not how fast the live site is.

**Machine:** a cloud computer with 2 cores (Intel Xeon, 2.1 GHz), 7 GB of memory and Linux 6.18. The API, PostgreSQL and wrk shared the two cores.

**Setup:** 200 published posts of about 8,700 characters, by 20 people. Each line is the middle of three runs of 10 seconds. No request failed.

| Request | Clients at once | Requests a second | Half answered within | 99% answered within |
| --- | --- | --- | --- | --- |
| First page of posts | 10 | 286 | 34 ms | 55 ms |
| | 100 | 284 | 333 ms | 1.5 s |
| Open one post | 10 | 784 | 12 ms | 20 ms |
| | 100 | 771 | 126 ms | 186 ms |
| Comment, on 200 posts | 10 | 283 | 34 ms | 55 ms |
| | 100 | 270 | 354 ms | 588 ms |
| Comment, all on one post | 10 | 216 | 46 ms | 62 ms |
| | 100 | 173 | 538 ms | 960 ms |
| Sign in | 10 | 98 | 96 ms | 164 ms |
| | 100 | 89 | 1.1 s | 1.4 s |

"Ask this blog" was not measured for speed, because most of its time is spent waiting for Gemini.

## What the test found

| Requests sent at the same moment | Before | After |
| --- | --- | --- |
| One person clicks Like 11 times | 6 clicks gave an error | no errors |
| One person asks 60 questions, with a limit of 20 a day | 21 answered | 20 answered |

Both had the same cause: every request checked the old state before any of them had saved its change. An earlier version could also leave a wrong number of comments on a post. Now such changes take turns with a lock in the database (`src/utils/oneAtATime.ts`). Comments, saved posts and the daily picture limit use it too.

Signing in is slow on purpose: hashing a password takes work, so that stolen hashes are hard to guess.
