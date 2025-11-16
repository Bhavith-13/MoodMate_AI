import { useEffect, useState } from "react";
import api from "../api";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const getMoodValue = (mood, score) => {
  switch (mood.toLowerCase()) {
    case "joy":
    case "happy":
      return score;
    case "neutral":
      return 0;
    case "sadness":
    case "anger":
    case "anxious":
      return -score;
    default:
      return 0;
  }
};

export default function MoodChart({ newEntry }) {
  const [data, setData] = useState([]);

  const fetchMoodData = async () => {
    try {
      const res = await api.get("/journal");
      const formatted = res.data.map((entry) => ({
        name: new Date(entry.created_at).toLocaleDateString(),
        score: getMoodValue(entry.mood, entry.score),
        mood: entry.mood,
      }));
      setData(formatted);
    } catch (err) {
      console.error("Error fetching journal entries:", err);
    }
  };

  useEffect(() => {
    fetchMoodData();
  }, []);

  useEffect(() => {
    if (newEntry) {
      setData((prev) => [
        ...prev,
        {
          name: new Date(newEntry.created_at).toLocaleDateString(),
          score: getMoodValue(newEntry.mood, newEntry.score),
          mood: newEntry.mood,
        },
      ]);
    }
  }, [newEntry]);

  return (
    <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-3xl">
      <h3 className="text-2xl font-semibold text-indigo-600 mb-4">Mood Trend</h3>
      {data.length === 0 ? (
        <p className="text-gray-500">Not enough data yet to show trends.</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[-1, 1]} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#6366F1"
              strokeWidth={3}
              dot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
