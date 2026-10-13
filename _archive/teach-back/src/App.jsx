import { useEffect, useMemo, useRef, useState } from "react";
import { askTutor, DEMO_MODE } from "./lib/llm.js";
import { CHARACTERS, TOPIC_IDEAS, openerMessage } from "./prompts.js";

const MIN_ROUNDS = 3;

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export default function App() {
  const [screen, setScreen] = useState("home"); // home | game | result
  const [topic, setTopic] = useState("");
  const [character, setCharacter] = useState(CHARACTERS[0]);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [result, setResult] = useState(null);
  const [stats, setStats] = useState(() => load("tb_stats", { played: 0, best: 0, streak: 0 }));

  const chatRef = useRef(null);
  const studentTurns = useMemo(() => messages.filter((m) => m.role === "user").length, [messages]);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, thinking]);

  function start() {
    const t = topic.trim();
    if (!t) return;
    setMessages([{ role: "assistant", content: openerMessage(character, t) }]);
    setDraft("");
    setResult(null);
    setScreen("game");
  }

  async function submit() {
    const text = draft.trim();
    if (!text || thinking) return;
    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setDraft("");

    const isFinal = nextMessages.filter((m) => m.role === "user").length >= MIN_ROUNDS;
    setThinking(true);
    const mode = isFinal ? "grade" : "probe";

    const transcript = nextMessages.map(({ role, content }) => ({ role, content }));
    const reply = await askTutor({ character, mode, transcript });
    setThinking(false);

    if (mode === "grade") {
      const updated = {
        played: stats.played + 1,
        best: Math.max(stats.best, reply.score || 0),
        streak: stats.streak + 1
      };
      setStats(updated);
      save("tb_stats", updated);
      setResult(reply);
      setScreen("result");
    } else {
      const content = `${reply.reaction}\n\n${reply.question}`;
      setMessages([...nextMessages, { role: "assistant", content }]);
    }
  }

  function reset(newTopic) {
    if (newTopic) {
      setTopic("");
      setScreen("home");
    } else {
      start();
    }
  }

  const canFinish = studentTurns >= MIN_ROUNDS;

  return (
    <div className="app">
      <div className="topbar">
        <div className="brand">
          Teach<span>Back</span>
        </div>
        <div className={`badge ${DEMO_MODE ? "demo" : ""}`}>
          {DEMO_MODE ? "DEMO MODE (no API key)" : "LIVE"}
        </div>
      </div>

      {screen === "home" && (
        <div className="card">
          <h1>Teach it to learn it.</h1>
          <p className="sub">
            Pick any topic and explain it to your AI buddy. They'll act curious, ask questions, and
            then score how clearly you taught it. The best way to understand something is to teach it.
          </p>

          <h2>What do you want to teach?</h2>
          <input
            className="topic"
            placeholder="e.g. How volcanoes erupt"
            value={topic}
            maxLength={80}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && start()}
          />
          <div className="chips">
            {TOPIC_IDEAS.map((t) => (
              <div key={t} className="chip" onClick={() => setTopic(t)}>
                {t}
              </div>
            ))}
          </div>

          <h2>Pick your buddy</h2>
          <div className="characters">
            {CHARACTERS.map((c) => (
              <div
                key={c.id}
                className={`char ${character.id === c.id ? "active" : ""}`}
                onClick={() => setCharacter(c)}
              >
                <div className="emoji">{c.emoji}</div>
                <div className="name">{c.name}</div>
                <div className="blurb">{c.blurb}</div>
              </div>
            ))}
          </div>

          <button className="primary" disabled={!topic.trim()} onClick={start}>
            Start teaching →
          </button>
          <div className="streak" style={{ marginTop: 12 }}>
            Sessions played: {stats.played} · Best score: {stats.best}
          </div>
        </div>
      )}

      {screen === "game" && (
        <>
          <div className="card gamehead">
            <div>
              <div className="topic-tag">Teaching: {topic}</div>
              <div className="topic-tag">
                {character.emoji} {character.name}
              </div>
            </div>
            <div className="pips">
              {Array.from({ length: MIN_ROUNDS }).map((_, i) => (
                <div key={i} className={`pip ${i < studentTurns ? "on" : ""}`} />
              ))}
            </div>
          </div>

          <div className="card chat" ref={chatRef}>
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.role === "assistant" ? "ai" : "me"}`}>
                <div className="who">{m.role === "assistant" ? character.name : "You"}</div>
                {m.content.split("\n").map((line, j) => (
                  <div key={j}>{line}</div>
                ))}
              </div>
            ))}
            {thinking && <div className="typing">{character.name} is thinking…</div>}
          </div>

          <div className="inputbar">
            <textarea
              placeholder={
                canFinish ? "Keep going, or finish to see your score…" : "Explain it in your own words…"
              }
              value={draft}
              maxLength={600}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
            />
            <button disabled={!draft.trim() || thinking} onClick={submit}>
              {canFinish ? "Finish" : "Send"}
            </button>
          </div>
        </>
      )}

      {screen === "result" && result && (
        <div className="card">
          <div className="score-wrap">
            <h1>Clarity score</h1>
            <div className="score-ring" style={{ "--p": result.score }}>
              <div className="score-inner">{result.score}</div>
            </div>
            <p className="sub">{result.reaction}</p>
          </div>

          {result.gaps?.length > 0 && (
            <div className="gaps">
              <div className="lbl">To teach even better next time</div>
              <ul>
                {result.gaps.map((g, i) => (
                  <li key={i}>{g}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="row" style={{ marginTop: 14 }}>
            <button className="ghost" onClick={() => reset(false)}>
              Try this topic again
            </button>
            <button className="primary" style={{ width: "auto", flex: 1 }} onClick={() => reset(true)}>
              New topic →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
