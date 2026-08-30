import React, { useState, useEffect } from 'react';
import { 
  KeyRound, 
  ShieldCheck, 
  ShieldAlert, 
  UserPlus, 
  Trash2, 
  Lock, 
  Unlock, 
  Users, 
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Fingerprint
} from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export const IamManagement = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'Faculty User',
    department: 'Computer Science Faculty',
    status: 'Active',
    mfa_enabled: true
  });

  const fetchUsersAndRoles = async () => {
    try {
      setLoading(true);
      const [usersRes, rolesRes] = await Promise.all([
        api.getUsers(),
        api.getRoles()
      ]);
      setUsers(usersRes.data);
      setRoles(rolesRes.data);
    } catch (err) {
      console.error('Failed to load IAM data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersAndRoles();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.createUser(newUser);
      setIsModalOpen(false);
      setNewUser({
        name: '',
        email: '',
        role: 'Faculty User',
        department: 'Computer Science Faculty',
        status: 'Active',
        mfa_enabled: true
      });
      fetchUsersAndRoles();
    } catch (err) {
      alert('Error creating user: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (window.confirm(`Are you sure you want to remove IAM identity "${userName}"?`)) {
      try {
        await api.deleteUser(userId);
        fetchUsersAndRoles();
      } catch (err) {
        alert('Error deleting user: ' + (err.response?.data?.detail || err.message));
      }
    }
  };

  const handleToggleMfa = async (userId) => {
    try {
      await api.toggleMfa(userId);
      fetchUsersAndRoles();
    } catch (err) {
      console.error('Failed to toggle MFA:', err);
    }
  };

  const roleDefinitions = [
    {
      role: 'Administrator',
      color: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-400',
      description: 'Full administrative rights across users, VPCs, firewall rules, and clusters.',
      grants: ['iam:ManageUsers', 'vpc:ManageNetwork', 'secgroup:FullAccess', 'k8s:ClusterAdmin', 'audit:ViewAllLogs'],
      denials: []
    },
    {
      role: 'Network Engineer',
      color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
      description: 'Manages routing tables, IPSec hybrid tunnels, and Security Group policies.',
      grants: ['vpc:ConfigureRouting', 'secgroup:ManageFirewall', 'vpn:ManageIPSecTunnel', 'k8s:ManageNetworkPolicies'],
      denials: ['iam:ManageUsers']
    },
    {
      role: 'Application Developer',
      color: 'border-purple-500/40 bg-purple-500/10 text-purple-400',
      description: 'Deploys workloads into Dev namespace and views diagnostic logs.',
      grants: ['app:DeployWorkload', 'app:ViewLogs', 'secgroup:ViewRules'],
      denials: ['infra:ModifySettings', 'vpc:ManageNetwork', 'secgroup:FullAccess']
    },
    {
      role: 'Faculty User',
      color: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
      description: 'Accesses campus learning portals, research datasets, and remote VPN.',
      grants: ['portal:AccessTeachingApps', 'research:AccessDataset', 'vpn:RemoteAccess'],
      denials: ['admin:InfrastructureAccess', 'vpc:ManageNetwork', 'secgroup:FullAccess']
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-cyan-400" />
            Identity & Access Management (IAM) & RBAC
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Role-Based Access Control (RBAC) enforcing the Principle of Least Privilege across enterprise administrators, network engineers, developers, and faculty.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchUsersAndRoles}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20"
          >
            <UserPlus className="w-4 h-4" />
            Provision IAM User
          </button>
        </div>
      </div>

      {/* Role Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {roleDefinitions.map((item) => (
          <div key={item.role} className={`rounded-xl border p-4 backdrop-blur-md bg-[#111827]/90 ${item.color.split(' ')[0]}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">{item.role}</h3>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${item.color}`}>
                RBAC
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 min-h-[32px]">{item.description}</p>
            
            <div className="mt-3 pt-3 border-t border-slate-800 space-y-1.5 text-[11px] font-mono">
              <p className="text-slate-400 text-[10px] uppercase font-semibold">Allowed Capabilities:</p>
              {item.grants.map((g) => (
                <div key={g} className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{g}</span>
                </div>
              ))}
              {item.denials.map((d) => (
                <div key={d} className="flex items-center gap-1 text-rose-400">
                  <XCircle className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{d}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* User Directory Table */}
      <div className="rounded-xl bg-[#111827]/90 border border-slate-800 p-5 backdrop-blur-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              Active IAM User Accounts & MFA Status
            </h3>
            <p className="text-xs text-slate-400">Role assignments, Duo Multi-Factor Authentication tokens, and active status.</p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Total Identities: <strong className="text-white">{users.length}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">User Identity</th>
                <th className="p-3">Email Address</th>
                <th className="p-3">Assigned Role</th>
                <th className="p-3">Department</th>
                <th className="p-3">MFA Enforced</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3 font-semibold text-white flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400 font-mono text-xs">
                      {u.name.charAt(0)}
                    </div>
                    {u.name}
                  </td>
                  <td className="p-3 text-slate-400 font-mono text-xs">{u.email}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-xs font-mono font-medium bg-slate-800 text-cyan-300 border border-slate-700">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3 text-slate-300 text-xs">{u.department}</td>
                  <td className="p-3 font-mono">
                    <button
                      onClick={() => handleToggleMfa(u.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                        u.mfa_enabled
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                      }`}
                    >
                      <Fingerprint className="w-3.5 h-3.5" />
                      {u.mfa_enabled ? 'Duo MFA Active' : 'MFA Disabled'}
                    </button>
                  </td>
                  <td className="p-3">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="p-3 text-right font-mono">
                    <button
                      onClick={() => handleDeleteUser(u.id, u.name)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 transition-colors"
                      title="Revoke IAM Identity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision IAM User Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Provision New IAM User Identity">
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Dr. Alan Turing"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Corporate Email Address</label>
            <input
              type="email"
              required
              placeholder="e.g. alan.turing@cisco-hybrid.internal"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white font-mono focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Assigned Role</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-cyan-300 font-mono focus:border-cyan-500 focus:outline-none"
              >
                <option value="Administrator">Administrator</option>
                <option value="Network Engineer">Network Engineer</option>
                <option value="Application Developer">Application Developer</option>
                <option value="Faculty User">Faculty User</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
              <input
                type="text"
                value={newUser.department}
                onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-cyan-400" />
              <span className="text-xs text-slate-300">Enforce Duo Multi-Factor Authentication (MFA)</span>
            </div>
            <input
              type="checkbox"
              checked={newUser.mfa_enabled}
              onChange={(e) => setNewUser({ ...newUser, mfa_enabled: e.target.checked })}
              className="w-4 h-4 accent-cyan-500 cursor-pointer"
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
              Save IAM Identity
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default IamManagement;
