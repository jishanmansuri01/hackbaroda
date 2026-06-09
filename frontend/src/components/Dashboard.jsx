import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

const API = "http://127.0.0.1:8000";

export default function Dashboard({ setActivePage, setSelectCompetitor }) {
  const [competitors, setCompetitors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompetitors();
  }, []);

  const fetchCompetitors = async () => {
    try {
      const res = await axios.get(`${API}/competitors`);
      setCompetitors(Array.isArray(res.data) ? res.data : res.data.competitors || []);
    } catch (err) {
      console.error("Failed to load targets:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleScrape = async (name) => {
    try {
      const res = await axios.post(`${API}/scrape/${name}`);
      alert(`🎯 Delta Check Over: ${res.data.message || "Crawl done!"}`);
      fetchCompetitors();
    } catch (err) {
      alert("⚠️ Scraper intercepted or rejected.");
    }
  };

  const handleDelete = async (name) => {
    if (!confirm(`Are you sure you want to completely purge ${name}?`)) return;
    try {
      await axios.delete(`${API}/competitors/${name}`);
      setCompetitors(prev => prev.filter(c => c.name !== name));
    } catch (err) {
      alert("⚠️ Request failed to drop entries.");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="max-w-6xl mx-auto mt-6 px-4 selection:bg-blue-500/20"
    >
      {/* Top Header Banner - Switched text colors to rich slate/zinc shades */}
      <div className="flex justify-between items-center mb-10 pb-5 border-b border-zinc-200/60 dark:border-zinc-800/80">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Intelligence Matrix
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-1 font-mono tracking-wider uppercase">
            System Monitoring Active • Node Live
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03, boxShadow: "0 4px 20px rgba(37, 99, 235, 0.25)" }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActivePage("add-competitor")}
          className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-md transition-all cursor-pointer border border-blue-400/30"
        >
          + Track New Target
        </motion.button>
      </div>

      {loading ? (
        <div className="text-sm font-mono text-zinc-500 text-center py-24 flex flex-col items-center gap-3">
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          Reading database indices...
        </div>
      ) : competitors.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-zinc-100/80 dark:bg-zinc-900/40 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-2xl p-20 text-center backdrop-blur-sm"
        >
          <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-4">No tracking elements registered inside the SQLite framework.</p>
          <button
            onClick={() => setActivePage("add-competitor")}
            className="text-xs bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 text-blue-600 dark:text-blue-400 px-4 py-2 rounded-lg font-medium transition shadow-sm"
          >
            Register Base Baseline
          </button>
        </motion.div>
      ) : (
        /* Animated Cards Grid Loop Container */
        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence>
            {competitors.map((comp) => (
              <motion.div 
                key={comp.id || comp.name}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                whileHover={{ y: -5, borderColor: "rgba(59, 130, 246, 0.4)", boxShadow: "0 12px 24px -10px rgba(0,0,0,0.15)" }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
                className="bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800/90 rounded-2xl p-6 relative group flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200"
              >
                {/* Soft blue ambient backlight element */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/[0.03] dark:bg-blue-500/[0.04] blur-[30px] rounded-full pointer-events-none group-hover:bg-blue-500/[0.08] transition-all duration-300" />
                
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                        {comp.name}
                      </h2>
                      <a 
                        href={comp.website} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-[11px] text-zinc-400 dark:text-zinc-500 hover:text-blue-500 transition-colors block break-all max-w-[200px] mt-0.5 font-mono"
                      >
                        {comp.website.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                    
                    <button
                      onClick={() => handleDelete(comp.name)}
                      className="text-zinc-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-400 p-1.5 hover:bg-red-500/5 dark:hover:bg-red-500/10 rounded-lg transition-all text-xs border border-transparent hover:border-red-200 dark:hover:border-red-500/20 cursor-pointer font-mono"
                      title="Purge profile registry"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Status Indicator Bar */}
                  <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/60">
                    <span className="text-[9px] uppercase font-mono tracking-wider text-zinc-400 dark:text-zinc-500 block mb-1.5">
                      Operational State
                    </span>
                    <div className="bg-zinc-50 dark:bg-zinc-950/60 px-3 py-2 rounded-xl text-xs text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-800/50 flex items-center gap-2.5 font-mono">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                      </span>
                      Tracking Baseline Secure
                    </div>
                  </div>
                </div>

                {/* Operations Control Actions Grid */}
                <div className="grid grid-cols-3 gap-2 mt-8">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleScrape(comp.name)}
                    className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-[11px] font-semibold py-2 rounded-xl transition-all cursor-pointer shadow-sm font-mono"
                  >
                    Scrape
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setSelectCompetitor(comp.name);
                      setActivePage("chat");
                    }}
                    className="bg-blue-50 dark:bg-blue-600/10 hover:bg-blue-600 text-blue-600 dark:text-blue-400 hover:text-white text-[11px] font-semibold py-2 rounded-xl transition-all cursor-pointer border border-blue-100 dark:border-blue-500/20 hover:border-blue-600 shadow-sm font-mono"
                  >
                    Chat
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setSelectCompetitor(comp.name);
                      setActivePage("report");
                    }}
                    className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-[11px] font-semibold py-2 rounded-xl transition-all cursor-pointer shadow-sm font-mono"
                  >
                    Report
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </motion.div>
  );
}