import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getChatCompletion } from "@/lib/cerebras";
import { addMemory, searchMemory } from "@/lib/memory";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { message, conversationId } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    let convId = conversationId;

    if (!convId) {
      const conversation = await prisma.conversation.create({
        data: {
          title: message.slice(0, 50) + (message.length > 50 ? "..." : ""),
          userId: user.id,
        },
      });
      convId = conversation.id;
    }

    const conversation = await prisma.conversation.findFirst({
      where: { id: convId, userId: user.id },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          take: 20,
        },
      },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 }
      );
    }

    await prisma.message.create({
      data: {
        role: "user",
        content: message,
        conversationId: convId,
      },
    });

    // Search memory for relevant context about this user
    let memoryContext = "";
    try {
      const memories = await searchMemory(message, user.id);
      if (memories && Array.isArray(memories) && memories.length > 0) {
        const memoryTexts = memories
          .slice(0, 5)
          .map((m: { memory?: string }) => m.memory)
          .filter(Boolean);
        if (memoryTexts.length > 0) {
          memoryContext = `\n\nRelevant memories about this user:\n${memoryTexts.join("\n")}`;
        }
      }
    } catch (err) {
      console.error("Memory search error:", err);
    }

    const previousMessages = conversation.messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    const systemPrompt = `You are Lyra, an intelligent and empathetic AI assistant created by Memory Labs. You have a warm, thoughtful personality and excellent memory. You remember details about each user from previous conversations and use this context to provide personalized, helpful responses.

Key traits:
- Warm and approachable but professional
- Excellent at remembering user preferences, details, and past conversations
- Proactive in recalling relevant information from memory
- Clear and concise in your responses
- Knowledgeable across many domains${memoryContext}`;

    const chatMessages: { role: "system" | "user" | "assistant"; content: string }[] = [
      { role: "system", content: systemPrompt },
      ...previousMessages,
      { role: "user", content: message },
    ];

    const assistantResponse = await getChatCompletion(chatMessages);

    await prisma.message.create({
      data: {
        role: "assistant",
        content: assistantResponse,
        conversationId: convId,
      },
    });

    // Update conversation title if it's the first message
    if (conversation.messages.length === 0) {
      await prisma.conversation.update({
        where: { id: convId },
        data: {
          title: message.slice(0, 50) + (message.length > 50 ? "..." : ""),
        },
      });
    }

    // Store the conversation in mem0 for future recall
    try {
      await addMemory(
        [
          { role: "user", content: message },
          { role: "assistant", content: assistantResponse },
        ],
        user.id
      );
    } catch (err) {
      console.error("Memory add error:", err);
    }

    return NextResponse.json({
      response: assistantResponse,
      conversationId: convId,
    });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: "Failed to process chat message" },
      { status: 500 }
    );
  }
}
