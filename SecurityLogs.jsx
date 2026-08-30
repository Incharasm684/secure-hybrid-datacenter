import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  RefreshCw, 
  ShieldAlert, 
  Info,
  ChevronDown
} from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export const SecurityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = {
        limit: 100,
        severity: severityFilter !== 'ALL' ? severityFilter : undefined,
        search: searchTerm.trim() ? searchTerm.trim() : undefined,
      };
      const res = await api.getLogs(params);
      setLogs(res.data);
    } catch (err) {
      console.error('Failed to load security logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [severityFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchLogs();
  };

  const handleClearLogs = async () => {
    if (window.confirm('Are you sure you want to clear all recorded SOC security logs?')) {
      try {
        await api.clearLogs();
        fetchLogs();
      } catch (err) {
        alert('Failed to clear logs: ' + err.message);
      }
    }
  };

  const handleExportCsv = () => {
    if (!logs.length) return;
    const headers = ['ID', 'Timestamp', 'Event', 'Severity', 'Source', 'Destination', 'Attack Type', 'Status', 'Action Taken', 'Details'];
    const rows = logs.map(l => [
      l.id,
      new Date(l.timestamp).toISOString(),
      `"${l.event.replace(/"/g, '""')}"`,
      l.severity,
      `"${l.source}"`,
      `"${l.destination}"`,
      `"${l.attack_type}"`,
      l.status,
      `"${l.action_taken.replace(/"/g, '""')}"`,
      `"${(l.details || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `hybrid_dc_security_logs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            Security Alerts, SIEM & Incident Audit Logs
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Centralized security telemetry recorded from Cisco ASA, Cloud Security Groups, IAM RBAC Enforcer, and Kubernetes Calico CNI.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchLogs}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            Export CSV
          </button>
          <button
            onClick={handleClearLogs}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-medium border border-rose-500/30"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-xl bg-[#111827]/90 border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between backdrop-blur-md">
        {/* Severity Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono">
          {['ALL', 'Critical', 'High', 'Medium', 'Low'].map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                severityFilter === sev
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full md:w-80">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search logs, IPs, events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs"
          >
            Filter
          </button>
        </form>
      </div>

      {/* Logs Data Table */}
      <div className="rounded-xl bg-[#111827]/90 border border-slate-800 p-5 backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Severity</th>
                <th className="p-3 font-sans font-semibold">Incident / Event</th>
                <th className="p-3">Source</th>
                <th className="p-3">Destination</th>
                <th className="p-3">Attack Type</th>
                <th className="p-3">Enforcement Action</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="p-3">
                    <StatusBadge status={log.severity} />
                  </td>
                  <td className="p-3 font-medium text-white">{log.event}</td>
                  <td className="p-3 font-mono text-xs text-slate-300">{log.source}</td>
                  <td className="p-3 font-mono text-xs text-slate-300">{log.destination}</td>
                  <td className="p-3 font-mono text-xs text-cyan-300">{log.attack_type}</td>
                  <td className="p-3 font-mono text-xs text-slate-400">{log.action_taken}</td>
                  <td className="p-3">
                    <StatusBadge status={log.status} />
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => setSelectedLog(log)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                      title="Inspect Event Packet Details"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan="9" className="p-8 text-center text-slate-500 font-mono">
                    No security alerts found matching the active filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Detail Inspector Modal */}
      <Modal isOpen={!!selectedLog} onClose={() => setSelectedLog(null)} title="Security Incident Forensic Inspector">
        {selectedLog && (
          <div className="space-y-4 font-mono text-xs">
            <div className="p-4 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Incident Event:</span>
                <span className="font-bold text-white font-sans">{selectedLog.event}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Severity Classification:</span>
                <StatusBadge status={selectedLog.severity} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Recorded Timestamp:</span>
                <span className="text-cyan-300">{new Date(selectedLog.timestamp).toUTCString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Source Network Address:</span>
                <span className="text-rose-400 font-bold">{selectedLog.source}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Destination Resource:</span>
                <span className="text-cyan-300 font-bold">{selectedLog.destination}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Containment Action:</span>
                <span className="text-emerald-400">{selectedLog.action_taken}</span>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
              <h4 className="text-slate-400 uppercase font-semibold text-[10px] mb-1">Forensic Analysis Details</h4>
              <p className="text-slate-200 font-sans leading-relaxed">
                {selectedLog.details || 'Packet payload inspected by automated Cisco security gateway. Zero lateral spread confirmed.'}
              </p>
            </div>

            <div className="flex justify-end pt-3">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
              >
                Close Inspector
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SecurityLogs;
