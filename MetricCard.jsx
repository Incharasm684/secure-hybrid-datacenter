import React from 'react';

export const MetricCard = ({ title, value, subtitle, icon: Icon, color = 'cyan', trend }) => {
  const colorMap = {
    cyan: 'from-cyan-500/10 to-transparent border-cyan-500/30 text-cyan-400',
    emerald: 'from-emerald-500/10 to-transparent border-emerald-500/30 text-emerald-400',
    rose: 'from-rose-500/10 to-transparent border-rose-500/30 text-rose-400',
    amber: 'from-amber-500/10 to-transparent border-amber-500/30 text-amber-400',
    purple: 'from-purple-500/10 to-transparent border-purple-500/30 text-purple-400',
  };

  const borderGlow = colorMap[color] || colorMap.cyan;

  return (
    <div className={`relative overflow-hidden rounded-xl bg-[#111827]/80 backdrop-blur-md border p-5 transition-all hover:scale-[1.01] hover:border-slate-600 bg-gradient-to-b ${borderGlow}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-white">{value}</span>
            {trend && (
              <span className={`text-xs font-medium ${trend.positive ? 'text-emerald-400' : 'text-rose-400'}`}>
                {trend.value}
              </span>
            )}
          </div>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {Icon && (
          <div className="p-3 rounded-lg bg-slate-800/80 border border-slate-700/50 shadow-inner">
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </div>
  );
};

export default MetricCard;
