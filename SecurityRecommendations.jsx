import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  RotateCcw, 
  RefreshCw, 
  Zap, 
  Award, 
  TrendingUp, 
  Lock, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export const SecurityRecommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [securityScore, setSecurityScore] = useState(85);
  const [loading, setLoading] = useState(true);
  const [remediatingId, setRemediatingId] = useState(null);

  const fetchRecommendationsAndScore = async () => {
    try {
      setLoading(true);
      const [recsRes, statsRes] = await Promise.all([
        api.getRecommendations(),
        api.getDashboardStats()
      ]);
      setRecommendations(recsRes.data);
      if (statsRes.data?.security_score) {
        setSecurityScore(statsRes.data.security_score);
      }
    } catch (err) {
      console.error('Failed to load recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendationsAndScore();
  }, []);

  const handleRemediate = async (recId) => {
    try {
      setRemediatingId(recId);
      await api.remediateRecommendation(recId);
      await fetchRecommendationsAndScore();
    } catch (err) {
      alert('Error remediating: ' + (err.response?.data?.detail || err.message));
    } finally {
      setRemediatingId(null);
    }
  };

  const handleReset = async () => {
    try {
      await api.resetRecommendations();
      fetchRecommendationsAndScore();
    } catch (err) {
      alert('Error resetting recommendations: ' + err.message);
    }
  };

  const pendingRecs = recommendations.filter(r => r.status === 'pending');
  const appliedRecs = recommendations.filter(r => r.status === 'applied');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            Zero-Trust Posture Optimizer & Security Recommendations
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Automated compliance analysis against Cisco CyberOps standards and Zero-Trust Architecture benchmarks. Apply 1-click hardenings to improve security score.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchRecommendationsAndScore}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Re-Evaluate
          </button>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-medium border border-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset State
          </button>
        </div>
      </div>

      {/* Security Score Banner Card */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-[#111827] to-cyan-950/40 border border-slate-800 p-6 backdrop-blur-md shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          {/* Circular Score Gauge */}
          <div className="relative flex items-center justify-center w-24 h-24 rounded-full bg-slate-950 border-4 border-cyan-500/40 shadow-inner flex-shrink-0">
            <div className="text-center">
              <span className="text-2xl font-black text-white font-mono">{securityScore}</span>
              <span className="block text-[9px] font-mono text-cyan-300 font-bold uppercase">/ 100</span>
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-cyan-400 animate-ping opacity-20"></div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                POSTURE STATUS: {securityScore >= 90 ? 'OPTIMIZED' : securityScore >= 75 ? 'HARDENED' : 'NEEDS ATTENTION'}
              </span>
            </div>
            <h3 className="text-xl font-bold text-white mt-1">Enterprise Hybrid Security Score</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Calculated based on active Duo MFA enforcement, default-deny VPC peering, Calico eBPF policies, and stateful security group rules.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center min-w-[110px]">
            <p className="text-slate-500 text-[10px]">Pending Actions</p>
            <p className="text-lg font-bold text-amber-400">{pendingRecs.length}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center min-w-[110px]">
            <p className="text-slate-500 text-[10px]">Applied Controls</p>
            <p className="text-lg font-bold text-emerald-400">{appliedRecs.length}</p>
          </div>
        </div>
      </div>

      {/* Recommendations Grid */}
      <div className="space-y-4">
        <h3 className="text-xs font-mono text-slate-400 uppercase font-semibold px-1">
          Identified Remediation Actions ({pendingRecs.length} Pending)
        </h3>

        <div className="grid grid-cols-1 gap-4">
          {recommendations.map((rec) => {
            const isApplied = rec.status === 'applied';
            const isRemediating = remediatingId === rec.id;

            return (
              <div
                key={rec.id}
                className={`rounded-xl border p-5 transition-all backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isApplied
                    ? 'bg-slate-900/40 border-emerald-500/30'
                    : 'bg-[#111827]/90 border-slate-800 hover:border-cyan-500/50 shadow-lg'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className={`p-2.5 rounded-xl flex-shrink-0 ${
                    isApplied ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                  }`}>
                    {isApplied ? <CheckCircle2 className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {rec.category}
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400">
                        +{rec.impact_score} Score Points
                      </span>
                      <StatusBadge status={rec.status} />
                    </div>

                    <h4 className="text-sm font-bold text-white mt-1.5">{rec.title}</h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-3xl">
                      {rec.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0 md:self-center">
                  {isApplied ? (
                    <span className="text-xs font-mono text-emerald-400 font-semibold flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                      <CheckCircle2 className="w-4 h-4" /> Enforced
                    </span>
                  ) : (
                    <button
                      onClick={() => handleRemediate(rec.id)}
                      disabled={isRemediating}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isRemediating ? 'Applying...' : 'Remediate Now'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SecurityRecommendations;
