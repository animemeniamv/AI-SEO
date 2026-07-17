export async function getAiSuggestions(seoData: any): Promise<string> {
  const response = await fetch("/api/ai", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      seoData,
    }),
  });

  const responseText = await response.text();

  let data;

  try {
    data = JSON.parse(responseText);
  } catch {
    throw new Error(responseText);
  }

  if (!response.ok) {
    throw new Error(data.message || "AI API Error");
  }

  if (!data.success) {
    throw new Error(data.message || "AI Suggestions Failed");
  }

  return data.aiSuggestions;
}