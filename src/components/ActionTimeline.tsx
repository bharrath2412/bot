"use client";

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

interface ActionTimelineProps {
  actions: Action[];
}

const actionIcons: Record<string, { icon: string; color: string; bg: string }> = {
  navigate: { icon: "🌐", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/30" },
  type: { icon: "⌨️", color: "text-cyan-400", bg: "bg-cyan-500/10 border-cyan-500/30" },
  click: { icon: "👆", color: "text-green-400", bg: "bg-green-500/10 border-green-500/30" },
  scroll: { icon: "📜", color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/30" },
  keypress: { icon: "⏎", color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/30" },
  extract: { icon: "📊", color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/30" },
  select: { icon: "☑️", color: "text-indigo-400", bg: "bg-indigo-500/10 border-indigo-500/30" },
  wait: { icon: "⏱️", color: "text-gray-400", bg: "bg-gray-500/10 border-gray-500/30" },
  login: { icon: "🔑", color: "text-red-400", bg: "bg-red-500/10 border-red-500/30" },
};

export function ActionTimeline({ actions }: ActionTimelineProps) {
  if (actions.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gray-800 flex items-center justify-center mx-auto mb-4 text-3xl">
          ⚡
        </div>
        <h3 className="text-lg font-semibold text-gray-300 mb-2">
          No Actions Extracted Yet
        </h3>
        <p className="text-gray-500 max-w-md mx-auto">
          Go to the Analyze tab and describe your browser actions. The NLP engine
          will parse them into an action timeline.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <span>⚡</span> Extracted Actions
          <span className="text-sm font-normal text-gray-500">
            ({actions.length} steps)
          </span>
        </h3>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500 via-purple-500 to-pink-500 opacity-30" />

        {actions.map((action, index) => {
          const style = actionIcons[action.actionType] || actionIcons.click;
          return (
            <div
              key={action.id}
              className="relative pl-16 pb-6 animate-slide-up"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              {/* Timeline dot */}
              <div className="absolute left-4 w-5 h-5 rounded-full bg-gray-950 border-2 border-indigo-500 flex items-center justify-center z-10">
                <div className="w-2 h-2 rounded-full bg-indigo-400" />
              </div>

              {/* Action card */}
              <div
                className={`border rounded-xl p-5 transition-all hover:scale-[1.01] ${style.bg}`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-gray-900/50 flex items-center justify-center text-xl shrink-0">
                    {style.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-gray-500 bg-gray-900/50 px-2 py-0.5 rounded">
                        Step {action.stepOrder}
                      </span>
                      <span
                        className={`text-xs font-semibold uppercase tracking-wider ${style.color}`}
                      >
                        {action.actionType}
                      </span>
                    </div>
                    <p className="text-white font-medium">{action.description}</p>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {action.url && (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-gray-900/50 rounded text-blue-300">
                          🔗 {action.url}
                        </span>
                      )}
                      {action.target && (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-gray-900/50 rounded text-green-300">
                          🎯 {action.target}
                        </span>
                      )}
                      {action.value && (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-gray-900/50 rounded text-cyan-300">
                          📝 &quot;{action.value}&quot;
                        </span>
                      )}
                      {action.selector && (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-gray-900/50 rounded text-gray-400 font-mono">
                          ⚙️ {action.selector.substring(0, 60)}
                          {action.selector.length > 60 ? "..." : ""}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
