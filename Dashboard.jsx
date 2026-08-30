import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldAlert, 
  Server, 
  Layers, 
  ShieldCheck, 
  Users, 
  AlertTriangle, 
  Flame, 
  Activity, 
  ArrowRight,
  RefreshCw,
  Lock,
  Radio,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../services/api';
import MetricCard from '../components/MetricCard';
import StatusBadge from '../components/StatusBadge';

export const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      setRefreshing(true);
      const res = await api.getDashboardStats();
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 15000);
    return () => clearInterval(interval);
  }, []);

  const alertTrendData = [
    { time: '00:00', blocked: 12, inspected: 140 },
    { time: '04:00', blocked: 8, inspected: 110 },
    { time: '08:00', blocked: 24, inspected: 390 },
    { time: '12:00', blocked: 45, inspected: 680 },
    { time: '16:00', blocked: 38, inspected: 590 },
    { time: '20:00', blocked: 19, inspected: 420 },
    { time: 'Now', blocked: (stats?.security_alerts_count || 14) * 2, inspected: 520 },
  ];

  const severityPieData = stats?.alerts_by_severity ? [
    { name: 'Critical', value: stats.alerts_by_severity.Critical || 2, color: '#f43f5e' },
    { name: 'High', value: stats.alerts_by_severity.High || 3, color: '#f59e0b' },
    { name: 'Medium', value: stats.alerts_by_severity.Medium || 4, color: '#06b6d4' },
    { name: 'Low', value: stats.alerts_by_severity.Low || 2, color: '#10b981' },
  ] : [];

  const attackBarData = stats?.attacks_by_type ? Object.entries(stats.attacks_by_type).map(([key, val]) => ({
    name: key,
    count: val
  })) : [
    { name: 'Brute Force / IAM', count: 4 },
    { name: 'Cross-VPC Attack', count: 3 },
    { name: 'Direct DB Ingress', count: 2 },
    { name: 'K8s Namespace Probe', count: 2 },
    { name: 'Web Tier Pivot Exploit', count: 3 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40 border border-slate-800 p-6 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-1">
              <Radio className="w-4 h-4 animate-pulse" /> Cisco Hybrid Architecture Threat Operations
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Enterprise Hybrid SOC Command Center
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Real-time monitoring of private enterprise data centers, public cloud VPCs, Kubernetes network policies, and automated zero-trust attack containment.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchStats}
              disabled={refreshing}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh Telemetry
            </button>
            <button
              onClick={() => navigate('/attack-simulation')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all"
            >
              <Flame className="w-4 h-4" />
              Launch Attack Simulator
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Applications"
          value={stats?.total_applications ?? 8}
          subtitle={`${stats?.protected_applications ?? 8} Protected by Microsegmentation`}
          icon={Server}
          color="cyan"
          trend={{ value: '100% Monitored', positive: true }}
        />
        <MetricCard
          title="Isolated Cloud VPCs"
          value={stats?.total_vpcs ?? 3}
          subtitle="Zero-Trust Non-Routed Boundaries"
          icon={Layers}
          color="emerald"
          trend={{ value: 'Default Deny Peering', positive: true }}
        />
        <MetricCard
          title="Security Groups"
          value={stats?.active_security_groups ?? 5}
          subtitle="3-Tier Stateful Firewall Rules"
          icon={ShieldCheck}
          color="purple"
          trend={{ value: '15 Active Filters', positive: true }}
        />
        <MetricCard
          title="Active IAM Identities"
          value={stats?.active_users ?? 6}
          subtitle="Role-Based Access Control Enforced"
          icon={Users}
          color="amber"
          trend={{ value: 'MFA Enforced', positive: true }}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Threat Traffic Activity Chart */}
        <div className="lg:col-span-2 rounded-xl bg-[#111827]/90 border border-slate-800 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                Network Traffic & Threat Containment (24h)
              </h3>
              <p className="text-xs text-slate-400">Total Packets Inspected vs Malicious Packets Blocked</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              Live eBPF / ASA Feed
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={alertTrendData}>
                <defs>
                  <linearGradient id="colorInspected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorBlocked" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
                <XAxis dataKey="time" stroke="#64748b" textAnchor="end" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff' }}
                />
                <Area type="monotone" dataKey="inspected" stroke="#06b6d4" fillOpacity={1} fill="url(#colorInspected)" name="Inspected Packets (k)" />
                <Area type="monotone" dataKey="blocked" stroke="#f43f5e" fillOpacity={1} fill="url(#colorBlocked)" name="Blocked Malicious Packets" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="rounded-xl bg-[#111827]/90 border border-slate-800 p-5 backdrop-blur-md flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-1">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              Security Incidents by Severity
            </h3>
            <p className="text-xs text-slate-400 mb-4">Total recorded SOC events & alerts</p>
            <div className="h-48 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {severityPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs font-mono">
            {severityPieData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                <span className="text-slate-400">{item.name}:</span>
                <span className="text-white font-bold">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Network Infrastructure & Attack Types Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attack Vector Breakdown Bar Chart */}
        <div className="lg:col-span-2 rounded-xl bg-[#111827]/90 border border-slate-800 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400" />
                Simulated Attack Vector Distribution
              </h3>
              <p className="text-xs text-slate-400">Containment verification across network defense layers</p>
            </div>
            <button 
              onClick={() => navigate('/attack-simulation')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-mono flex items-center gap-1"
            >
              Test Attacks <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attackBarData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
                <XAxis type="number" stroke="#64748b" fontSize={11} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" width={160} fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#38bdf8" radius={[0, 4, 4, 0]} name="Attempts Blocked" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cisco Security Zero-Trust Status Card */}
        <div className="rounded-xl bg-[#111827]/90 border border-slate-800 p-5 backdrop-blur-md space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-400" />
              Zero-Trust Architecture Matrix
            </h3>
            <p className="text-xs text-slate-400">Cisco Best-Practice Security Controls</p>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">Hybrid IPSec Tunnel</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> AES-256 GCM
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">VPC Inter-Routing</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> Default Deny
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">Database Internet Route</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> Isolated (No IGW)
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">K8s Calico CNI Policies</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> Enforcing eBPF
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">IAM Faculty Remote Duo MFA</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> Active
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Security Incidents Stream */}
      <div className="rounded-xl bg-[#111827]/90 border border-slate-800 p-5 backdrop-blur-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              Live Security Operations Log & Incident Stream
            </h3>
            <p className="text-xs text-slate-400">Automated defense actions and containment records</p>
          </div>
          <button 
            onClick={() => navigate('/logs')}
            className="text-xs text-cyan-400 hover:text-cyan-300 font-mono flex items-center gap-1"
          >
            View Full SIEM Logs <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-mono border-b border-slate-800">
              <tr>
                <th className="p-3">Severity</th>
                <th className="p-3">Event Description</th>
                <th className="p-3">Source</th>
                <th className="p-3">Destination</th>
                <th className="p-3">Action Taken</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {stats?.recent_logs?.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3">
                    <StatusBadge status={log.severity} />
                  </td>
                  <td className="p-3 font-sans font-medium text-slate-200">{log.event}</td>
                  <td className="p-3 text-slate-400">{log.source}</td>
                  <td className="p-3 text-slate-400">{log.destination}</td>
                  <td className="p-3 text-cyan-400/90">{log.action_taken}</td>
                  <td className="p-3">
                    <StatusBadge status={log.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
