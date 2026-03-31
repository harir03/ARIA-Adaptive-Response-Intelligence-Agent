"use client";

import { TbBell, TbSearch, TbUser, TbClock, TbDatabase, TbFlame } from "react-icons/tb";
import { useState, useEffect } from "react";
import { fetchDataMode, toggleDataMode } from "@/lib/api";

export function Header() {
  const [currentTime, setCurrentTime] = useState("");
  const [dataMode, setDataMode] = useState("real");
  const [isLoadingMode, setIsLoadingMode] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  useEffect(() => {
    fetchDataMode()
      .then((res) => setDataMode(res.mode))
      .catch((err) => console.error("Could not fetch data mode", err));
  }, []);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleModeChange = async () => {
    setIsLoadingMode(true);
    const newMode = dataMode === "real" ? "demo" : "real";
    try {
      await toggleDataMode(newMode);
      setDataMode(newMode);
      window.location.reload();
    } catch (error) {
      console.error("Failed to toggle data mode", error);
    } finally {
      setIsLoadingMode(false);
    }
  };

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
      {/* Left: Search */}
      <div className="relative w-72">
        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search batches, parameters..."
          className="w-full pl-10 pr-4 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-300 text-slate-700 placeholder:text-slate-400"
        />
      </div>

      {/* Right: Status + Notifications + User */}
      <div className="flex items-center gap-4">
        {/* Environment Toggle */}
        <button
          onClick={handleModeChange}
          disabled={isLoadingMode}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all disabled:opacity-50 ${
            dataMode === "real"
              ? "bg-rose-50 border-rose-100 text-rose-700 hover:bg-rose-100"
              : "bg-blue-50 border-blue-100 text-blue-700 hover:bg-blue-100"
          }`}
          title="Toggle between Real API Data and Synthetic Demo Data"
        >
          {dataMode === "real" ? (
            <><TbFlame className="w-4 h-4" /> <span className="text-[11px] font-bold">Real Data</span></>
          ) : (
            <><TbDatabase className="w-4 h-4" /> <span className="text-[11px] font-bold">Demo Data</span></>
          )}
        </button>

        {/* Clock */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100">
          <TbClock className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[11px] font-mono font-bold text-slate-600 w-16 text-center">
            {currentTime}
          </span>
        </div>

        {/* Active batch indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-lg border border-emerald-100">
          <span className="status-dot active" />
          <span className="text-[11px] font-bold text-emerald-700">
            1 Batch Running
          </span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className={`relative p-2 rounded-lg transition-colors ${
              isNotificationsOpen ? "bg-slate-100 text-slate-700" : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
            }`}
          >
            <TbBell className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-amber-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
              2
            </span>
          </button>

          {/* Notifications Dropdown */}
          {isNotificationsOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-800">Notifications</span>
                <span className="text-[10px] font-medium text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full">2 New</span>
              </div>
              <div className="max-h-[300px] overflow-y-auto">
                <div className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-100 flex flex-shrink-0 items-center justify-center mt-0.5">
                      <TbFlame className="w-4 h-4 text-amber-600" />
                    </div>
                    <div>
                      <h4 className="text-[13px] font-bold text-slate-800 mb-0.5">Energy Spike Detected</h4>
                      <p className="text-[11px] text-slate-500 leading-snug">
                        Batch B1991 is consuming 15% more energy than predicted. Consider lowering conveyor speed.
                      </p>
                      <span className="text-[10px] text-slate-400 mt-2 block font-medium">2 mins ago</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer opacity-70">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex flex-shrink-0 items-center justify-center mt-0.5">
                      <TbDatabase className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div>
                      <h4 className="text-[13px] font-bold text-slate-800 mb-0.5">Dataset Synced</h4>
                      <p className="text-[11px] text-slate-500 leading-snug">
                        Successfully fetched the latest 2000 records from the backend database.
                      </p>
                      <span className="text-[10px] text-slate-400 mt-2 block font-medium">1 hour ago</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
                <button className="text-[11px] font-bold text-slate-500 hover:text-slate-800 transition-colors">
                  Mark all as read
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User */}
        <div className="flex items-center gap-2 pl-4 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
            <TbUser className="w-4 h-4 text-slate-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-slate-700">Operator</span>
            <span className="text-[10px] text-slate-400">Shift A</span>
          </div>
        </div>
      </div>
    </header>
  );
}
