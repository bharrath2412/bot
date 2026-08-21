"use client";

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

interface RecordingsListProps {
  recordings: Recording[];
  loading: boolean;
  onSelect: (id: number) => void;
  onDelete: (id: number) => void;
}

const statusColors: Record<string, { bg: string; text: string; dot: string }> = {
  uploaded: {
    bg: "bg-yellow-500/10",
    text: "text-yellow-400",
    dot: "bg-yellow-400",
  },
  analyzed: {
    bg: "bg-green-500/10",
    text: "text-green-400",
    dot: "bg-green-400",
  },
  running: {
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    dot: "bg-blue-400",
  },
  completed: {
    bg: "bg-indigo-500/10",
    text: "text-indigo-400",
    dot: "bg-indigo-400",
  },
  error: { bg: "bg-red-500/10", text: "text-red-400", dot: "bg-red-400" },
};

export function RecordingsList({
  recordings,
  loading,
  onSelect,
  onDelete,
}: RecordingsListProps) {
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <svg
            className="animate-spin h-8 w-8 text-indigo-500 mx-auto mb-4"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <p className="text-gray-400">Loading recordings...</p>
        </div>
      </div>
    );
  }

  if (recordings.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="w-20 h-20 rounded-3xl bg-gray-800 flex items-center justify-center mx-auto mb-4 text-4xl">
          📹
        </div>
        <h3 className="text-xl font-semibold text-gray-300 mb-2">
          No Recordings Yet
        </h3>
        <p className="text-gray-500 max-w-md mx-auto">
          Upload your first screen recording to get started. The AI will analyze
          your browser actions and create an automation bot.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
        <span className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-sm">
          📋
        </span>
        Your Recordings
        <span className="text-sm font-normal text-gray-500">
          ({recordings.length})
        </span>
      </h2>

      <div className="grid gap-4">
        {recordings.map((recording, index) => {
          const colors = statusColors[recording.status] || statusColors.uploaded;
          return (
            <div
              key={recording.id}
              className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-indigo-500/30 transition-all cursor-pointer group animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => onSelect(recording.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                    🎬
                  </div>
                  <div>
                    <h3 className="font-semibold text-white group-hover:text-indigo-400 transition-colors">
                      {recording.name}
                    </h3>
                    <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                      <span>{formatFileSize(recording.fileSize)}</span>
                      <span>•</span>
                      <span>{formatDate(recording.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${colors.dot}`}
                    />
                    {recording.status}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm("Delete this recording?"))
                        onDelete(recording.id);
                    }}
                    className="p-2 text-gray-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              {recording.description && (
                <p className="mt-3 text-sm text-gray-400 pl-16">
                  {recording.description}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
