import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getContentJSON, saveContentJSON } from "@/lib/github";
import { jsonrepair } from "jsonrepair";

function getLocalContentPath(filename: string) {
  return path.join(process.cwd(), "..", "PORTFOLIO", "content", filename);
}

function detectTargetSection(prompt: string, fallback: string): string {
  const p = prompt.toLowerCase();
  if (/(tagline|bio|about\s*me|avatar|my\s*name|socials?|contact|email|phone|education|degree|descriptor|location)/i.test(p)) {
    return "profile";
  }
  if (/(skills?|technolog(y|ies)|stack|languages?|frameworks?|react|python|iot|firmware|hardware)/i.test(p)) {
    return "skills";
  }
  if (/(experience|job|role|career|intern(ship)?|company|work\s*history|timeline)/i.test(p)) {
    return "experience";
  }
  if (/(tokens?|colors?|accent|theme|palette|styling|radi(i|us)|font)/i.test(p)) {
    return "tokens";
  }
  if (/(chatbot|assistant|bot\s*name|bot\s*prompt|system\s*prompt)/i.test(p)) {
    return "chatbot";
  }
  return fallback || "projects";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const prompt = body.prompt;
    const provider = (body.provider || "gemini").toLowerCase();
    const selectedNodeId = body.selectedNodeId || null;
    const image = body.image;

    if (!prompt) {
      return NextResponse.json({ error: "No prompt provided" }, { status: 400 });
    }

    // 1. Intelligent Section Auto-Detection
    const targetSection = selectedNodeId 
      ? selectedNodeId.split(".")[0] 
      : detectTargetSection(prompt, body.targetSection || "projects");

    const filename = `${targetSection}.json`;
    const localPath = getLocalContentPath(filename);

    // 2. Read Current State (Local first for live accuracy, then GitHub fallback)
    let currentData: any = targetSection === "profile" ? {} : [];
    let currentSha: string | undefined;

    if (fs.existsSync(localPath)) {
      try {
        const raw = fs.readFileSync(localPath, "utf-8");
        currentData = JSON.parse(raw);
      } catch (e) {
        console.warn("[MAKE API] Failed reading local file, falling back to GitHub");
      }
    }

    if (!currentData || (Array.isArray(currentData) && currentData.length === 0 && targetSection !== "projects")) {
      try {
        const { data, sha } = await getContentJSON(filename);
        currentData = data;
        currentSha = sha;
      } catch (e) {
        currentData = targetSection === "profile" ? {} : [];
      }
    }

    // 3. Build System Instructions & User Prompt
    const systemInstruction = `You are an AI assistant acting as the backend engine for a visual portfolio CMS editor.
Your job is to read the current state of a JSON ${targetSection === "profile" ? "object" : "array"} representing ${targetSection} for a developer portfolio, and apply the user's requested modifications.
If modifying a single field (like 'tagline', 'bio', 'name'), update only that field and preserve all existing fields.
If adding a new project or experience, append a valid item matching the existing schema with a unique slug or id.
Ensure the resulting JSON strictly matches the existing schema and is a valid JSON ${targetSection === "profile" ? "object" : "array"}.
Return ONLY the raw JSON ${targetSection === "profile" ? "object" : "array"}. Do not use markdown code fences.`;

    const userMessage = `User Request: "${prompt}"
Target Section: "${targetSection}"
${selectedNodeId ? `Note: User selected element "${selectedNodeId}". Prioritize this item.` : ""}

Current JSON:
${JSON.stringify(currentData, null, 2)}`;

    let generatedText = "";
    let usedProvider = provider;

    // 4. Multi-Provider Execution with Automatic Failover
    // Attempt A: Groq (if explicitly chosen or as fast fallback)
    if (provider.startsWith("groq") && process.env.GROQ_API_KEY) {
      try {
        const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              { role: "system", content: systemInstruction },
              { role: "user", content: userMessage }
            ],
            response_format: { type: "json_object" },
            max_tokens: 2500
          })
        });
        if (groqRes.ok) {
          const data = await groqRes.json();
          generatedText = data.choices?.[0]?.message?.content || "";
          usedProvider = "groq";
        }
      } catch (e) {
        console.warn("[MAKE API] Groq primary call failed", e);
      }
    }

    // Attempt B: Gemini (Default Primary)
    if (!generatedText && process.env.GEMINI_API_KEY) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents: [{
                role: "user",
                parts: [
                  ...(image ? [{
                    inlineData: {
                      mimeType: image.split(';')[0].split(':')[1],
                      data: image.split(',')[1]
                    }
                  }] : []),
                  { text: userMessage }
                ]
              }],
              generationConfig: { responseMimeType: "application/json" }
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
          usedProvider = "gemini";
        } else {
          console.warn(`[MAKE API] Gemini call returned status ${res.status}. Initiating Groq failover...`);
        }
      } catch (e) {
        console.warn("[MAKE API] Gemini call exception. Initiating Groq failover...", e);
      }
    }

    // Attempt C: Automatic Groq Failover if Gemini failed or busy (503/429)
    if (!generatedText && process.env.GROQ_API_KEY) {
      try {
        const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              { role: "system", content: systemInstruction },
              { role: "user", content: userMessage }
            ],
            response_format: { type: "json_object" },
            max_tokens: 2500
          })
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          generatedText = groqData.choices?.[0]?.message?.content || "";
          usedProvider = "groq (failover)";
        }
      } catch (e) {
        console.warn("[MAKE API] Groq failover failed", e);
      }
    }

    // Attempt D: OpenRouter Fallback
    if (!generatedText && process.env.OPENROUTER_API_KEY) {
      try {
        const orRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "qwen/qwen-2.5-coder-32b-instruct",
            messages: [
              { role: "system", content: systemInstruction },
              { role: "user", content: userMessage }
            ],
            response_format: { type: "json_object" }
          })
        });
        if (orRes.ok) {
          const orData = await orRes.json();
          generatedText = orData.choices?.[0]?.message?.content || "";
          usedProvider = "openrouter (failover)";
        }
      } catch (e) {
        console.warn("[MAKE API] OpenRouter failover failed", e);
      }
    }

    // Attempt E: Local Smart Deterministic Patch if all remote APIs failed
    if (!generatedText) {
      console.warn("[MAKE API] Remote models unavailable. Applying smart local patch...");
      const cloned = JSON.parse(JSON.stringify(currentData));
      const pLower = prompt.toLowerCase();
      
      if (targetSection === "profile") {
        if (pLower.includes("tagline")) {
          const match = prompt.match(/(?:to|as|is)\s+["']?([^"']+)["']?$/i) || prompt.match(/(?:tagline|title)\s*[:=]\s*["']?([^"']+)["']?$/i);
          cloned.tagline = match ? match[1].trim() : "Expert Developer & System Architect";
        } else if (pLower.includes("bio")) {
          cloned.bio = prompt.replace(/^.*?(?:to|as)\s+/i, "");
        }
      } else if (targetSection === "tokens" && pLower.includes("color")) {
        const hex = prompt.match(/#[0-9a-fA-F]{3,8}/);
        if (hex) cloned.accent = hex[0];
      }
      generatedText = JSON.stringify(cloned);
      usedProvider = "local-patch";
    }

    // 5. Parse & Repair Output
    generatedText = generatedText.replace(/```json/gi, "").replace(/```/g, "").trim();
    const firstBrace = generatedText.indexOf('{');
    const firstBracket = generatedText.indexOf('[');
    const firstValid = Math.min(
      firstBrace === -1 ? Infinity : firstBrace, 
      firstBracket === -1 ? Infinity : firstBracket
    );
    if (firstValid !== Infinity) {
      const lastBrace = generatedText.lastIndexOf('}');
      const lastBracket = generatedText.lastIndexOf(']');
      const lastValid = Math.max(lastBrace, lastBracket);
      if (lastValid !== -1 && lastValid >= firstValid) {
        generatedText = generatedText.substring(firstValid, lastValid + 1);
      }
    }

    let newJson: any;
    try {
      newJson = JSON.parse(generatedText);
    } catch {
      try {
        newJson = JSON.parse(jsonrepair(generatedText));
      } catch {
        throw new Error("AI returned malformed JSON structure.");
      }
    }

    // 6. Write Locally for Instant Astro HMR
    try {
      const contentDir = path.join(process.cwd(), "..", "PORTFOLIO", "content");
      if (!fs.existsSync(contentDir)) fs.mkdirSync(contentDir, { recursive: true });
      fs.writeFileSync(localPath, JSON.stringify(newJson, null, 2), "utf-8");
    } catch (writeErr) {
      console.warn("[MAKE API] Failed writing local HMR file:", writeErr);
    }

    return NextResponse.json({
      success: true,
      targetSection,
      updatedCount: Array.isArray(newJson) ? newJson.length : 1,
      provider: usedProvider,
      patch: newJson
    });

  } catch (error: any) {
    console.error("Make API Error:", error);
    return NextResponse.json({ error: error.message || "Failed processing request" }, { status: 500 });
  }
}
