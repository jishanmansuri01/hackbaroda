import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

export default function Report({ competitorName, setActivePage }) {
  const [reportData, setReportData] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [competitorName]);

  const fetchReport = async () => {
    try {
      // Calls your exact backend GET /report/{competitor_name} route
      const res = await axios.get(`${API}/report/${competitorName}`);
      setReportData(res.data.report);
    } catch (e) {
      setReportData("⚠️ Failed to compile intelligence report. Ensure data rows exist for this competitor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-4">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Strategic Report Briefing</h1>
          <p className="text-gray-400 text-sm">Compiled database insights for <span className="text-green-400 font-semibold">{competitorName}</span></p>
        </div>
        <button 
          onClick={() => setActivePage("dashboard")}
          className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm px-4 py-2 rounded-lg transition cursor-pointer"
        >
          ← Back to Dashboard
        </button>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 min-h-[350px] shadow-2xl relative text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/90 rounded-xl">
            <div className="w-6 h-6 border-2 border-t-transparent border-green-500 rounded-full animate-spin mb-3"></div>
            <div className="text-xs text-green-400 animate-pulse">Running timeline compilation with Gemini...</div>
          </div>
        ) : (
          <div className="bg-gray-950/50 p-4 border border-gray-850 rounded-lg">
            {reportData}
          </div>
        )}
      </div>
    </div>
  );
}