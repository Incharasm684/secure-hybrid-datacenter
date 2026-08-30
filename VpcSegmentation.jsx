import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  Plus, 
  Server, 
  Database, 
  RefreshCw, 
  ArrowRight,
  AlertTriangle,
  Globe,
  Radio,
  CheckCircle2,
  XCircle,
  HelpCircle
} from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export const VpcSegmentation = () => {
  const [vpcs, setVpcs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVpc, setSelectedVpc] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newVpc, setNewVpc] = useState({
    id: '',
    name: '',
    cidr: '10.4.0.0/16',
    description: '',
    subnet_count: 2,
    security_status: 'Protected'
  });

  const fetchVpcs = async () => {
    try {
      setLoading(true);
      const res = await api.getVpcs();
      setVpcs(res.data);
    } catch (err) {
      console.error('Failed to load VPCs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVpcs();
  }, []);

  const handleToggleIsolation = async (vpcId) => {
    try {
      await api.toggleVpcIsolation(vpcId);
      fetchVpcs();
    } catch (err) {
      console.error('Failed to toggle isolation:', err);
    }
  };

  const handleCreateVpc = async (e) => {
    e.preventDefault();
    try {
      await api.createVpc({
        ...newVpc,
        id: newVpc.id || `vpc-${Date.now()}`
      });
      setIsModalOpen(false);
      setNewVpc({ id: '', name: '', cidr: '10.4.0.0/16', description: '', subnet_count: 2, security_status: 'Protected' });
      fetchVpcs();
    } catch (err) {
      alert('Error creating VPC: ' + (err.response?.data?.detail || err.message));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            VPC Segmentation & Network Boundaries
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Zero-Trust Virtual Private Cloud isolation. Enforces non-routable CIDRs, separate route tables, and strict peering controls between academic tiers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchVpcs}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20"
          >
            <Plus className="w-4 h-4" />
            Provision New VPC
          </button>
        </div>
      </div>

      {/* VPC Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {vpcs.map((vpc) => (
          <div 
            key={vpc.id}
            className={`rounded-xl bg-[#111827]/90 border transition-all p-5 flex flex-col justify-between backdrop-blur-md shadow-xl ${
              vpc.is_isolated ? 'border-slate-800 hover:border-emerald-500/50' : 'border-amber-500/40'
            }`}
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {vpc.id}
                  </span>
                  <h3 className="text-base font-bold text-white mt-2">{vpc.name}</h3>
                </div>
                <StatusBadge status={vpc.security_status} />
              </div>

              <p className="text-xs text-slate-400 mt-2 min-h-[36px]">{vpc.description}</p>

              {/* Specs */}
              <div className="mt-4 p-3 rounded-lg bg-slate-900/80 border border-slate-800/80 space-y-2 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">CIDR Block:</span>
                  <span className="text-cyan-300 font-bold">{vpc.cidr}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Subnet Count:</span>
                  <span className="text-slate-200">{vpc.subnet_count} Subnets (Public/Private)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Inter-VPC Peering:</span>
                  <span className={vpc.is_isolated ? "text-emerald-400" : "text-amber-400"}>
                    {vpc.is_isolated ? "DISABLED (Isolated)" : "PEERING ACTIVE"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Default Route:</span>
                  <span className="text-slate-300">Local Only (0.0.0.0/0 via IGW/None)</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-400">
                Isolation Lock: <strong className={vpc.is_isolated ? "text-emerald-400" : "text-amber-400"}>{vpc.is_isolated ? "ACTIVE" : "RELAXED"}</strong>
              </span>
              <button
                onClick={() => handleToggleIsolation(vpc.id)}
                className={`text-xs px-3 py-1 rounded font-medium transition-all ${
                  vpc.is_isolated
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {vpc.is_isolated ? 'Modify Routing' : 'Enforce Strict Isolation'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Inter-VPC Communication Policy Matrix */}
      <div className="rounded-xl bg-[#111827]/90 border border-slate-800 p-5 backdrop-blur-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Inter-VPC Zero-Trust Traffic Matrix
            </h3>
            <p className="text-xs text-slate-400">Demonstrates that applications in different VPCs cannot automatically communicate without explicit transit authorization.</p>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Enforcing Default Deny
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Source VPC</th>
                <th className="p-3">Destination VPC</th>
                <th className="p-3">CIDR Boundary</th>
                <th className="p-3">Traffic Policy</th>
                <th className="p-3">Status</th>
                <th className="p-3">Enforcement Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              <tr className="hover:bg-slate-800/40">
                <td className="p-3 font-semibold text-cyan-300">VPC 1: Student (10.1.0.0/16)</td>
                <td className="p-3 font-semibold text-purple-300">VPC 2: Research (10.2.0.0/16)</td>
                <td className="p-3 text-slate-300">Cross-VPC Boundary</td>
                <td className="p-3 text-rose-400 font-bold">DENY ALL</td>
                <td className="p-3"><StatusBadge status="Blocked" /></td>
                <td className="p-3 text-slate-400 font-sans">Research HPC workload isolation (prevents student portal pivot)</td>
              </tr>
              <tr className="hover:bg-slate-800/40">
                <td className="p-3 font-semibold text-cyan-300">VPC 1: Student (10.1.0.0/16)</td>
                <td className="p-3 font-semibold text-rose-300">VPC 3: Admin (10.3.0.0/16)</td>
                <td className="p-3 text-slate-300">Cross-VPC Boundary</td>
                <td className="p-3 text-rose-400 font-bold">DENY ALL</td>
                <td className="p-3"><StatusBadge status="Blocked" /></td>
                <td className="p-3 text-slate-400 font-sans">ERP & Payroll data protection (zero cross-routing allowed)</td>
              </tr>
              <tr className="hover:bg-slate-800/40">
                <td className="p-3 font-semibold text-purple-300">VPC 2: Research (10.2.0.0/16)</td>
                <td className="p-3 font-semibold text-rose-300">VPC 3: Admin (10.3.0.0/16)</td>
                <td className="p-3 text-slate-300">Cross-VPC Boundary</td>
                <td className="p-3 text-rose-400 font-bold">DENY ALL</td>
                <td className="p-3"><StatusBadge status="Blocked" /></td>
                <td className="p-3 text-slate-400 font-sans">AI training sandbox cannot touch financial payroll ledger</td>
              </tr>
              <tr className="hover:bg-slate-800/40">
                <td className="p-3 font-semibold text-slate-300">On-Premises DC (192.168.1.0/24)</td>
                <td className="p-3 font-semibold text-rose-300">VPC 3: Admin (10.3.0.0/16)</td>
                <td className="p-3 text-slate-300">Hybrid IPSec Tunnel</td>
                <td className="p-3 text-emerald-400 font-bold">ALLOW (Port 443 / VPN)</td>
                <td className="p-3"><StatusBadge status="Allowed" /></td>
                <td className="p-3 text-slate-400 font-sans">Authorized administrative ERP console via encrypted IPSec VPN</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision VPC Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Provision New Simulated VPC">
        <form onSubmit={handleCreateVpc} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">VPC Identifier</label>
            <input
              type="text"
              required
              placeholder="e.g. vpc-analytics"
              value={newVpc.id}
              onChange={(e) => setNewVpc({ ...newVpc, id: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white font-mono focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">VPC Name</label>
            <input
              type="text"
              required
              placeholder="e.g. VPC 4: Analytics Services"
              value={newVpc.name}
              onChange={(e) => setNewVpc({ ...newVpc, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">CIDR Block</label>
              <input
                type="text"
                required
                value={newVpc.cidr}
                onChange={(e) => setNewVpc({ ...newVpc, cidr: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-cyan-400 font-mono focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Subnet Count</label>
              <input
                type="number"
                min="1"
                max="8"
                value={newVpc.subnet_count}
                onChange={(e) => setNewVpc({ ...newVpc, subnet_count: parseInt(e.target.value) || 2 })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white font-mono focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description & Purpose</label>
            <textarea
              rows="3"
              placeholder="Purpose of this VPC segment..."
              value={newVpc.description}
              onChange={(e) => setNewVpc({ ...newVpc, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
            ></textarea>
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
              Deploy Isolated VPC
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default VpcSegmentation;
