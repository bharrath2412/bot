"use client";

import { useState, useEffect } from "react";
import { ActionTimeline } from "@/components/ActionTimeline";
import { CodePreview } from "@/components/CodePreview";
import { RunHistory } from "@/components/RunHistory";

interface Action {
  id: number;
  recordingId: number;
  stepOrder: number;
  actionType: string;
  target: string | null;
  value: string | null;
  description: string;
  selector: string | null;
  url: string | null;
  metadata: unknown;
  createdAt: string;
}

interface Run {
  id: number;
  recordingId: number;
  status: string;
  startedAt: string | null;
  completedAt: string | null;
  currentStep: number;
  totalSteps: number;
  logs: Array<{ step: number; action: string; status: string; timestamp: string }> | null;
  createdAt: string;
}

interface Recording {
  id: number;
  name: string;
  description: string | null;
  fileName: string;
  fileSize: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface RecordingDetailProps {
  recordingId: number;
  onBack: () => void;
}

export function RecordingDetail({ recordingId, onBack }: RecordingDetailProps) {
  const [recording, setRecording] = useState<Recording | null>(null);
  const [actions, setActions] = useState<Action[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [running, setRunning] = useState(false);
  const [textDescription, setTextDescription] = useState("");
  const [activeView, setActiveView] = useState<"analyze" | "actions" | "code" | "runs">("analyze");
  const [generatedCode, setGeneratedCode] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/recordings/${recordingId}`);
        const data = await res.json();
        if (!cancelled) {
          setRecording(data.recording);
          setActions(data.actions);
          setRuns(data.runs);
          if (data.actions.length > 0) {
            setActiveView("actions");
          }
        }
      } catch (error) {
        console.error("Failed to fetch recording:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [recordingId]);

  const handleAnalyze = async () => {
    if (!textDescription.trim()) {
      alert("Please describe the actions you performed in the recording.");
      return;
    }

    setAnalyzing(true);
    try {
      const res = await fetch(`/api/recordings/${recordingId}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ textDescription }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Analysis failed");
        return;
      }

      const data = await res.json();
      setActions(data.actions);
      setActiveView("actions");

      // Fetch code
      const codeRes = await fetch(`/api/recordings/${recordingId}/code`);
      if (codeRes.ok) {
        const codeData = await codeRes.json();
        setGeneratedCode(codeData.code);
      }
    } catch (error) {
      console.error("Analysis error:", error);
      alert("Failed to analyze recording");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleRun = async () => {
    setRunning(true);
    try {
      const res = await fetch(`/api/recordings/${recordingId}/run`, {
        method: "POST",
      });
      if (res.ok) {
        const run = await res.json();
        setRuns((prev) => [run, ...prev]);
        setActiveView("runs");
      }
    } catch (error) {
      console.error("Run error:", error);
    } finally {
      setRunning(false);
    }
  };

  const fetchCode = async () => {
    try {
      const res = await fetch(`/api/recordings/${recordingId}/code`);
      if (res.ok) {
        const data = await res.json();
        setGeneratedCode(data.code);
      }
    } catch (error) {
      console.error("Failed to fetch code:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <svg className="animate-spin h-8 w-8 text-indigo-500" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  if (!recording) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-8">
        <p className="text-gray-400">Recording not found.</p>
      </div>
    );
  }

  const exampleDescriptions = [
    "Opened Amazon, searched for ball, clicked the first result, checked the price, added to cart",
    "Went to google.com, searched for weather forecast, clicked on the first link, scrolled down",
    "Opened flipkart, searched for headphones, clicked on the product, selected size, added to cart",
    "Navigate to github.com, searched for react, clicked on the first repository, scrolled down to readme",
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={onBack}
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-all"
        >
          ← Back
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white">{recording.name}</h1>
          {recording.description && (
            <p className="text-gray-400 text-sm mt-1">{recording.description}</p>
          )}
        </div>
        {actions.length > 0 && (
          <button
            onClick={handleRun}
            disabled={running}
            className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-medium shadow-lg shadow-green-500/20 hover:shadow-green-500/40 disabled:opacity-50 transition-all flex items-center gap-2"
          >
            {running ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Running...
              </>
            ) : (
              <>▶ Run Bot</>
            )}
          </button>
        )}
      </div>

      {/* Video Preview */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden mb-8">
        <div className="p-4 border-b border-gray-800 flex items-center gap-3">
          <span className="text-lg">🎬</span>
          <span className="font-medium">Recording Preview</span>
          <span className="text-xs text-gray-500 ml-auto">
            {recording.fileName}
          </span>
        </div>
        <div className="aspect-video bg-gray-950 flex items-center justify-center">
          <video
            src={`/uploads/${recording.fileName}`}
            controls
            className="w-full h-full object-contain"
          >
            Your browser does not support the video tag.
          </video>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 bg-gray-900 rounded-xl p-1 mb-8 overflow-x-auto">
        {(
          [
            { key: "analyze" as const, label: "🧠 Analyze", show: true },
            { key: "actions" as const, label: `⚡ Actions (${actions.length})`, show: true },
            { key: "code" as const, label: "💻 Code", show: actions.length > 0 },
            { key: "runs" as const, label: `🔄 Runs (${runs.length})`, show: true },
          ] as const
        )
          .filter((t) => t.show)
          .map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setActiveView(tab.key);
                if (tab.key === "code" && !generatedCode) fetchCode();
              }}
              className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeView === tab.key
                  ? "bg-indigo-600 text-white shadow-lg"
                  : "text-gray-400 hover:text-white hover:bg-gray-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
      </div>

      {/* Content */}
      {activeView === "analyze" && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
          <h3 className="text-xl font-bold mb-2 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-lg">
              🧠
            </span>
            Describe Your Actions
          </h3>
          <p className="text-gray-400 mb-6">
            Tell us what you did in the recording. Our NLP engine will parse your
            description into structured browser actions that can be automated.
          </p>

          {/* Example chips */}
          <div className="mb-4">
            <p className="text-xs text-gray-500 mb-2">Try an example:</p>
            <div className="flex flex-wrap gap-2">
              {exampleDescriptions.map((desc, i) => (
                <button
                  key={i}
                  onClick={() => setTextDescription(desc)}
                  className="text-xs px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-lg hover:bg-indigo-500/20 transition-all"
                >
                  {desc.substring(0, 50)}...
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={textDescription}
            onChange={(e) => setTextDescription(e.target.value)}
            placeholder="Describe what you did step by step. For example:
Opened Amazon website, searched for ball, clicked on the first result, checked the price, and added it to cart."
            rows={6}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none mb-4 text-sm leading-relaxed"
          />

          <div className="flex items-center gap-4">
            <button
              onClick={handleAnalyze}
              disabled={analyzing || !textDescription.trim()}
              className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              {analyzing ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Analyzing...
                </>
              ) : (
                <>🧠 Analyze with NLP</>
              )}
            </button>
            <p className="text-xs text-gray-500">
              The AI will extract navigation, clicks, typing, scrolling, and
              more.
            </p>
          </div>
        </div>
      )}

      {activeView === "actions" && (
        <ActionTimeline actions={actions} />
      )}

      {activeView === "code" && (
        <CodePreview code={generatedCode} />
      )}

      {activeView === "runs" && (
        <RunHistory runs={runs} />
      )}
    </div>
  );
}
