# non-ghastly chat

Minimal chat UI for the local `/generate` endpoint at `http://127.0.0.1:8000`.

- System prompt, temperature (0.3), and endpoint URL are constants at the top of `app.js`.
- No penalty parameters are sent.

## Run

1. Start the model server (`server.py` — requires `tokenizer`/`model` loaded in its environment).
2. The hosted page calls `127.0.0.1` from the visitor's browser, so chat only
   responds on a machine where `server.py` is running.

## Deploy (Render)

1. Push this repo to GitHub.
2. Render → New → Static Site → connect repo.
3. Build command: (empty). Publish directory: `.`