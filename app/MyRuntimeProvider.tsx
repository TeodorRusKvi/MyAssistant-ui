"use client";

import type { ReactNode } from "react";
import {
  AssistantRuntimeProvider,
  useLocalRuntime,
  type ChatModelAdapter,
} from "@assistant-ui/react";

// Helper: Parse custom backend stream (0:, a:, b:, c:)
async function* streamCustomResponse(response: Response) {
  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let aiText = "";

  if (!reader) return;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (!line.trim()) continue;
      const idx = line.indexOf(":");
      if (idx < 0) continue;
      const prefix = line.slice(0, idx);
      const rest = line.slice(idx + 1);

      // Assistant text
      if (prefix === "0") {
        let text = rest;
        if (text.startsWith('"') && text.endsWith('"')) {
          text = text.slice(1, -1);
        }
        aiText += text;
        yield {
          content: [{ type: "text" as const, text: aiText }],
        };
      }
      // Tool call events (b: begin, c: call args, a: answer/result)
      else if (["a", "b", "c"].includes(prefix)) {
        let obj: any;
        try {
          obj = JSON.parse(rest);
        } catch {
          continue;
        }
        // Ensure argsText is present and is a string
        let args = obj.argsTextDelta
          ? (() => {
              try {
                return JSON.parse(obj.argsTextDelta || "{}");
              } catch {
                return {};
              }
            })()
          : undefined;
        let argsText =
          typeof obj.argsTextDelta === "string"
            ? obj.argsTextDelta
            : args
            ? JSON.stringify(args)
            : "";

        yield {
          content: [
            {
              type: "tool-call" as const,
              toolCallId: obj.toolCallId,
              toolName: obj.toolName,
              args,
              argsText,
              result: obj.result,
              raw: obj,
            },
          ],
        };
      }
    }
  }
}

const MyModelAdapter: ChatModelAdapter = {
  async *run({ messages, abortSignal }) {
    const response = await fetch("http://localhost:8000/api/chat/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
      signal: abortSignal,
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    for await (const part of streamCustomResponse(response)) {
      yield part;
    }
  },
};

export function MyRuntimeProvider({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const runtime = useLocalRuntime(MyModelAdapter);

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      {children}
    </AssistantRuntimeProvider>
  );
}