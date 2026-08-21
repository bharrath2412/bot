"use client";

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

interface RunHistoryProps {
  runs: Run[];
}

const statusStyles: Record<string, { icon: string; color: string; bg: string }> = {
  pending: { icon: "⏳", color: "text-yellow-400", bg: "bg-yellow-500/10" },
  running: { icon: "🔄", color: "text-blue-400", bg: "bg-blue-500/10" },
  completed: { icon: "✅", color: "text-green-400", bg: "bg-green-500/10" },
  failed: { icon: "❌", color: "text-red-400", bg: "bg-red-500/10" },
};

export function RunHistory({ runs }: RunHistoryProps) {
  if (runs.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gray-800 flex items-center justify-center mx-auto mb-4 text-3xl">
          🔄
        </div>
        <h3 className="text-lg font-semibold text-gray-300 mb-2">
          No Runs Yet
        </h3>
        <p className="text-gray-500 max-w-md mx-auto">
          Analyze your recording and click &quot;Run Bot&quot; to execute the
          automation. Each run will appear here with logs.
        </p>
      </div>
    );
  }

  const formatTime = (dateStr: string | null) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
        <span>🔄</span> Run History
        <span className="text-sm font-normal text-gray-500">
          ({runs.length} runs)
        </span>
      </h3>

      {runs.map((run, index) => {
        const style = statusStyles[run.status] || statusStyles.pending;
        return (
          <div
            key={run.id}
            className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{style.icon}</span>
                  <div>
                    <h4 className="font-semibold text-white">
                      Run #{run.id}
                    </h4>
                    <p className="text-xs text-gray-500">
                      {formatTime(run.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${style.bg} ${style.color}`}
                  >
                    {run.status}
                  </span>
                  <span className="text-sm text-gray-400">
                    {run.currentStep}/{run.totalSteps} steps
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden mb-4">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                  style={{
                    width: `${
                      run.totalSteps > 0
                        ? (run.currentStep / run.totalSteps) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              {/* Logs */}
              {run.logs && Array.isArray(run.logs) && run.logs.length > 0 && (
                <div className="bg-gray-950 rounded-lg p-4 space-y-2">
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    Execution Log
                  </p>
                  {run.logs.map((log, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 text-sm"
                    >
                      <span className="text-green-400">✓</span>
                      <span className="text-gray-500 font-mono text-xs">
                        Step {log.step}
                      </span>
                      <span className="text-gray-300">{log.action}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {run.startedAt && run.completedAt && (
              <div className="px-5 py-3 border-t border-gray-800 flex items-center gap-4 text-xs text-gray-500">
                <span>Started: {formatTime(run.startedAt)}</span>
                <span>•</span>
                <span>Completed: {formatTime(run.completedAt)}</span>
                <span>•</span>
                <span>
                  Duration:{" "}
                  {(
                    (new Date(run.completedAt).getTime() -
                      new Date(run.startedAt).getTime()) /
                    1000
                  ).toFixed(1)}
                  s
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
