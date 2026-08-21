"use client";

export function HowItWorks() {
  const steps = [
    {
      step: 1,
      icon: "📹",
      title: "Record Your Screen",
      description:
        "Use any screen recorder to capture your browser workflow — searching, clicking, filling forms, adding to cart, etc.",
      color: "from-blue-500 to-cyan-500",
    },
    {
      step: 2,
      icon: "📤",
      title: "Upload & Describe",
      description:
        "Upload the recording video and describe what you did in natural language. For example: 'Opened Amazon, searched for ball, clicked the first result, checked the price, added to cart.'",
      color: "from-indigo-500 to-purple-500",
    },
    {
      step: 3,
      icon: "🧠",
      title: "AI Extracts Actions",
      description:
        "Our NLP engine parses your description into structured browser actions — navigate, type, click, scroll, extract data, and more.",
      color: "from-purple-500 to-pink-500",
    },
    {
      step: 4,
      icon: "⚡",
      title: "Generate & Run",
      description:
        "Get ready-to-run Playwright automation code. Review the action steps, edit if needed, and run the bot to replay your exact workflow.",
      color: "from-pink-500 to-red-500",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-gray-900/50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            How It Works
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Turn any browser workflow into an automated bot in four simple steps
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s) => (
            <div
              key={s.step}
              className="relative bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-indigo-500/50 transition-all group"
            >
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform`}
              >
                {s.icon}
              </div>
              <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-sm font-bold text-gray-500">
                {s.step}
              </div>
              <h3 className="text-lg font-semibold mb-2 text-white">
                {s.title}
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                {s.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
