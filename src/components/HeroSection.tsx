"use client";

interface HeroSectionProps {
  onGetStarted: () => void;
}

export function HeroSection({ onGetStarted }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-cover bg-center opacity-15" style={{ backgroundImage: "url('/images/hero-bg.jpg')" }} />
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/70 via-gray-950/90 to-gray-950" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-indigo-500/10 rounded-full blur-3xl" />
      <div className="absolute top-20 right-1/4 w-[300px] h-[300px] bg-purple-500/10 rounded-full blur-3xl" />

      <div className="relative max-w-5xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-sm font-medium mb-8">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
          AI-Powered Browser Automation
        </div>

        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
          <span className="bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
            Record Your Screen.
          </span>
          <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Automate Everything.
          </span>
        </h1>

        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-12 leading-relaxed">
          Upload a screen recording video or describe your browser actions in
          natural language. Our NLP engine extracts every click, search, and
          navigation — then generates automation code to replay it all.
        </p>

        <div className="flex items-center justify-center gap-4 flex-wrap">
          <button
            onClick={onGetStarted}
            className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold text-lg shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-105 transition-all"
          >
            Get Started →
          </button>
          <a
            href="#how-it-works"
            className="px-8 py-4 bg-gray-800/50 border border-gray-700 text-gray-300 rounded-xl font-semibold text-lg hover:bg-gray-800 transition-all"
          >
            How It Works
          </a>
        </div>

        {/* Feature pills */}
        <div className="mt-16 flex flex-wrap justify-center gap-4">
          {[
            { icon: "🎥", label: "Screen Recording Upload" },
            { icon: "🧠", label: "NLP Action Extraction" },
            { icon: "⚡", label: "Playwright Code Gen" },
            { icon: "🔄", label: "One-Click Replay" },
          ].map((feature) => (
            <div
              key={feature.label}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900/80 border border-gray-800 rounded-lg text-sm text-gray-300"
            >
              <span>{feature.icon}</span>
              <span>{feature.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
