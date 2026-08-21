"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { UploadSection } from "@/components/UploadSection";
import { RecordingsList } from "@/components/RecordingsList";
import { RecordingDetail } from "@/components/RecordingDetail";
import { HowItWorks } from "@/components/HowItWorks";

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

export default function Home() {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [selectedRecording, setSelectedRecording] = useState<number | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"home" | "recordings">("home");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/recordings");
        const data = await res.json();
        if (!cancelled) setRecordings(data);
      } catch (error) {
        console.error("Failed to fetch recordings:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUploadComplete = (recording: Recording) => {
    setRecordings((prev) => [recording, ...prev]);
    setSelectedRecording(recording.id);
    setActiveTab("recordings");
  };

  const handleDelete = async (id: number) => {
    try {
      await fetch(`/api/recordings/${id}`, { method: "DELETE" });
      setRecordings((prev) => prev.filter((r) => r.id !== id));
      if (selectedRecording === id) setSelectedRecording(null);
    } catch (error) {
      console.error("Failed to delete:", error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1">
        {activeTab === "home" ? (
          <div>
            <HeroSection onGetStarted={() => setActiveTab("recordings")} />
            <HowItWorks />
            <div className="max-w-5xl mx-auto px-6 py-16">
              <UploadSection onUploadComplete={handleUploadComplete} />
            </div>
          </div>
        ) : selectedRecording ? (
          <RecordingDetail
            recordingId={selectedRecording}
            onBack={() => setSelectedRecording(null)}
          />
        ) : (
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="mb-8">
              <UploadSection onUploadComplete={handleUploadComplete} />
            </div>
            <RecordingsList
              recordings={recordings}
              loading={loading}
              onSelect={(id: number) => setSelectedRecording(id)}
              onDelete={handleDelete}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-gray-800 py-6 text-center text-gray-500 text-sm">
        <p>ActionBot AI — Screen Recording to Automation Pipeline</p>
      </footer>
    </div>
  );
}
