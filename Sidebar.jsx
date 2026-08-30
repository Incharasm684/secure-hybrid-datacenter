import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  Network, 
  Layers, 
  KeyRound, 
  ShieldAlert, 
  Boxes, 
  Flame, 
  FileText, 
  Sliders,
  Radio,
  ExternalLink
} from 'lucide-react';

export const Sidebar = () => {
  const navItems = [
    { path: '/', label: 'SOC Dashboard', icon: LayoutDashboard },
    { path: '/architecture', label: 'Hybrid Architecture', icon: Network, highlight: true },
    { path: '/vpc-segmentation', label: 'VPC Segmentation', icon: Layers },
    { path: '/iam', label: 'IAM & RBAC Control', icon: KeyRound },
    { path: '/security-groups', label: 'Cloud Security Groups', icon: ShieldCheck },
    { path: '/kubernetes', label: 'Kubernetes Security', icon: Boxes },
    { path: '/attack-simulation', label: 'Attack Simulator', icon: Flame, badge: 'LIVE' },
    { path: '/logs', label: 'Security Alerts & SIEM', icon: FileText },
    { path: '/recommendations', label: 'Posture & Audit', icon: Sliders },
  ];

  return (
    <aside className="w-64 flex-shrink-0 bg-[#0d131f] border-r border-slate-800 flex flex-col justify-between select-none">
      <div>
        {/* Brand Header */}
        <div className="px-6 py-5 border-b border-slate-800/80 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-sm text-white tracking-wide flex items-center gap-1.5">
              HYBRID SOC
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">2026</span>
            </h1>
            <p className="text-[11px] text-slate-400 font-mono">Cisco Virtual Internship</p>
          </div>
        </div>

        {/* Live Network Status Indicator */}
        <div className="px-5 py-3 mx-3 my-3 rounded-lg bg-slate-900/60 border border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400 animate-ping" />
            <span className="text-xs text-slate-300 font-medium">Hybrid IPSec Tunnel</span>
          </div>
          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
            ACTIVE
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="px-3 space-y-1 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-transparent text-cyan-300 border-l-2 border-cyan-400 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
        <div className="rounded-lg p-3 bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400">
          <p className="font-semibold text-slate-200">Zero-Trust Architecture</p>
          <p className="mt-0.5 text-[10px] text-slate-400">Microsegmentation & Least-Privilege Enforced</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
