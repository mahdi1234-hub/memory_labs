import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.CEREBRAS_API_KEY,
  baseURL: "https://api.cerebras.ai/v1",
});

export async function getChatCompletion(
  messages: { role: "system" | "user" | "assistant"; content: string }[]
) {
  const response = await client.chat.completions.create({
    model: "llama-3.1-8b",
    messages,
    max_tokens: 2048,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content || "";
}

export { client as cerebrasClient };
