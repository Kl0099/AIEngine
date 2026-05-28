import ollama from "ollama";

export async function summarizeCodebase(
  query: string,
  context: string
) {
  const prompt = `
You are an expert software architect.

User Question:
${query}

Repository Context:
${context}

Explain:
- architecture
- authentication flow
- important functions
- business logic
- relationships between files

Keep response concise but intelligent.and detailed explaination also take code for detailed explaination
`;

  const response = await ollama.chat({
    model: "qwen2.5-coder:7b",

    messages: [
      {
        role: "system",
        content:
          "You explain repositories like a senior engineer.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return response.message.content;
}