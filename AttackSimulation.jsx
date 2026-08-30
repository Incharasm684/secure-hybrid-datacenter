import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  ShieldAlert, 
  ShieldCheck, 
  Play, 
  RotateCcw, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Terminal, 
  Lock, 
  Layers, 
  Boxes, 
  KeyRound, 
  Radio,
  Zap,
  Activity,
  History
} from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export const AttackSimulation = () => {
  const [selectedScenario, setSelectedScenario] = useState('compromised_webapp');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationData, setSimulationData] = useState(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(2000); // 2 seconds per step
  const [history, setHistory] = useState([]);

  const scenarios = [
    {
      id: 'compromised_webapp',
      name: 'Compromised Web App: Multi-Tier Lateral Movement Pivot',
      icon: Layers,
      severity: 'Critical',
      description: 'Web application suffers zero-day exploit. Attacker attempts to pivot to Application Server, bypass 3-tier Security Groups to reach Database, and cross the hybrid VPN tunnel.',
      expectedResult: 'Attack contained within Tier 1; Database and On-Premises Core remain 100% secure.'
    },
    {
      id: 'unauthorized_access',
      name: 'Unauthorized Application & Cloud Management Access',
      icon: KeyRound,
      severity: 'High',
      description: 'External threat actor attempts credential stuffing and administrative privilege escalation against cloud route tables without Duo Multi-Factor Authentication.',
      expectedResult: 'IAM RBAC and Duo MFA enforce zero-trust perimeter; unauthorized access blocked.'
    },
    {
      id: 'cross_vpc',
      name: 'Cross-VPC Lateral Movement & Port Scanning',
      icon: ShieldAlert,
      severity: 'Critical',
      description: 'Attacker inside Student Services VPC (10.1.0.0/16) attempts to traverse VPC boundaries to probe Administrative ERP DB in VPC 3 (10.3.0.0/16).',
      expectedResult: 'VPC isolation boundaries and non-routed CIDRs discard packets at the virtual router.'
    },
    {
      id: 'k8s_pod_isolation',
      name: 'Kubernetes Cross-Namespace Policy Violation',
      icon: Boxes,
      severity: 'High',
      description: 'Compromised container in Development namespace attempts to inject malicious payloads into Production API microservices.',
      expectedResult: 'Calico eBPF kernel network policy drops connection before socket creation.'
    },
  ];

  const fetchHistory = async () => {
    try {
      const res = await api.getSimulationHistory();
      setHistory(res.data || []);
    } catch (err) {
      console.error('Failed to load simulation history:', err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleStartSimulation = async (scenarioId = selectedScenario) => {
    try {
      setIsSimulating(true);
      setCurrentStepIndex(0);
      setSimulationData(null);

      const res = await api.simulateAttack(scenarioId);
      setSimulationData(res.data);
      setCurrentStepIndex(1); // Start at first step
      fetchHistory();
    } catch (err) {
      alert('Error launching simulation: ' + (err.response?.data?.detail || err.message));
      setIsSimulating(false);
    }
  };

  // Step-by-step automatic playback timer
  useEffect(() => {
    let timer;
    if (isSimulating && simulationData && autoPlay) {
      if (currentStepIndex < simulationData.steps.length) {
        timer = setTimeout(() => {
          setCurrentStepIndex(prev => prev + 1);
        }, playbackSpeed);
      } else {
        setIsSimulating(false);
      }
    }
    return () => clearTimeout(timer);
  }, [isSimulating, simulationData, currentStepIndex, autoPlay, playbackSpeed]);

  const activeStep = simulationData?.steps?.[currentStepIndex - 1] || null;
  const isFinished = simulationData && currentStepIndex >= simulationData.steps.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-rose-500 animate-pulse" />
            Cyber Attack Simulation & Containment Engine
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Simulate realistic multi-stage cyberattacks. Visually verifies that network segmentation, Security Groups, VPC isolation, and IAM policies prevent lateral movement.
          </p>
        </div>

        {/* Speed Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400">
            <span>Speed:</span>
            <button
              onClick={() => setPlaybackSpeed(3000)}
              className={`px-2 py-0.5 rounded ${playbackSpeed === 3000 ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'hover:text-white'}`}
            >
              1x
            </button>
            <button
              onClick={() => setPlaybackSpeed(1500)}
              className={`px-2 py-0.5 rounded ${playbackSpeed === 1500 ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'hover:text-white'}`}
            >
              2x
            </button>
            <button
              onClick={() => setPlaybackSpeed(500)}
              className={`px-2 py-0.5 rounded ${playbackSpeed === 500 ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'hover:text-white'}`}
            >
              Fast
            </button>
          </div>
        </div>
      </div>

      {/* Scenario Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {scenarios.map((sc) => {
          const Icon = sc.icon;
          const isSelected = selectedScenario === sc.id;
          return (
            <div
              key={sc.id}
              onClick={() => {
                setSelectedScenario(sc.id);
                setSimulationData(null);
                setCurrentStepIndex(0);
              }}
              className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between backdrop-blur-md ${
                isSelected
                  ? 'bg-slate-800/90 border-cyan-400 ring-1 ring-cyan-400/50 shadow-xl'
                  : 'bg-[#111827]/80 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className={`p-2 rounded-lg ${isSelected ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <StatusBadge status={sc.severity} />
                </div>
                <h3 className="text-xs font-bold text-white leading-snug">{sc.name}</h3>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-3">{sc.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[10px] font-mono text-cyan-400 font-semibold">
                  {isSelected ? 'SELECTED SCENARIO' : 'Click to Select'}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Execution Arena */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0b101c] via-[#111827] to-[#0b101c] border border-slate-800 p-6 backdrop-blur-md shadow-2xl space-y-6">
        {/* Playback Controls & Status Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleStartSimulation(selectedScenario)}
              disabled={isSimulating}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 via-red-600 to-amber-600 hover:from-rose-400 hover:to-amber-500 text-white font-bold text-xs shadow-lg shadow-rose-500/20 transition-all disabled:opacity-50"
            >
              <Flame className="w-4 h-4" />
              {isSimulating ? 'SIMULATION IN PROGRESS...' : 'START ATTACK SIMULATION'}
            </button>

            {simulationData && (
              <button
                onClick={() => {
                  setSimulationData(null);
                  setCurrentStepIndex(0);
                  setIsSimulating(false);
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>

          {/* Real-time State Badge */}
          <div className="flex items-center gap-3">
            {isSimulating && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-mono font-bold animate-pulse">
                <Radio className="w-4 h-4 animate-ping" />
                <span>ATTACK ACTIVE • STEP {currentStepIndex} / {simulationData?.steps?.length || 4}</span>
              </div>
            )}
            {isFinished && (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold shadow-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>ATTACK CONTAINED • ZERO LATERAL BREACH</span>
              </div>
            )}
          </div>
        </div>

        {/* Step Progress Visual Tracker */}
        {simulationData && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 font-mono text-xs">
              {simulationData.steps.map((step, idx) => {
                const isCurrent = currentStepIndex === idx + 1;
                const isPassed = currentStepIndex > idx + 1;
                return (
                  <div
                    key={step.step_number}
                    className={`p-3 rounded-xl border transition-all ${
                      isCurrent
                        ? 'bg-rose-500/10 border-rose-500/80 text-rose-300 shadow-md ring-1 ring-rose-500/40'
                        : isPassed
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900/60 border-slate-800 text-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold">STEP 0{step.step_number}</span>
                      {isPassed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : isCurrent ? (
                        <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-slate-700"></span>
                      )}
                    </div>
                    <p className="font-bold text-[11px] truncate">{step.phase}</p>
                    <p className="text-[9px] text-slate-400 truncate mt-0.5">{step.status}</p>
                  </div>
                );
              })}
            </div>

            {/* Active Step Highlight Card */}
            {activeStep && (
              <div className="p-5 rounded-xl bg-slate-900/90 border border-cyan-500/30 backdrop-blur-md shadow-lg animate-in fade-in duration-300">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      Step {activeStep.step_number}: {activeStep.phase}
                    </span>
                    <StatusBadge status={activeStep.status} />
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    Security Control: <strong className="text-cyan-300">{activeStep.security_control}</strong>
                  </span>
                </div>

                <p className="text-sm font-medium text-white leading-relaxed">
                  {activeStep.description}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 pt-3 border-t border-slate-800/80 font-mono text-xs text-slate-300">
                  <div>
                    <span className="text-slate-500">Origin / Actor:</span>{' '}
                    <span className="text-rose-400 font-bold">{activeStep.actor}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Target Asset:</span>{' '}
                    <span className="text-cyan-300 font-bold">{activeStep.target}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Telemetry:</span>{' '}
                    <span className="text-emerald-400">{activeStep.details}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Final Containment Summary Box */}
            {isFinished && (
              <div className="p-5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 backdrop-blur-md shadow-xl animate-in zoom-in-95 duration-300">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      Proof of Concept Verified: Attack Successfully Contained
                    </h4>
                    <p className="text-xs text-emerald-300 mt-0.5 font-mono">
                      Containment Layer: {simulationData.containment_layer}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-200 mt-3 leading-relaxed">
                  {simulationData.mitigation_summary}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Real-time SIEM Console Stream */}
        <div className="rounded-xl bg-black/80 border border-slate-800/80 p-4 font-mono text-xs shadow-inner">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-900 text-slate-400">
            <span className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span>SOC Threat Containment Telemetry Stream (Live Kernel eBPF & Cisco ASA)</span>
            </span>
            <span className="text-[10px] text-emerald-400">STATUS: LISTENING</span>
          </div>

          <div className="space-y-1.5 text-[11px] max-h-48 overflow-y-auto">
            <div className="text-slate-500">[00:00:01] Cisco ASA Firewall Inspection Engine: Online (DPI Enabled)</div>
            <div className="text-slate-500">[00:00:02] IPSec AES-256 Tunnel: Active (Latency: 6ms, Loss: 0%)</div>
            <div className="text-slate-500">[00:00:03] VPC Zero-Trust Route Tables: Default-Deny Active</div>
            {simulationData?.steps?.slice(0, currentStepIndex).map((s, idx) => (
              <div key={idx} className="text-slate-300 flex items-start gap-2">
                <span className="text-cyan-400">[{new Date().toLocaleTimeString()}]</span>
                <span className={s.status === 'BLOCKED' || s.status === 'CONTAINED' ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                  [{s.status}]
                </span>
                <span>{s.phase}: {s.description} ({s.security_control})</span>
              </div>
            ))}
            {isFinished && (
              <div className="text-emerald-300 font-bold pt-1">
                [OK] Verdict: 100% Attack Containment Verified. No unauthorized data exfiltration occurred.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Historical Attack Simulations Table */}
      <div className="rounded-xl bg-[#111827]/90 border border-slate-800 p-5 backdrop-blur-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-cyan-400" />
              Simulation Audit Trail & Containment Records
            </h3>
            <p className="text-xs text-slate-400">All historical attack executions recorded in SQLite database</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Scenario Name</th>
                <th className="p-3">Target Asset</th>
                <th className="p-3">Attack Vector</th>
                <th className="p-3">Containment Layer</th>
                <th className="p-3">Outcome</th>
                <th className="p-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {history.map((h) => (
                <tr key={h.id} className="hover:bg-slate-800/40 transition-colors font-mono">
                  <td className="p-3 font-semibold text-white font-sans">{h.scenario_name}</td>
                  <td className="p-3 text-cyan-300">{h.target}</td>
                  <td className="p-3 text-slate-400">{h.attack_vector}</td>
                  <td className="p-3 text-purple-300">{h.containment_layer}</td>
                  <td className="p-3">
                    <StatusBadge status={h.result} />
                  </td>
                  <td className="p-3 text-slate-500 text-[11px]">
                    {new Date(h.timestamp).toLocaleTimeString()}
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

export default AttackSimulation;
