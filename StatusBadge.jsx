import React from 'react';

export const StatusBadge = ({ status, variant }) => {
  const getStyle = () => {
    const s = (status || '').toLowerCase();
    if (s.includes('healthy') || s.includes('active') || s.includes('allowed') || s.includes('contained') || s.includes('applied') || s.includes('protected')) {
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    }
    if (s.includes('critical') || s.includes('compromised') || s.includes('dropped') || s.includes('blocked') || s.includes('deny')) {
      return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    }
    if (s.includes('high') || s.includes('isolated') || s.includes('quarantined') || s.includes('pending') || s.includes('warning')) {
      return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    }
    if (s.includes('medium') || s.includes('monitoring') || s.includes('checking')) {
      return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
    }
    if (s.includes('suspended') || s.includes('inactive')) {
      return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    }
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStyle()}`}>
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current animate-pulse"></span>
      {status}
    </span>
  );
};

export default StatusBadge;
