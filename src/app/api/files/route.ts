import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getContentJSON, saveContentJSON } from "@/lib/github";
import { logger } from "@/lib/logger";

const ALLOWED_FILES = [
  "projects.json",
  "profile.json",
  "skills.json",
  "experience.json",
  "tokens.json",
  "chatbot.json",
  "queries.json"
];

function getLocalContentPath(filename: string) {
  return path.join(process.cwd(), "..", "PORTFOLIO", "content", filename);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requestedFile = searchParams.get("file");

  // 1. If no specific file is requested, return list of available files with metadata
  if (!requestedFile) {
    const fileList = ALLOWED_FILES.map((filename) => {
      const localPath = getLocalContentPath(filename);
      let size = 0;
      let updatedAt = Date.now();
      if (fs.existsSync(localPath)) {
        try {
          const stats = fs.statSync(localPath);
          size = stats.size;
          updatedAt = stats.mtimeMs;
        } catch {}
      }
      return {
        name: filename,
        path: `content/${filename}`,
        size,
        updatedAt,
      };
    });
    return NextResponse.json({ files: fileList });
  }

  // 2. Return specific file content
  if (!ALLOWED_FILES.includes(requestedFile)) {
    return NextResponse.json({ error: "File not permitted" }, { status: 400 });
  }

  const localPath = getLocalContentPath(requestedFile);
  if (fs.existsSync(localPath)) {
    try {
      const content = fs.readFileSync(localPath, "utf-8");
      let sha = "";
      try {
        const remote = await getContentJSON(requestedFile);
        sha = remote.sha;
      } catch {}
      return NextResponse.json({ file: requestedFile, content, sha });
    } catch (err: any) {
      logger.error({ err, requestedFile }, "Failed reading local content file");
    }
  }

  // Fallback to GitHub API
  try {
    const { data, sha } = await getContentJSON(requestedFile);
    return NextResponse.json({
      file: requestedFile,
      content: JSON.stringify(data, null, 2),
      sha,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { file, content, message, sha } = body;

    if (!file || !ALLOWED_FILES.includes(file)) {
      return NextResponse.json({ error: "Invalid or unauthorized file" }, { status: 400 });
    }

    let parsedData: any;
    try {
      parsedData = typeof content === "string" ? JSON.parse(content) : content;
    } catch {
      return NextResponse.json({ error: "Invalid JSON format" }, { status: 400 });
    }

    // 1. Write locally for instant live Astro HMR
    const contentDir = path.join(process.cwd(), "..", "PORTFOLIO", "content");
    const localPath = path.join(contentDir, file);
    try {
      if (!fs.existsSync(contentDir)) {
        fs.mkdirSync(contentDir, { recursive: true });
      }
      fs.writeFileSync(localPath, JSON.stringify(parsedData, null, 2), "utf-8");
    } catch (err) {
      logger.error({ err }, "Failed to write local content file");
    }

    // 2. Sync to GitHub
    let newSha = "";
    try {
      let currentSha = sha;
      if (!currentSha) {
        try {
          const remote = await getContentJSON(file);
          currentSha = remote.sha;
        } catch {}
      }
      const commitMsg = message || `cms: update ${file} via Make Files editor`;
      const res = await saveContentJSON(file, parsedData, commitMsg, currentSha);
      newSha = res.sha;
    } catch (ghErr: any) {
      logger.error({ err: ghErr }, "Failed GitHub sync for file edit");
    }

    return NextResponse.json({ success: true, sha: newSha });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
