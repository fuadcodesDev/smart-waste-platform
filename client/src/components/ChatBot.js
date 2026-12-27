"use client";

import { useEffect, useRef, useState } from "react";
import { FaRobot, FaPaperPlane } from "react-icons/fa6";
import { apiFetch } from "@/lib/api";

const MAX_LENGTH = 1000;

const welcome = {
  role: "assistant",
  text: "Hi! I am the EcoCollect assistant. Ask me about waste categories, how recycling works, or how to request a pickup.",
};

const suggestions = [
  "Which category fits old plastic bottles?",
  "How is plastic recycled?",
  "How do I request a pickup?",
  "Give me some tips to reduce waste",
];

export default function ChatBot() {
  const [messages, setMessages] = useState([welcome]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);

  // Scroll down whenever a message arrives
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text) {
    const trimmed = text.trim();

    if (!trimmed || loading) return;

    if (trimmed.length > MAX_LENGTH) {
      setError(`Please keep your message under ${MAX_LENGTH} characters`);
      return;
    }

    const updated = [...messages, { role: "user", text: trimmed }];

    setMessages(updated);
    setInput("");
    setError("");
    setLoading(true);

    try {
      // The welcome message is not part of the real conversation, so it is not sent
      const history = updated.filter((message) => message !== welcome);

      const data = await apiFetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({ messages: history }),
      });

      setMessages([...updated, { role: "assistant", text: data.reply }]);
    } catch (sendError) {
      setError(sendError.message);
    }

    setLoading(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  function clearChat() {
    setMessages([welcome]);
    setError("");
  }

  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body gap-3 p-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <FaRobot className="text-xl text-success" />
            EcoCollect assistant
          </div>
          <button onClick={clearChat} disabled={loading} className="btn btn-ghost btn-xs">
            Clear chat
          </button>
        </div>

        {/* Messages */}
        <div className="h-[55vh] space-y-2 overflow-y-auto rounded-lg bg-base-200 p-3">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`chat ${message.role === "user" ? "chat-end" : "chat-start"}`}
            >
              <div
                className={`chat-bubble whitespace-pre-wrap ${
                  message.role === "user" ? "chat-bubble-success" : ""
                }`}
              >
                {message.text}
              </div>
            </div>
          ))}

          {/* Loading indicator */}
          {loading && (
            <div className="chat chat-start">
              <div className="chat-bubble">
                <span className="loading loading-dots loading-sm"></span>
              </div>
            </div>
          )}

          <div ref={bottomRef}></div>
        </div>

        {/* Suggested questions at the start */}
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => sendMessage(suggestion)}
                disabled={loading}
                className="btn btn-outline btn-xs"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="alert alert-error py-2 text-sm">
            <span>{error}</span>
          </div>
        )}

        {/* Input */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={MAX_LENGTH}
            placeholder="Ask about waste and recycling..."
            className="input input-bordered w-full"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="btn btn-success"
            aria-label="Send message"
          >
            <FaPaperPlane />
          </button>
        </form>
      </div>
    </div>
  );
}