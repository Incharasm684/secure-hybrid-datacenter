import React, { useState, useEffect } from 'react';
import { Shield, Bell, CheckCircle2, RefreshCw, Cpu, Wifi } from 'lucide-react';
import api from '../services/api';

export const Header = () => {
  const [score, setScore] = useState(85);
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchScore = async () => {
      try {
        const res = await api.getDashboardStats();
        if (res.data?.security_score) {
          setScore(res.data.security_score);
        }
      } catch (err) {
        // use default fallback
      }
    };
    fetchScore();
  }, []);

  const getScoreColor = () => {
    if (score >= 85) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
    if (score >= 70) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
  };

  return (
    <header className="h-16 border-b border-slate-800 bg-[#0c121e]/90 backdrop-blur-md px-6 flex items-center justify-between z-10 select-none">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Enterprise Security Gateway
          </span>
        </div>
        <span className="text-slate-600">|</span>
        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
          <Wifi className="w-3.5 h-3.5 text-cyan-400" />
          <span>IPSec VPN: Encrypted (AES-256)</span>
        </div>
      </div>

      <div className="flex items-center gap-5">
        {/* Security Score Pill */}
        <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium font-mono ${getScoreColor()}`}>
          <Shield className="w-3.5 h-3.5" />
          <span>Security Score: <strong className="text-white font-bold">{score}/100</strong></span>
        </div>

        {/* Live Clock */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300">
          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          <span>{time}</span>
        </div>

        {/* Status Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Cisco ASA Active</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
