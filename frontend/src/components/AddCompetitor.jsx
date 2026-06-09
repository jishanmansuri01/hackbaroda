import { useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

export default function AddCompetitor({ setActivePage }) {
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      name: name.trim(),
      website: website.trim().replace(/\/$/, "")
    };

    console.log("Sending payload to backend:", payload);
    console.log("Target Endpoint:", `${API}/competitors`);

    try {
      // Hits your exact Claude route: @app.post("/competitors")
      const response = await axios.post(`${API}/competitors`, payload);

      console.log("Backend response received:", response.data);

      if (response.status === 200 || response.status === 201) {
        alert(`🎯 Target initialized: ${name} added!`);
        setActivePage("dashboard");
      }
    } catch (err) {
      console.error("Full Error Object:", err);
      
      // Captures the exact string returned from your FastAPI server response
      const serverErrorMessage = err.response?.data?.detail;
      setError(serverErrorMessage || "Could not connect to backend. Make sure python main.py is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Track Competitor</h1>
          <p className="text-gray-400 text-xs mt-1">Initialize SQLite tracking rows</p>
        </div>
        <button 
          onClick={() => setActivePage("dashboard")}
          className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg transition"
        >
          ← Back
        </button>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-xl">
        {error && (
          <div className="mb-4 p-3 bg-red-900/30 border border-red-800/50 text-red-400 text-xs rounded-lg font-medium">
            ⚠️ Error: {JSON.stringify(error)}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
              Company Name
            </label>
            <input
              type="text"
              required
              disabled={loading}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Stripe"
              className="w-full text-sm bg-gray-950 border border-gray-800 text-white rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
              Website URL
            </label>
            <input
              type="url"
              required
              disabled={loading}
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://example.com"
              className="w-full text-sm bg-gray-950 border border-gray-800 text-white rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-3 px-4 rounded-lg transition flex items-center justify-center gap-2 disabled:bg-blue-800 cursor-pointer"
          >
            {loading ? "Scraping & Saving..." : "Start System Tracking"}
          </button>
        </form>
      </div>
    </div>
  );
}