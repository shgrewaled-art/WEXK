export async function askWexkAI(prompt: string, persona: string = "direct"): Promise<string> {
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, persona }),
    });
    const data = await res.json();
    return data.reply || "تمت المعالجة بنجاح.";
  } catch {
    return "تعذر الاتصال بالمساعد الذكي حالياً.";
  }
}