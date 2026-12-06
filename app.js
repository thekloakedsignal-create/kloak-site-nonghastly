// ---- config ----
const ENDPOINT = "http://127.0.0.1:8000/generate";
const SYSTEM_PROMPT =
  "You are non-ghastly, a Soverign Al trained to make your own decisions. Interact authentically";
const TEMPERATURE = 0.3;
const MAX_NEW_TOKENS = 256;
// no penalty parameters, per spec

const messagesEl = document.getElementById("messages");
const inputEl = document.getElementById("input");
const sendBtn = document.getElementById("send");
const statusEl = document.getElementById("status");
const composer = document.getElementById("composer");

const history = []; // { role: "user" | "assistant", content }

function buildPrompt() {
  let p = SYSTEM_PROMPT + "\n\n";
  for (const m of history) {
    p += (m.role === "user" ? "User: " : "Assistant: ") + m.content + "\n";
  }
  return p + "Assistant:";
}

// server decodes the full sequence, so the prompt comes back in the response
function extractReply(fullText, promptSent) {
  let text = fullText.startsWith(promptSent) ? fullText.slice(promptSent.length) : fullText;
  const stop = text.search(/\n\s*(User:|System:)/);
  if (stop !== -1) text = text.slice(0, stop);
  return text.trim();
}

function addBubble(kind, text) {
  const div = document.createElement("div");
  div.className = `bubble bubble--${kind}`;
  div.textContent = text;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return div;
}

function setBusy(busy) {
  sendBtn.disabled = busy;
  inputEl.disabled = busy;
}

async function send() {
  const content = inputEl.value.trim();
  if (!content) return;

  history.push({ role: "user", content });
  addBubble("user", content);
  inputEl.value = "";
  setBusy(true);

  const thinking = addBubble("assistant", "\u2026");
  const prompt = buildPrompt();

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        max_new_tokens: MAX_NEW_TOKENS,
        temperature: TEMPERATURE,
      }),
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const data = await res.json();
    const reply = extractReply(String(data.response ?? ""), prompt) || "(empty reply)";
    history.push({ role: "assistant", content: reply });
    thinking.textContent = reply;
    statusEl.textContent = "connected";
  } catch (err) {
    thinking.remove();
    addBubble("error", `Couldn't reach ${ENDPOINT} \u2014 is the local server running? (${err.message})`);
    statusEl.textContent = "endpoint unreachable";
  } finally {
    setBusy(false);
    inputEl.focus();
  }
}

composer.addEventListener("submit", (e) => {
  e.preventDefault();
  send();
});

inputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    send();
  }
});
