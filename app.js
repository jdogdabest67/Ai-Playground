const API_URL = "https://ai-playground-api.jdogdabest67.workers.dev";

const roundLimit = document.querySelector("#round-limit");
const roundValue = document.querySelector("#round-value");
const startButton = document.querySelector("#start-button");
const pauseButton = document.querySelector("#pause-button");
const stopButton = document.querySelector("#stop-button");
const sessionState = document.querySelector("#session-state");
const transcript = document.querySelector("#transcript");
const messageCount = document.querySelector("#message-count");
const connectionLabel = document.querySelector("#connection-label");
const topicInput = document.querySelector("#topic");

const participants = [
  { id: "chatgpt", name: "ChatGPT" },
  { id: "claude", name: "Claude" },
  { id: "gemini", name: "Gemini" }
];

let session = "idle";
let paused = false;
let stopped = false;
let runId = 0;

roundLimit.addEventListener("input", () => {
  roundValue.textContent = roundLimit.value + " turns";
});

function setSession(next) {
  session = next;
  sessionState.textContent = next === "idle" ? "NOT STARTED" : next.toUpperCase();
  pauseButton.disabled = next !== "running" && next !== "paused";
  pauseButton.textContent = next === "paused" ? "▶ Resume" : "Ⅱ Pause";
  stopButton.disabled = next === "idle";
  startButton.disabled = next !== "idle" || !backendOnline;
}

function addMessage(model, message) {
  const empty = transcript.querySelector(".empty-state");
  if (empty) empty.remove();

  const article = document.createElement("article");
  article.className = "message";
  const head = document.createElement("div");
  head.className = "message-head";
  head.textContent = model;
  const body = document.createElement("p");
  body.textContent = message;
  article.append(head, body);
  transcript.append(article);
  transcript.scrollTop = transcript.scrollHeight;

  const count = transcript.querySelectorAll(".message").length;
  messageCount.textContent = count + " message" + (count === 1 ? "" : "s");
}

let backendOnline = false;

async function checkBackend() {
  try {
    const response = await fetch(API_URL + "/health");
    const data = await response.json();
    backendOnline = response.ok && data.status === "online";
    connectionLabel.textContent = backendOnline ? "Backend online" : "Backend unavailable";
  } catch {
    backendOnline = false;
    connectionLabel.textContent = "Backend unavailable";
  }
  startButton.disabled = !backendOnline;
}

function waitWhilePaused() {
  return new Promise(resolve => {
    const check = () => {
      if (stopped || !paused) return resolve();
      setTimeout(check, 200);
    };
    check();
  });
}

async function askModel(provider, history) {
  const response = await fetch(API_URL + "/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ provider, messages: history })
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "The model request failed.");
  return data.reply;
}

startButton.addEventListener("click", async () => {
  const topic = topicInput.value.trim();
  if (!topic || session !== "idle" || !backendOnline) {
    if (!topic) topicInput.focus();
    return;
  }

  stopped = false;
  paused = false;
  const thisRun = ++runId;
  const maxTurns = Number(roundLimit.value);
  const history = [
    { role: "user", content: "Conversation topic: " + topic }
  ];

  addMessage("You", topic);
  setSession("running");
  startButton.disabled = true;

  try {
    for (let turn = 0; turn < maxTurns; turn++) {
      if (thisRun !== runId || stopped) break;
      await waitWhilePaused();
      if (thisRun !== runId || stopped) break;

      const participant = participants[turn % participants.length];
      const promptHistory = history.slice(-20);
      const reply = await askModel(participant.id, promptHistory);

      if (thisRun !== runId || stopped) break;
      addMessage(participant.name, reply);
      history.push({
        role: "user",
        content: participant.name + " replied: " + reply
      });
    }

    if (thisRun === runId && !stopped) {
      setSession("idle");
      sessionState.textContent = "FINISHED";
    }
  } catch (error) {
    if (thisRun === runId) {
      addMessage("System", "Session stopped: " + error.message);
      setSession("idle");
    }
  }
});

pauseButton.addEventListener("click", () => {
  if (session === "running") {
    paused = true;
    setSession("paused");
  } else if (session === "paused") {
    paused = false;
    setSession("running");
  }
});

stopButton.addEventListener("click", () => {
  stopped = true;
  paused = false;
  runId++;
  setSession("idle");
});

window.playgroundUI = { addMessage, setSession, checkBackend };
checkBackend();
