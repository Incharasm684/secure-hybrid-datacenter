import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Plus, 
  Trash2, 
  Server, 
  Database, 
  Globe, 
  RefreshCw, 
  ArrowRight,
  Lock,
  CheckCircle2,
  XCircle,
  Layers
} from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export const SecurityGroups = () => {
  const [securityGroups, setSecurityGroups] = useState([]);
  const [selectedSg, setSelectedSg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRule, setNewRule] = useState({
    security_group_id: '',
    direction: 'inbound',
    protocol: 'TCP',
    port: '443',
    source: '0.0.0.0/0',
    destination: '0.0.0.0/0',
    action: 'ALLOW',
    description: ''
  });

  const fetchSecurityGroups = async () => {
    try {
      setLoading(true);
      const res = await api.getSecurityGroups();
      setSecurityGroups(res.data);
      if (res.data.length > 0 && !selectedSg) {
        setSelectedSg(res.data[0]);
      } else if (selectedSg) {
        const updated = res.data.find(s => s.id === selectedSg.id);
        if (updated) setSelectedSg(updated);
      }
    } catch (err) {
      console.error('Failed to load Security Groups:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityGroups();
  }, []);

  const handleAddRule = async (e) => {
    e.preventDefault();
    try {
      await api.addSecurityRule(selectedSg.id, {
        ...newRule,
        security_group_id: selectedSg.id
      });
      setIsModalOpen(false);
      setNewRule({
        security_group_id: '',
        direction: 'inbound',
        protocol: 'TCP',
        port: '443',
        source: '0.0.0.0/0',
        destination: '0.0.0.0/0',
        action: 'ALLOW',
        description: ''
      });
      fetchSecurityGroups();
    } catch (err) {
      alert('Error adding rule: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleDeleteRule = async (ruleId) => {
    if (window.confirm('Delete this firewall rule?')) {
      try {
        await api.deleteSecurityRule(ruleId);
        fetchSecurityGroups();
      } catch (err) {
        alert('Error deleting rule: ' + (err.response?.data?.detail || err.message));
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            Cloud Security Groups & Stateful Firewall Policies
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Enforces 3-Tier microsegmentation. Ensures direct public internet access to databases is strictly blocked while permitting authorized application layer traffic.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchSecurityGroups}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={!selectedSg}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            Add Firewall Rule
          </button>
        </div>
      </div>

      {/* 3-Tier Architecture Visual Verification Flow */}
      <div className="rounded-xl bg-gradient-to-r from-slate-900 via-[#111827] to-slate-900 border border-slate-800 p-5 backdrop-blur-md shadow-xl">
        <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Lock className="w-4 h-4" /> 3-Tier Isolation Verification: Direct DB Access Prohibited
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative">
          {/* Tier 1: Public Web */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-cyan-500/30 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 font-bold">
                TIER 1: PUBLIC WEB
              </span>
              <Globe className="w-4 h-4 text-cyan-400" />
            </div>
            <h4 className="text-sm font-bold text-white">sg-web-public</h4>
            <p className="text-xs text-slate-400 mt-1">Accepts HTTPS (443) and HTTP (80) from Public Internet.</p>
            <div className="mt-3 text-[11px] font-mono space-y-1 text-slate-300">
              <div className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Inbound 80/443: 0.0.0.0/0
              </div>
              <div className="text-rose-400 flex items-center gap-1">
                <XCircle className="w-3 h-3" /> Inbound SSH (22): BLOCKED
              </div>
            </div>
          </div>

          {/* Tier 2: App Tier */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-emerald-500/30 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">
                TIER 2: APPLICATION API
              </span>
              <Server className="w-4 h-4 text-emerald-400" />
            </div>
            <h4 className="text-sm font-bold text-white">sg-app-internal</h4>
            <p className="text-xs text-slate-400 mt-1">Accepts microservice traffic strictly from sg-web-public on Port 8080.</p>
            <div className="mt-3 text-[11px] font-mono space-y-1 text-slate-300">
              <div className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Inbound 8080: sg-web-public
              </div>
              <div className="text-rose-400 flex items-center gap-1">
                <XCircle className="w-3 h-3" /> Inbound Public Internet: BLOCKED
              </div>
            </div>
          </div>

          {/* Tier 3: Isolated Database */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-purple-500/40 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 font-bold">
                TIER 3: ISOLATED DATABASE
              </span>
              <Database className="w-4 h-4 text-purple-400" />
            </div>
            <h4 className="text-sm font-bold text-white">sg-db-isolated</h4>
            <p className="text-xs text-slate-400 mt-1">Permits SQL traffic (5432) strictly from sg-app-internal. Zero public ingress.</p>
            <div className="mt-3 text-[11px] font-mono space-y-1 text-slate-300">
              <div className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Inbound 5432: sg-app-internal
              </div>
              <div className="text-rose-400 font-bold flex items-center gap-1">
                <XCircle className="w-3 h-3" /> Direct Internet (0.0.0.0/0): ZERO ROUTE
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Group Selector & Rules Table */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left SG List */}
        <div className="space-y-2">
          <p className="text-xs font-mono text-slate-400 uppercase font-semibold px-1">Active Security Groups</p>
          {securityGroups.map((sg) => (
            <div
              key={sg.id}
              onClick={() => setSelectedSg(sg)}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                selectedSg?.id === sg.id
                  ? 'bg-slate-800/90 border-cyan-500/50 shadow-md'
                  : 'bg-[#111827]/70 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white font-mono">{sg.id}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-400">
                  {sg.rules?.length || 0} rules
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 font-semibold">{sg.name}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{sg.description}</p>
            </div>
          ))}
        </div>

        {/* Right Rules Table */}
        <div className="lg:col-span-3 rounded-xl bg-[#111827]/90 border border-slate-800 p-5 backdrop-blur-md">
          {selectedSg ? (
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    {selectedSg.name}
                    <span className="text-xs font-mono font-normal text-cyan-400">({selectedSg.id})</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{selectedSg.description}</p>
                </div>
                <StatusBadge status="Stateful Inspection" />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-3">Direction</th>
                      <th className="p-3">Protocol</th>
                      <th className="p-3">Port Range</th>
                      <th className="p-3">Source / Destination</th>
                      <th className="p-3">Action</th>
                      <th className="p-3">Policy Rationale</th>
                      <th className="p-3 text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {selectedSg.rules?.map((rule) => (
                      <tr key={rule.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3 font-semibold uppercase text-slate-300">
                          <span className={`px-2 py-0.5 rounded text-[10px] ${
                            rule.direction === 'inbound' ? 'bg-cyan-500/10 text-cyan-400' : 'bg-purple-500/10 text-purple-400'
                          }`}>
                            {rule.direction}
                          </span>
                        </td>
                        <td className="p-3 text-slate-200">{rule.protocol}</td>
                        <td className="p-3 font-bold text-cyan-300">{rule.port}</td>
                        <td className="p-3 text-slate-300">{rule.direction === 'inbound' ? rule.source : rule.destination}</td>
                        <td className="p-3">
                          <StatusBadge status={rule.action} />
                        </td>
                        <td className="p-3 text-slate-400 font-sans text-xs">{rule.description}</td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleDeleteRule(rule.id)}
                            className="p-1 rounded text-slate-500 hover:text-rose-400 transition-colors"
                            title="Remove Rule"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-500">
              Select a security group to inspect rules
            </div>
          )}
        </div>
      </div>

      {/* Add Security Rule Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Add Firewall Rule to ${selectedSg?.id}`}>
        <form onSubmit={handleAddRule} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Direction</label>
              <select
                value={newRule.direction}
                onChange={(e) => setNewRule({ ...newRule, direction: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-cyan-300 font-mono focus:border-cyan-500 focus:outline-none"
              >
                <option value="inbound">Inbound (Ingress)</option>
                <option value="outbound">Outbound (Egress)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Action</label>
              <select
                value={newRule.action}
                onChange={(e) => setNewRule({ ...newRule, action: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-emerald-400 font-mono focus:border-cyan-500 focus:outline-none"
              >
                <option value="ALLOW">ALLOW</option>
                <option value="DENY">DENY</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Protocol</label>
              <select
                value={newRule.protocol}
                onChange={(e) => setNewRule({ ...newRule, protocol: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white font-mono focus:border-cyan-500 focus:outline-none"
              >
                <option value="TCP">TCP</option>
                <option value="UDP">UDP</option>
                <option value="ICMP">ICMP</option>
                <option value="ALL">ALL Traffic</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Port / Port Range</label>
              <input
                type="text"
                required
                placeholder="e.g. 443 or 8080 or 5432"
                value={newRule.port}
                onChange={(e) => setNewRule({ ...newRule, port: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white font-mono focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Source / Destination (CIDR or SG ID)
            </label>
            <input
              type="text"
              required
              placeholder="e.g. sg-web-public or 10.1.0.0/16 or 0.0.0.0/0"
              value={newRule.direction === 'inbound' ? newRule.source : newRule.destination}
              onChange={(e) => {
                if (newRule.direction === 'inbound') {
                  setNewRule({ ...newRule, source: e.target.value });
                } else {
                  setNewRule({ ...newRule, destination: e.target.value });
                }
              }}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-cyan-300 font-mono focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Policy Description / Justification</label>
            <input
              type="text"
              placeholder="e.g. Allow API communication from Web Tier"
              value={newRule.description}
              onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20"
            >
              Save Rule
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SecurityGroups;
