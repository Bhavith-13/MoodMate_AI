import { useState } from "react";
import Journal from "../components/journal";
import MoodChart from "../components/MoodChart";

export default function JournalPage() {
  const [newEntry, setNewEntry] = useState(null);

  return (
    <div className="min-h-screen bg-indigo-50">
     

      {/* Main Content */}
      <div className="p-6 flex flex-col items-center space-y-12">
        <h2 className="text-4xl font-bold text-indigo-700 mb-2 text-center">
          Your Mood Journal
        </h2>
        <p className="text-indigo-600 text-lg text-center max-w-2xl">
          Track your mood, jot down your thoughts, and see trends over time. 
          Stay mindful and improve your mental well-being.
        </p>

        {/* Journal Input */}
        <Journal onEntryAdded={(entry) => setNewEntry(entry)} />

        {/* Mood Trend Chart */}
        <MoodChart newEntry={newEntry} />
      </div>
    </div>
  );
}
