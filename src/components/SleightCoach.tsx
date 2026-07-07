import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, X, MessageSquare, Flame, HelpCircle } from "lucide-react";
import { CoachMessage } from "../types";

interface SleightCoachProps {
  onClose: () => void;
}

const PRESET_PROMPTS = [
  "How can I make my Double Lift look natural?",
  "Suggest a self-working card trick with high impact",
  "How do I practice the Elmsley Count?",
  "Give me ideas for a card transposition story"
];

export default function SleightCoach({ onClose }: SleightCoachProps) {
  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      role: "model",
      parts: [
        {
          text: "Greetings, initiate. I am your Sleight Coach. Ask me how to perfect a pass, structure a routine, or practice misdirection. What secrets are you working on today?"
        }
      ]
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: CoachMessage = {
      role: "user",
      parts: [{ text }]
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const historyToSend = messages.map((m) => ({
        role: m.role,
        parts: m.parts
      }));

      const response = await fetch("/api/gemini/coach-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: historyToSend
        })
      });

      if (!response.ok) {
        throw new Error("Sleight Coach backend went dark.");
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          parts: [{ text: data.text }]
        }
      ]);
    } catch (error: any) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          parts: [{ text: `⚠️ Error: Could not connect to Sleight Coach. Please verify your GEMINI_API_KEY. Details: ${error.message}` }]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-800 text-slate-100 shadow-2xl relative w-full lg:w-96 text-sm">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-amber-500/10 text-amber-500 rounded-lg">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-base">Sleight Coach</h3>
            <p className="text-xs text-slate-400">AI Magic Advisor</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          title="Close Sleight Coach"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((msg, index) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={index}
              className={`flex flex-col max-w-[85%] ${
                isUser ? "ml-auto items-end" : "mr-auto items-start"
              }`}
            >
              <span className="text-[10px] text-slate-500 mb-1 px-1">
                {isUser ? "You" : "Sleight Coach"}
              </span>
              <div
                className={`p-3 rounded-lg leading-relaxed ${
                  isUser
                    ? "bg-amber-600 text-white rounded-tr-none"
                    : "bg-slate-800/80 text-slate-200 border border-slate-700 rounded-tl-none"
                }`}
                style={{ whiteSpace: "pre-wrap" }}
              >
                {msg.parts[0].text}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex flex-col max-w-[85%] mr-auto items-start">
            <span className="text-[10px] text-slate-505 mb-1 px-1">Sleight Coach</span>
            <div className="p-3 bg-slate-800/50 border border-slate-700 rounded-lg rounded-tl-none text-slate-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce"></span>
              <span className="text-xs italic select-none">Reading the hand...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Presets Grid */}
      {messages.length === 1 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-slate-500 font-medium mb-2 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" /> Quick suggestions:
          </p>
          <div className="flex flex-col gap-1.5">
            {PRESET_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p)}
                className="text-left text-xs bg-slate-800 hover:bg-slate-755 border border-slate-700/60 p-2 rounded-md transition-all text-slate-300 hover:text-white"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(input);
        }}
        className="p-3 border-t border-slate-800 bg-slate-950 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a sleight or trick question..."
          className="flex-1 bg-slate-900 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded px-3 py-2 text-slate-200 text-xs outline-none"
        />
        <button
          type="submit"
          className="p-2 bg-amber-600 hover:bg-amber-500 text-slate-950 rounded transition-colors flex items-center justify-center cursor-pointer"
          title="Send message"
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </form>
    </div>
  );
}
