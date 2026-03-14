"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Brain,
  Plus,
  MessageSquare,
  Trash2,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: { content: string }[];
}

interface ChatSidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export default function ChatSidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  collapsed,
  onToggleCollapse,
}: ChatSidebarProps) {
  const { user, logout } = useAuth();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div
      className={cn(
        "flex flex-col h-full bg-[#0a0a12] border-r border-violet-500/10 transition-all duration-300 ease-in-out relative",
        collapsed ? "w-16" : "w-72"
      )}
    >
      {/* Toggle button */}
      <button
        onClick={onToggleCollapse}
        className="absolute -right-3 top-6 z-50 w-6 h-6 rounded-full bg-[#1a1a2e] border border-violet-500/20 flex items-center justify-center text-violet-400 hover:bg-violet-500/20 transition-colors"
      >
        {collapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </button>

      {/* Logo */}
      <div className="p-4 flex items-center gap-3">
        <div className="relative flex-shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
            <Sparkles className="w-2 h-2 text-white" />
          </div>
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-lg font-bold bg-gradient-to-r from-violet-300 to-indigo-300 bg-clip-text text-transparent truncate">
              Memory Labs
            </h1>
            <p className="text-[10px] text-zinc-600 uppercase tracking-wider">
              Powered by Lyra
            </p>
          </div>
        )}
      </div>

      <div className="px-3 mb-2">
        <Button
          onClick={onNewChat}
          className={cn(
            "bg-gradient-to-r from-violet-600/20 to-indigo-600/20 hover:from-violet-600/30 hover:to-indigo-600/30 border border-violet-500/20 text-violet-300 shadow-none transition-all duration-200",
            collapsed ? "w-10 h-10 p-0" : "w-full justify-start gap-2"
          )}
        >
          <Plus className="w-4 h-4 flex-shrink-0" />
          {!collapsed && "New Chat"}
        </Button>
      </div>

      <Separator className="bg-violet-500/10" />

      {/* Conversations */}
      <ScrollArea className="flex-1 px-2 py-2">
        <div className="space-y-1">
          {conversations.map((conv) => (
            <div
              key={conv.id}
              onMouseEnter={() => setHoveredId(conv.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={cn(
                "group flex items-center gap-2 rounded-lg px-2.5 py-2.5 cursor-pointer transition-all duration-200 relative",
                activeConversationId === conv.id
                  ? "bg-violet-500/10 text-violet-200 border border-violet-500/15"
                  : "text-zinc-400 hover:bg-white/5 hover:text-zinc-300 border border-transparent"
              )}
              onClick={() => onSelectConversation(conv.id)}
            >
              <MessageSquare
                className={cn(
                  "w-4 h-4 flex-shrink-0",
                  activeConversationId === conv.id
                    ? "text-violet-400"
                    : "text-zinc-600"
                )}
              />
              {!collapsed && (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{conv.title}</p>
                    <p className="text-[10px] text-zinc-600">
                      {formatDate(conv.updatedAt)}
                    </p>
                  </div>
                  {hoveredId === conv.id && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteConversation(conv.id);
                      }}
                      className="absolute right-2 p-1 rounded hover:bg-red-500/20 text-zinc-600 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      <Separator className="bg-violet-500/10" />

      {/* User section */}
      <div className="p-3">
        <div
          className={cn(
            "flex items-center gap-2 rounded-lg p-2 text-zinc-400",
            collapsed ? "justify-center" : ""
          )}
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-violet-400" />
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm text-zinc-300 truncate">
                {user?.name || user?.email}
              </p>
              {user?.name && (
                <p className="text-[10px] text-zinc-600 truncate">
                  {user.email}
                </p>
              )}
            </div>
          )}
          {!collapsed && (
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="text-zinc-600 hover:text-red-400 hover:bg-red-500/10 p-1.5 h-auto"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
