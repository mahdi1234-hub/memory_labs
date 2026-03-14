"use client";

import { useAuth } from "@/context/AuthContext";
import LoginForm from "@/components/auth/LoginForm";
import ChatLayout from "@/components/chat/ChatLayout";
import { Loader2, Brain } from "lucide-react";

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08080c]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-2xl shadow-violet-500/30 animate-pulse">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
          <p className="text-zinc-600 text-sm">Loading Memory Labs...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return <ChatLayout />;
}
