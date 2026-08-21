"use client";

import { useState } from "react";

interface CodePreviewProps {
  code: string;
}

export function CodePreview({ code }: CodePreviewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const textarea = document.createElement("textarea");
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!code) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gray-800 flex items-center justify-center mx-auto mb-4 text-3xl">
          💻
        </div>
        <h3 className="text-lg font-semibold text-gray-300 mb-2">
          No Code Generated Yet
        </h3>
        <p className="text-gray-500">
          Analyze your recording first to generate Playwright automation code.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <span className="text-lg">💻</span>
          <div>
            <h3 className="font-semibold text-white">
              Generated Playwright Code
            </h3>
            <p className="text-xs text-gray-500">
              Ready to run automation script
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-1 bg-green-500/10 text-green-400 rounded font-mono">
            JavaScript
          </span>
          <button
            onClick={handleCopy}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              copied
                ? "bg-green-500/20 text-green-400"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            {copied ? "✓ Copied!" : "📋 Copy Code"}
          </button>
        </div>
      </div>

      <div className="p-6 overflow-x-auto">
        <pre className="text-sm font-mono leading-relaxed">
          {code.split("\n").map((line, i) => (
            <div key={i} className="flex">
              <span className="w-10 text-right pr-4 text-gray-600 select-none shrink-0">
                {i + 1}
              </span>
              <span
                className={
                  line.trim().startsWith("//")
                    ? "text-gray-500"
                    : line.includes("await")
                    ? "text-indigo-400"
                    : line.includes("const")
                    ? "text-cyan-400"
                    : line.includes('"')
                    ? "text-green-400"
                    : "text-gray-300"
                }
              >
                {line || " "}
              </span>
            </div>
          ))}
        </pre>
      </div>

      <div className="px-6 py-4 border-t border-gray-800 bg-gray-950/50">
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span>💡 To run this code:</span>
          <code className="bg-gray-800 px-2 py-1 rounded text-gray-300">
            npm install playwright
          </code>
          <code className="bg-gray-800 px-2 py-1 rounded text-gray-300">
            node script.js
          </code>
        </div>
      </div>
    </div>
  );
}
