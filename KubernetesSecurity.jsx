import React, { useState, useEffect } from 'react';
import { 
  Boxes, 
  ShieldCheck, 
  ShieldAlert, 
  Play, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Layers, 
  Server, 
  Cpu,
  Lock,
  ArrowRight,
  Radio
} from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export const KubernetesSecurity = () => {
  const [namespaces, setNamespaces] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  // Traffic Tester State
  const [sourcePodId, setSourcePodId] = useState('');
  const [targetPodId, setTargetPodId] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);

  const fetchK8sData = async () => {
    try {
      setLoading(true);
      const [nsRes, polRes] = await Promise.all([
        api.getK8sNamespaces(),
        api.getK8sPolicies()
      ]);
      setNamespaces(nsRes.data);
      setPolicies(polRes.data);

      // default selections for tester
      if (nsRes.data.length > 0) {
        const allPods = nsRes.data.flatMap(n => n.pods || []);
        if (allPods.length >= 2) {
          setSourcePodId(allPods[3]?.id || allPods[0]?.id); // dev pod
          setTargetPodId(allPods[2]?.id || allPods[1]?.id); // prod pod
        }
      }
    } catch (err) {
      console.error('Failed to load K8s data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchK8sData();
  }, []);

  const handleTestTraffic = async () => {
    if (!sourcePodId || !targetPodId) return;
    try {
      setTesting(true);
      setTestResult(null);
      const res = await api.testK8sTraffic({
        source_pod_id: sourcePodId,
        target_pod_id: targetPodId
      });
      setTestResult(res.data);
    } catch (err) {
      alert('Error testing traffic: ' + (err.response?.data?.detail || err.message));
    } finally {
      setTesting(false);
    }
  };

  const allPodsList = namespaces.flatMap(n => (n.pods || []).map(p => ({ ...p, namespaceName: n.name })));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Boxes className="w-5 h-5 text-purple-400" />
            Kubernetes Workload Security & Network Policies
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Simulated multi-tenant Kubernetes cluster with Calico eBPF Zero-Trust Network Policies, cross-namespace segmentation, and pod egress isolation.
          </p>
        </div>

        <button
          onClick={fetchK8sData}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Topology
        </button>
      </div>

      {/* Interactive Pod-to-Pod Policy Evaluation Console */}
      <div className="rounded-xl bg-gradient-to-r from-slate-900 via-[#111827] to-slate-900 border border-purple-500/40 p-5 backdrop-blur-md shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Play className="w-4 h-4 text-purple-400" />
              Live Calico eBPF Network Policy Evaluation Console
            </h3>
            <p className="text-xs text-slate-400">Simulate inter-pod connection attempts and observe microsegmentation rules in real time.</p>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
            eBPF Kernel Engine
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono">Source Workload Pod</label>
            <select
              value={sourcePodId}
              onChange={(e) => setSourcePodId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-cyan-300 font-mono focus:border-purple-500 focus:outline-none"
            >
              {allPodsList.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} [{p.namespaceName}] ({p.ip_address})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono">Target Destination Pod</label>
            <select
              value={targetPodId}
              onChange={(e) => setTargetPodId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-purple-300 font-mono focus:border-purple-500 focus:outline-none"
            >
              {allPodsList.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} [{p.namespaceName}] ({p.ip_address})
                </option>
              ))}
            </select>
          </div>

          <div className="md:pt-5">
            <button
              onClick={handleTestTraffic}
              disabled={testing || !sourcePodId || !targetPodId}
              className="w-full py-2.5 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              {testing ? 'Evaluating eBPF Policies...' : 'Execute Policy Evaluation'}
            </button>
          </div>
        </div>

        {/* Evaluation Output Result */}
        {testResult && (
          <div className={`mt-4 p-4 rounded-xl border animate-in fade-in duration-200 font-mono text-xs ${
            testResult.allowed
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
          }`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                {testResult.allowed ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span>TRAFFIC ALLOWED: {testResult.action}</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-400" />
                    <span>TRAFFIC DROPPED: {testResult.action} (ZERO-TRUST CONTAINMENT)</span>
                  </>
                )}
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                {testResult.rule_applied}
              </span>
            </div>

            <div className="mt-2 text-xs font-sans text-slate-200">
              <p><strong>Rationale:</strong> {testResult.reason}</p>
              <p className="text-[11px] font-mono text-slate-400 mt-1">
                Flow: {testResult.source_pod?.name} ({testResult.source_pod?.ip}) ──► {testResult.target_pod?.name} ({testResult.target_pod?.ip})
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Kubernetes Namespaces & Pods Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {namespaces.map((ns) => (
          <div key={ns.id} className="rounded-xl bg-[#111827]/90 border border-slate-800 p-5 backdrop-blur-md shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    namespace: {ns.name}
                  </span>
                  <h3 className="text-base font-bold text-white mt-1 capitalize">{ns.environment} Environment</h3>
                </div>
                <StatusBadge status={ns.network_policy_status} />
              </div>

              <div className="mt-3 p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] font-mono flex items-center justify-between">
                <span className="text-slate-400">Isolation Policy:</span>
                <span className="text-emerald-400 font-semibold">{ns.isolation_level}</span>
              </div>

              {/* Active Pods in Namespace */}
              <div className="mt-4 space-y-2">
                <p className="text-[11px] font-mono text-slate-400 font-semibold uppercase">Active Container Workloads</p>
                {ns.pods?.map((pod) => (
                  <div key={pod.id} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs font-mono">
                    <div>
                      <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                        {pod.name}
                      </div>
                      <div className="text-[10px] text-slate-400">{pod.app_label} • {pod.ip_address}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-emerald-400 font-semibold">Running</span>
                      <div className="text-[9px] text-slate-400">Egress: {pod.egress_allowed_to}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Network Policies Spec */}
            <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] font-mono text-slate-400">
              {ns.policies?.map((pol) => (
                <div key={pol.id} className="space-y-1">
                  <div className="flex items-center gap-1.5 text-purple-300 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Policy: {pol.name}</span>
                  </div>
                  <p className="text-slate-400 font-sans text-[11px]">{pol.ingress_rules}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KubernetesSecurity;
