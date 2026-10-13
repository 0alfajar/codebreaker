import { buildSystemMessage } from "../prompts.js";

const API_KEY = import.meta.env.VITE_LLM_API_KEY;
const BASE_URL = (import.meta.env.VITE_LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
const MODEL = import.meta.env.VITE_LLM_MODEL || "gpt-4o-mini";

export const DEMO_MODE = !API_KEY;

function extractJSON(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (_) {}
  const match = text.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      return JSON.parse(match[0]);
    } catch (_) {}
  }
  return null;
}

function sanitize(str) {
  return String(str || "").replace(/[<>]/g, "").trim().slice(0, 300);
}

export async function askTutor({ character, mode, transcript }) {
  if (DEMO_MODE) return mockTutor({ mode, transcript });

  const messages = [
    { role: "system", content: buildSystemMessage(character, mode) },
    ...transcript.map((m) => ({ role: m.role, content: m.content }))
  ];

  try {
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.7,
        response_format: { type: "json_object" }
      })
    });

    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content;
    const parsed = extractJSON(raw);
    if (!parsed) throw new Error("bad JSON");
    return normalize(parsed, mode);
  } catch (err) {
    console.warn("LLM call failed, falling back to mock:", err.message);
    return mockTutor({ mode, transcript });
  }
}

function normalize(parsed, mode) {
  const base = { reaction: sanitize(parsed.reaction) || "Hmm, okay!", question: sanitize(parsed.question) };
  if (mode === "grade") {
    const score = Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0)));
    const gaps = Array.isArray(parsed.gaps)
      ? parsed.gaps.map(sanitize).filter(Boolean).slice(0, 3)
      : [];
    return { ...base, score, gaps };
  }
  return base;
}

function mockTutor({ mode, transcript }) {
  const studentTurns = transcript.filter((m) => m.role === "user").length;
  const last = [...transcript].reverse().find((m) => m.role === "user")?.content || "";
  const words = last.split(/\s+/).filter(Boolean).length;

  if (mode === "grade") {
    const score = Math.max(35, Math.min(95, 40 + Math.min(words, 60)));
    return {
      reaction: "Thanks for teaching me — I learned a lot from how you explained it!",
      score,
      gaps: [
        "You could connect it to a real-life example.",
        "You could define the key word more simply."
      ]
    };
  }

  const questions = [
    "Okay, but why does that happen exactly?",
    "Wait — what does that word mean? Can you say it more simply?",
    "Hmm, can you give me an example so I can picture it?"
  ];
  return {
    reaction: studentTurns > 1 ? "Ohh, I think I'm getting it!" : "Interesting, I hadn't thought of that!",
    question: questions[Math.min(studentTurns - 1, questions.length - 1)]
  };
}
