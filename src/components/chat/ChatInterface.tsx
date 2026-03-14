"use client";

import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar } from "@/components/ui/avatar";
import {
  Send,
  Brain,
  User,
  Sparkles,
  Loader2,
  Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

interface Message {
  id: string;
  role: string;
  content: string;
  createdAt: string;
}

interface ChatInterfaceProps {
  conversationId: string | null;
  messages: Message[];
  onSendMessage: (message: string) => Promise<void>;
  loading: boolean;
}

function formatMessageContent(content: string) {
  // Simple markdown-like formatting
  const parts = content.split(/(```[\s\S]*?```|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);

  return parts.map((part, i) => {
    if (part.startsWith("```") && part.endsWith("```")) {
      const code = part.slice(3, -3).replace(/^\w+\n/, "");
      return (
        <pre
          key={i}
          className="bg-[#0a0a12] border border-violet-500/10 rounded-lg p-3 my-2 overflow-x-auto text-sm"
        >
          <code className="text-violet-300">{code}</code>
        </pre>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="bg-violet-500/10 text-violet-300 px-1.5 py-0.5 rounded text-sm"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-zinc-200">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={i} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function ChatInterface({
  conversationId,
  messages,
  onSendMessage,
  loading,
}: ChatInterfaceProps) {
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const msg = input.trim();
    setInput("");
    await onSendMessage(msg);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  if (!conversationId && messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#08080c] px-4">
        <div className="text-center space-y-6 max-w-lg">
          <div className="relative inline-block">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-2xl shadow-violet-500/30 mx-auto">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center animate-bounce">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-violet-300 via-purple-300 to-indigo-300 bg-clip-text text-transparent">
              Hello, {user?.name || user?.email?.split("@")[0]}!
            </h2>
            <p className="text-zinc-500 mt-3 text-lg">
              I&apos;m Lyra, your AI assistant with memory. I remember our conversations to provide personalized help.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8">
            {[
              { icon: "💡", text: "What can you help me with?" },
              { icon: "🧠", text: "Do you remember me?" },
              { icon: "📝", text: "Help me write something" },
              { icon: "🔍", text: "Explain a complex topic" },
            ].map((suggestion) => (
              <button
                key={suggestion.text}
                onClick={() => {
                  setInput(suggestion.text);
                  textareaRef.current?.focus();
                }}
                className="flex items-center gap-3 p-4 rounded-xl bg-[#0d0d14] border border-violet-500/10 text-zinc-400 hover:text-zinc-200 hover:border-violet-500/25 hover:bg-violet-500/5 transition-all duration-200 text-left text-sm"
              >
                <span className="text-lg">{suggestion.icon}</span>
                {suggestion.text}
              </button>
            ))}
          </div>
        </div>

        {/* Input area for new chat */}
        <div className="w-full max-w-2xl mt-8">
          <form onSubmit={handleSubmit}>
            <div className="relative">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Send a message to Lyra..."
                className="w-full resize-none bg-[#0d0d14] border-violet-500/15 text-zinc-200 placeholder:text-zinc-600 focus:border-violet-500/30 focus:ring-violet-500/10 rounded-xl pr-14 min-h-[52px] max-h-[200px] py-3.5 px-4"
                rows={1}
              />
              <Button
                type="submit"
                disabled={!input.trim() || loading}
                className="absolute right-2 bottom-2 h-9 w-9 p-0 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-30 rounded-lg shadow-lg shadow-violet-500/20"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#08080c]">
      {/* Messages */}
      <ScrollArea className="flex-1 px-4" ref={scrollRef}>
        <div className="max-w-3xl mx-auto py-6 space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300",
                msg.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {msg.role === "assistant" && (
                <Avatar className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-white" />
                </Avatar>
              )}
              <div
                className={cn(
                  "max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  msg.role === "user"
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/10"
                    : "bg-[#0d0d14] border border-violet-500/10 text-zinc-300"
                )}
              >
                {msg.role === "assistant"
                  ? formatMessageContent(msg.content)
                  : msg.content}
              </div>
              {msg.role === "user" && (
                <Avatar className="w-8 h-8 rounded-lg bg-gradient-to-br from-zinc-700 to-zinc-800 flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-4 h-4 text-zinc-300" />
                </Avatar>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 justify-start animate-in fade-in duration-300">
              <Avatar className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-4 h-4 text-white" />
              </Avatar>
              <div className="bg-[#0d0d14] border border-violet-500/10 rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2 text-violet-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Lyra is thinking...</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input area */}
      <div className="border-t border-violet-500/10 bg-[#08080c] px-4 py-4">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit}>
            <div className="relative">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Send a message to Lyra..."
                className="w-full resize-none bg-[#0d0d14] border-violet-500/15 text-zinc-200 placeholder:text-zinc-600 focus:border-violet-500/30 focus:ring-violet-500/10 rounded-xl pr-14 min-h-[52px] max-h-[200px] py-3.5 px-4"
                rows={1}
              />
              <Button
                type="submit"
                disabled={!input.trim() || loading}
                className="absolute right-2 bottom-2 h-9 w-9 p-0 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-30 rounded-lg shadow-lg shadow-violet-500/20"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </form>
          <p className="text-[10px] text-zinc-700 text-center mt-2">
            Lyra uses mem0 to remember your conversations across sessions
          </p>
        </div>
      </div>
    </div>
  );
}
