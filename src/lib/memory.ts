import MemoryClient from "mem0ai";

const client = new MemoryClient({
  apiKey: process.env.MEM0_API_KEY || "",
});

export async function addMemory(
  messages: { role: "user" | "assistant"; content: string }[],
  userId: string
) {
  try {
    await client.add(messages, { user_id: userId });
  } catch (error) {
    console.error("Error adding memory:", error);
  }
}

export async function searchMemory(query: string, userId: string) {
  try {
    const results = await client.search(query, {
      api_version: "v2",
      filters: {
        OR: [{ user_id: userId }],
      },
    });
    return results;
  } catch (error) {
    console.error("Error searching memory:", error);
    return [];
  }
}

export { client as memoryClient };
