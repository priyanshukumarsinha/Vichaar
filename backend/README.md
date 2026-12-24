# Vichaar backend

Setup and deployment are in the [main README](../Readme.md).

## Ask this blog

`POST /api/v1/ask` answers a question from published posts and says which posts it used.

1. **Prepare.** Posts that are new or edited are cut into chunks of up to 1,000 characters. Gemini turns each chunk into 768 numbers (an embedding), which are saved in the `Chunk` table.
2. **Search.** The question becomes an embedding too. PostgreSQL finds the six closest chunks with the pgvector extension.
3. **Answer.** Gemini gets only those six chunks and must name the ones it used. An answer that names none is not shown.

Things to know:

- Posts are prepared when someone asks a question, ten posts at a time. The first question after many new posts is slower and may miss some of them.
- Drafts are never sent to Gemini. The `ReadablePost` view leaves them out.
- Each person can ask 20 questions a day, and everyone together 200. The time of a question is saved for a day, but not its text.
- Published post text and questions are sent to Google's Gemini API.
- Only the first 100,000 characters or so of a post are searched.
- A post can contain false claims or text that tries to steer the AI. The answer can repeat them, so it always links its sources.

### Score it on 20 questions

This asks the real Gemini about the sample posts in `eval/`. It uses its own temporary database and takes about four minutes.

```bash
read -rs GEMINI_API_KEY && export GEMINI_API_KEY   # paste your key, then press Enter
npm run eval
```

The set has 14 ordinary questions, one post that tries to trick the AI and five questions that must not be answered.

## Speed

Measurements on a local copy, and the problems they found, are in [docs/LOAD_TEST.md](docs/LOAD_TEST.md).
