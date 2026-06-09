import { useState } from "react";
import Dashboard from "./components/Dashboard";
import AddCompetitor from "./components/AddCompetitor";
import Chat from "./components/Chat";
import Report from "./components/Report"; 

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [selectedCompetitor, setSelectedCompetitor] = useState("");

  return (
    <div className="min-h-screen bg-zinc-950 text-slate-100 p-8">
      {activePage === "dashboard" && (
        <Dashboard 
          setSelectCompetitor={setSelectedCompetitor} // Matches the prop name used in Dashboard.jsx
          setActivePage={setActivePage} 
        />
      )}

      {/* CHANGED THIS FROM "add" TO "add-competitor" TO MATCH THE DASHBOARD BUTTON */}
      {activePage === "add-competitor" && (
        <AddCompetitor 
          setActivePage={setActivePage} 
        />
      )}

      {activePage === "chat" && (
        <Chat 
          competitorName={selectedCompetitor} 
          setActivePage={setActivePage} 
        />
      )}

      {activePage === "report" && (
        <Report 
          competitorName={selectedCompetitor} 
          setActivePage={setActivePage} 
        />
      )}
    </div>
  );
}