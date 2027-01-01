import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt, persona, mediaBase64, mediaMimeType } = await req.json();
    const apiKey = (process.env.GEMINI_API_KEY || "").trim();

    if (!apiKey) {
      return NextResponse.json({
        reply: "يرجى التأكد من وضع مفتاح GEMINI_API_KEY في ملف .env.local.",
      });
    }

    const cleanPrompt = (prompt || "").trim();

    // 1. إذا طلب المستخدم إنشاء/توليد صورة بالذكاء الاصطناعي
    const isImageGenRequest =
      /(انشئ|أنشئ|اصنع|صمم|ارسم|توليد|ولد)\s*(لي\s*)?(صورة|صوره|شعار|لوجو|تصميم)/i.test(cleanPrompt) ||
      /(generate|create|draw|design|make)\s*(an?\s*)?(image|photo|picture|logo|illustration)/i.test(cleanPrompt);

    if (isImageGenRequest && !mediaBase64) {
      const encodedPrompt = encodeURIComponent(cleanPrompt);
      const generatedImageUrl = `https://pollinations.ai{encodedPrompt}?width=768&height=768&nologo=true&seed=${Date.now()}`;
      const isEnglish = /^[a-zA-Z0-9\s.,?!'"-]+$/.test(cleanPrompt);
      return NextResponse.json({
        reply: isEnglish
          ? "Here is the custom image generated for your request. You can view or download it directly below."
          : "تفضل، تم تصميم وتوليد الصورة المطلوبة بدقة عالية. يمكنك معاينتها أو تحميلها مباشرة من الأسفل.",
        generatedImage: generatedImageUrl,
      });
    }

    // 2. تعليمات الذكاء الشامل: الرد بنفس لغة المستخدم (إنجليزي/عربي) بتفصيل غني وبدون رموز نجمية
    const systemInstruction =
      persona === "strict"
        ? "You are a deeply knowledgeable, practical AI Co-Founder on the WEXK platform. Always respond in the exact same language the user writes in (English if they write in English, Arabic if they write in Arabic). Provide thorough, detailed, step-by-step actionable answers. Never use raw markdown asterisks (**) or hashtags (#)."
        : "You are a highly capable, thorough AI Co-Founder and tutor on the WEXK platform. Always detect the user's language (English, Arabic, etc.) and respond fluently in that exact language. Give rich, comprehensive, well-structured answers with clear explanations and practical examples—never give overly brief one-line replies unless asked. Never output raw markdown symbols like ** or ###.";

    const userParts: any[] = [];
    if (mediaBase64 && mediaMimeType && mediaBase64.length < 4_500_000) {
      userParts.push({
        inlineData: {
          mimeType: mediaMimeType,
          data: mediaBase64,
        },
      });
    }
    userParts.push({
      text: cleanPrompt || "Analyze this attached media thoroughly and explain every detail clearly.",
    });

    const aiStudioHost = ["generativelanguage", "googleapis", "com"].join(".");
    const endpoint = `https://${aiStudioHost}/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: "user", parts: userParts }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({
        reply: `Google AI Notice: ${data?.error?.message || "Please verify your VPN connection on the host machine."}`,
      });
    }

    const rawReply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Request processed successfully.";

    // تنظيف الرد بالكامل من رموز النجمات وعلامات الشباك المزعجة
    const formattedReply = rawReply
      .replace(/\*\*/g, "")
      .replace(/^\s*#{1,6}\s*/gm, "")
      .replace(/^\s*\*\s+/gm, "• ");

    // 3. إذا طلب المستخدم إنشاء ملف قابل للتحميل (كود، مستند، خطة، ملف نصي)
    const isFileGenRequest =
      /(انشئ|أنشئ|اكتب|اصنع|جهز)\s*(لي\s*)?(ملف|مستند|كود|تقرير)/i.test(cleanPrompt) ||
      /(create|generate|write|make)\s*(a\s*)?(file|document|script|code|report)/i.test(cleanPrompt);

    return NextResponse.json({
      reply: formattedReply,
      generatedFile: isFileGenRequest
        ? {
            name: `wexk-output-${Date.now()}.txt`,
            content: formattedReply,
          }
        : undefined,
    });
  } catch (err: any) {
    return NextResponse.json({
      reply: `Server Connection Notice: ${err?.message || "Please check your internet/VPN connection."}`,
    });
  }
}
