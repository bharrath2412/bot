"use client";

interface HeaderProps {
  activeTab: "home" | "recordings";
  setActiveTab: (tab: "home" | "recordings") => void;
}

export function Header({ activeTab, setActiveTab }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-500/30">
            ⚡
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              ActionBot AI
            </h1>
            <p className="text-xs text-gray-500">Video → Automation</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 bg-gray-900 rounded-lg p-1">
          <button
            onClick={() => setActiveTab("home")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === "home"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Home
          </button>
          <button
            onClick={() => setActiveTab("recordings")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === "recordings"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Recordings
          </button>
        </nav>
      </div>
    </header>
  );
}
