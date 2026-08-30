import React, { useState } from 'react';
import { 
  Network, 
  ShieldCheck, 
  Lock, 
  Server, 
  Database, 
  Boxes, 
  KeyRound, 
  Radio, 
  Eye, 
  Zap, 
  Layers, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

export const HybridArchitecture = () => {
  const [selectedNode, setSelectedNode] = useState(null);
  const [showTrafficFlow, setShowTrafficFlow] = useState(true);
  const [activeZone, setActiveZone] = useState('all');

  const nodesInfo = {
    enterprise_users: {
      title: 'Enterprise Users & Remote Faculty',
      zone: 'Private Enterprise Perimeter',
      details: 'Campus faculty and remote researchers connecting via Cisco AnyConnect VPN with enforced Duo Multi-Factor Authentication (MFA).',
      securityControls: ['Duo Push 2FA', 'Device Posture Check', 'TLS 1.3 Encryption', 'Role-Based Access Token'],
      status: 'Protected',
      ipRange: '192.168.10.0/24 (Campus LAN) & Dynamic VPN Pool'
    },
    cisco_asa: {
      title: 'Cisco ASA 5585-X Next-Gen Enterprise Firewall',
      zone: 'On-Premises Data Center Edge',
      details: 'Deep Packet Inspection (DPI), stateful firewalling, and threat intelligence filtering for all ingress/egress campus traffic.',
      securityControls: ['Stateful Inspection', 'Snort IPS Engine', 'Layer 7 App Filtering', 'Anti-Spoofing & Anti-DDoS'],
      status: 'Active (0 drops)',
      ipRange: '192.168.1.1 (Gateway)'
    },
    onprem_dc: {
      title: 'Private Enterprise Data Center Core',
      zone: 'On-Premises Core Zone',
      details: 'Hosts Active Directory domain controllers, legacy student management systems, and on-premises research bare-metal hosts.',
      securityControls: ['VLAN Microsegmentation', '802.1X Port Security', 'Encrypted Backups', 'Physical Keycard Access'],
      status: 'Healthy',
      ipRange: '192.168.1.0/24'
    },
    vpn_gateway: {
      title: 'Site-to-Site IPSec VPN Gateway',
      zone: 'Hybrid Link',
      details: 'Hardware cryptographic accelerator providing permanent, redundant encrypted IPsec tunnel to Public Cloud Transit Gateway.',
      securityControls: ['IPSec AES-256-GCM', 'IKEv2 Key Exchange', 'SHA-384 Integrity', 'Automatic Failover Link'],
      status: 'Encrypted & Active',
      ipRange: '203.0.113.10 <---> 198.51.100.5'
    },
    cloud_gateway: {
      title: 'Cloud Transit & Security Gateway',
      zone: 'Cloud Perimeter',
      details: 'Central cloud networking hub with centralized egress inspection, transit route tables, and direct attachment to isolated VPCs.',
      securityControls: ['Zero-Trust Route Isolation', 'No Default Inter-VPC Routing', 'Flow Logs Streaming', 'DDoS Shield'],
      status: 'Protected',
      ipRange: '10.0.0.0/16 Transit Fabric'
    },
    iam_enforcer: {
      title: 'Cloud IAM & RBAC Engine',
      zone: 'Cloud Management Plane',
      details: 'Authenticates and authorizes every API request, service account token, and operator action using least-privilege policies.',
      securityControls: ['Role-Based Access Control', 'Short-Lived STS Tokens', 'Least Privilege Enforced', 'MFA Required for Admin'],
      status: 'Enforcing',
      ipRange: 'Global Cloud IAM'
    },
    vpc1: {
      title: 'VPC 1: Student Services (10.1.0.0/16)',
      zone: 'Public Cloud (Tier 1)',
      details: 'Public-facing academic portal, student API microservices, and isolated PostgreSQL database. Strictly 3-tier segmented.',
      securityControls: ['Public/Private Subnets', 'sg-web-public (80/443)', 'sg-app-internal (8080)', 'sg-db-isolated (5432)'],
      status: 'Healthy & Isolated',
      ipRange: '10.1.0.0/16 (3 Subnets)'
    },
    vpc2: {
      title: 'VPC 2: Research Services (10.2.0.0/16)',
      zone: 'Public Cloud (Tier 2)',
      details: 'High-Performance Computing AI training pods, research dataset stores, and isolated Kubernetes worker nodes.',
      securityControls: ['Kubernetes Calico CNI', 'mTLS Workload Identity', 'Zero Internet Ingress', 'Cross-VPC Blocked'],
      status: 'Strict Isolation',
      ipRange: '10.2.0.0/16 (2 Subnets)'
    },
    vpc3: {
      title: 'VPC 3: Administrative Services (10.3.0.0/16)',
      zone: 'Public Cloud (Tier 3)',
      details: 'Highly restricted administrative ERP financial ledger, payroll system, and confidential faculty grade repository.',
      securityControls: ['IPSec VPN Ingress Only', 'Zero Public Gateway', 'Full Volume Encryption (AES-256)', 'Strict Audit Log'],
      status: 'Confidential Enclave',
      ipRange: '10.3.0.0/16 (2 Subnets)'
    },
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Network className="w-5 h-5 text-cyan-400" />
            Hybrid Data Center Security Architecture
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Interactive topology map showing Private On-Premises Data Center, Encrypted IPSec Tunnel, and Public Cloud 3-Tier VPCs. Click any component to inspect security policies.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowTrafficFlow(!showTrafficFlow)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              showTrafficFlow 
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-sm' 
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <Zap className={`w-3.5 h-3.5 ${showTrafficFlow ? 'text-cyan-400 animate-bounce' : ''}`} />
            {showTrafficFlow ? 'Traffic Animation Active' : 'Traffic Animation Paused'}
          </button>
        </div>
      </div>

      {/* Main Interactive SVG Network Map */}
      <div className="relative rounded-2xl bg-[#0b101c] border border-slate-800 p-4 shadow-2xl overflow-hidden">
        {/* Visual Legend */}
        <div className="absolute top-4 right-4 z-20 flex flex-wrap items-center gap-3 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] font-mono backdrop-blur-md">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-slate-300">Allowed Path</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
            <span className="text-slate-300">Blocked / Isolated</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
            <span className="text-slate-300">IPSec Tunnel</span>
          </div>
        </div>

        {/* SVG Diagram */}
        <svg viewBox="0 0 1100 580" className="w-full h-auto select-none">
          <defs>
            {/* Gradients */}
            <linearGradient id="gradPrem" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e293b" stopOpacity="0.8"/>
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.9"/>
            </linearGradient>
            <linearGradient id="gradCloud" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#082f49" stopOpacity="0.4"/>
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.8"/>
            </linearGradient>
            <linearGradient id="gradVpc" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e293b" stopOpacity="0.9"/>
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95"/>
            </linearGradient>
            <linearGradient id="gradTunnel" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="50%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>

            {/* Glowing Filters */}
            <filter id="glowCyan" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="glowRose" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* ================= ZONE 1: ON-PREMISES DATA CENTER ================= */}
          <rect x="20" y="30" width="310" height="520" rx="16" fill="url(#gradPrem)" stroke="#334155" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="35" y="60" fill="#94a3b8" fontSize="13" fontWeight="bold" fontFamily="monospace" letterSpacing="1">
            PRIVATE ENTERPRISE DATA CENTER
          </text>
          <text x="35" y="76" fill="#64748b" fontSize="10" fontFamily="sans-serif">
            On-Premises Campus & Perimeter (192.168.0.0/16)
          </text>

          {/* Node: Enterprise Users */}
          <g 
            onClick={() => setSelectedNode('enterprise_users')}
            className="cursor-pointer transition-all hover:opacity-80"
          >
            <rect x="40" y="100" width="270" height="75" rx="10" fill="#1e293b" stroke={selectedNode === 'enterprise_users' ? '#06b6d4' : '#475569'} strokeWidth={selectedNode === 'enterprise_users' ? '2' : '1'} />
            <circle cx="65" cy="138" r="16" fill="#0284c7" fillOpacity="0.2" stroke="#38bdf8" />
            <text x="95" y="130" fill="#f8fafc" fontSize="12" fontWeight="bold">Faculty & Campus Users</text>
            <text x="95" y="148" fill="#94a3b8" fontSize="10" fontFamily="monospace">Duo 2FA / AnyConnect VPN</text>
          </g>

          {/* Connection: Users -> ASA */}
          <path d="M 175 175 L 175 210" stroke="#06b6d4" strokeWidth="2" strokeDasharray={showTrafficFlow ? "4 4" : "none"}>
            {showTrafficFlow && <animate attributeName="stroke-dashoffset" values="8;0" dur="0.8s" repeatCount="indefinite" />}
          </path>

          {/* Node: Cisco ASA Firewall */}
          <g 
            onClick={() => setSelectedNode('cisco_asa')}
            className="cursor-pointer transition-all hover:opacity-80"
          >
            <rect x="40" y="210" width="270" height="85" rx="10" fill="#1e293b" stroke={selectedNode === 'cisco_asa' ? '#06b6d4' : '#10b981'} strokeWidth="1.5" />
            <circle cx="65" cy="252" r="16" fill="#10b981" fillOpacity="0.2" stroke="#10b981" />
            <text x="95" y="242" fill="#34d399" fontSize="12" fontWeight="bold">Cisco ASA Firewall</text>
            <text x="95" y="258" fill="#94a3b8" fontSize="10">Deep Packet Inspection (DPI)</text>
            <text x="95" y="274" fill="#64748b" fontSize="9" fontFamily="monospace">192.168.1.1 | Stateful Core</text>
          </g>

          {/* Connection: ASA -> Onprem Core */}
          <path d="M 175 295 L 175 330" stroke="#38bdf8" strokeWidth="2" />

          {/* Node: On-Prem Data Center Core */}
          <g 
            onClick={() => setSelectedNode('onprem_dc')}
            className="cursor-pointer transition-all hover:opacity-80"
          >
            <rect x="40" y="330" width="270" height="85" rx="10" fill="#1e293b" stroke={selectedNode === 'onprem_dc' ? '#06b6d4' : '#475569'} strokeWidth="1" />
            <circle cx="65" cy="372" r="16" fill="#6366f1" fillOpacity="0.2" stroke="#818cf8" />
            <text x="95" y="362" fill="#f8fafc" fontSize="12" fontWeight="bold">Private DC Core & AD</text>
            <text x="95" y="378" fill="#94a3b8" fontSize="10">Active Directory & Core Apps</text>
            <text x="95" y="394" fill="#64748b" fontSize="9" fontFamily="monospace">192.168.1.0/24 | Private</text>
          </g>

          {/* Connection: ASA -> VPN Gateway */}
          <path d="M 175 415 L 175 445" stroke="#06b6d4" strokeWidth="2" />

          {/* Node: VPN Gateway */}
          <g 
            onClick={() => setSelectedNode('vpn_gateway')}
            className="cursor-pointer transition-all hover:opacity-80"
          >
            <rect x="40" y="445" width="270" height="75" rx="10" fill="#0f172a" stroke={selectedNode === 'vpn_gateway' ? '#06b6d4' : '#0284c7'} strokeWidth="1.5" />
            <circle cx="65" cy="482" r="16" fill="#0284c7" fillOpacity="0.2" stroke="#38bdf8" />
            <text x="95" y="474" fill="#38bdf8" fontSize="12" fontWeight="bold">IPSec VPN Gateway</text>
            <text x="95" y="492" fill="#94a3b8" fontSize="10" fontFamily="monospace">AES-256 GCM Hybrid Link</text>
          </g>


          {/* ================= ZONE 2: ENCRYPTED HYBRID CONNECTION ================= */}
          <g>
            {/* Tunnel Outer Glow Tube */}
            <rect x="330" y="455" width="160" height="55" rx="8" fill="url(#gradTunnel)" fillOpacity="0.15" stroke="#0284c7" strokeWidth="1" strokeDasharray="3 3" />
            <text x="410" y="480" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="bold" fontFamily="monospace">
              ENCRYPTED IPSEC TUNNEL
            </text>
            <text x="410" y="495" textAnchor="middle" fill="#64748b" fontSize="9">
              IKEv2 / AES-256 Tunnel
            </text>

            {/* Animated Packet Stream across Tunnel */}
            <line x1="310" y1="482" x2="490" y2="482" stroke="#06b6d4" strokeWidth="3" strokeDasharray={showTrafficFlow ? "6 6" : "none"}>
              {showTrafficFlow && <animate attributeName="stroke-dashoffset" values="12;0" dur="0.6s" repeatCount="indefinite" />}
            </line>
          </g>


          {/* ================= ZONE 3: PUBLIC CLOUD ENVIRONMENT ================= */}
          <rect x="490" y="30" width="590" height="520" rx="16" fill="url(#gradCloud)" stroke="#0369a1" strokeWidth="1.5" />
          <text x="510" y="60" fill="#38bdf8" fontSize="13" fontWeight="bold" fontFamily="monospace" letterSpacing="1">
            PUBLIC CLOUD INFRASTRUCTURE (10.0.0.0/8)
          </text>
          <text x="510" y="76" fill="#64748b" fontSize="10" fontFamily="sans-serif">
            Zero-Trust VPC Segmentation, 3-Tier Security Groups, IAM Enforcer
          </text>

          {/* Cloud Transit Gateway */}
          <g 
            onClick={() => setSelectedNode('cloud_gateway')}
            className="cursor-pointer transition-all hover:opacity-80"
          >
            <rect x="510" y="445" width="220" height="75" rx="10" fill="#0f172a" stroke={selectedNode === 'cloud_gateway' ? '#06b6d4' : '#0284c7'} strokeWidth="1.5" />
            <circle cx="535" cy="482" r="16" fill="#0284c7" fillOpacity="0.2" stroke="#38bdf8" />
            <text x="560" y="474" fill="#38bdf8" fontSize="12" fontWeight="bold">Cloud Security Gateway</text>
            <text x="560" y="492" fill="#94a3b8" fontSize="10">Transit Route Isolation</text>
          </g>

          {/* IAM Engine */}
          <g 
            onClick={() => setSelectedNode('iam_enforcer')}
            className="cursor-pointer transition-all hover:opacity-80"
          >
            <rect x="760" y="445" width="300" height="75" rx="10" fill="#1e293b" stroke={selectedNode === 'iam_enforcer' ? '#06b6d4' : '#f59e0b'} strokeWidth="1.5" />
            <circle cx="785" cy="482" r="16" fill="#f59e0b" fillOpacity="0.2" stroke="#f59e0b" />
            <text x="810" y="474" fill="#fbbf24" fontSize="12" fontWeight="bold">IAM & RBAC Enforcer</text>
            <text x="810" y="492" fill="#94a3b8" fontSize="10">Role-Based Access & Policy Broker</text>
          </g>

          {/* Cloud Routing Links to VPCs */}
          <path d="M 620 445 L 620 380" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M 620 380 L 590 380" stroke="#0284c7" strokeWidth="1.5" />
          <path d="M 620 380 L 785 380" stroke="#0284c7" strokeWidth="1.5" />
          <path d="M 620 380 L 980 380" stroke="#0284c7" strokeWidth="1.5" />

          {/* ================= VPC 1: STUDENT SERVICES ================= */}
          <g onClick={() => setSelectedNode('vpc1')} className="cursor-pointer">
            <rect x="510" y="100" width="170" height="260" rx="12" fill="url(#gradVpc)" stroke={selectedNode === 'vpc1' ? '#06b6d4' : '#334155'} strokeWidth={selectedNode === 'vpc1' ? '2' : '1'} />
            <text x="520" y="125" fill="#38bdf8" fontSize="11" fontWeight="bold" fontFamily="monospace">VPC 1: Student</text>
            <text x="520" y="140" fill="#64748b" fontSize="9" fontFamily="monospace">10.1.0.0/16</text>

            {/* Web Tier */}
            <rect x="520" y="155" width="150" height="50" rx="6" fill="#0f172a" stroke="#06b6d4" strokeWidth="1" />
            <text x="530" y="175" fill="#e2e8f0" fontSize="10" fontWeight="bold">Web Tier (Port 80/443)</text>
            <text x="530" y="190" fill="#06b6d4" fontSize="9" fontFamily="monospace">sg-web-public</text>

            {/* Flow: Web -> App */}
            <path d="M 595 205 L 595 220" stroke="#10b981" strokeWidth="1.5" />

            {/* App Tier */}
            <rect x="520" y="220" width="150" height="50" rx="6" fill="#0f172a" stroke="#10b981" strokeWidth="1" />
            <text x="530" y="240" fill="#e2e8f0" fontSize="10" fontWeight="bold">App API (Port 8080)</text>
            <text x="530" y="255" fill="#10b981" fontSize="9" fontFamily="monospace">sg-app-internal</text>

            {/* Flow: App -> DB */}
            <path d="M 595 270 L 595 285" stroke="#f59e0b" strokeWidth="1.5" />

            {/* DB Tier */}
            <rect x="520" y="285" width="150" height="55" rx="6" fill="#0f172a" stroke="#f59e0b" strokeWidth="1" />
            <text x="530" y="305" fill="#e2e8f0" fontSize="10" fontWeight="bold">Postgres DB (5432)</text>
            <text x="530" y="320" fill="#f59e0b" fontSize="9" fontFamily="monospace">sg-db-isolated</text>
            <text x="530" y="332" fill="#ef4444" fontSize="8">No Internet Ingress</text>
          </g>

          {/* ================= VPC 2: RESEARCH SERVICES ================= */}
          <g onClick={() => setSelectedNode('vpc2')} className="cursor-pointer">
            <rect x="700" y="100" width="170" height="260" rx="12" fill="url(#gradVpc)" stroke={selectedNode === 'vpc2' ? '#06b6d4' : '#334155'} strokeWidth={selectedNode === 'vpc2' ? '2' : '1'} />
            <text x="710" y="125" fill="#a855f7" fontSize="11" fontWeight="bold" fontFamily="monospace">VPC 2: Research</text>
            <text x="710" y="140" fill="#64748b" fontSize="9" fontFamily="monospace">10.2.0.0/16</text>

            {/* K8s Pods */}
            <rect x="710" y="155" width="150" height="85" rx="6" fill="#0f172a" stroke="#a855f7" strokeWidth="1" />
            <text x="720" y="175" fill="#e2e8f0" fontSize="10" fontWeight="bold">HPC AI Trainer Pods</text>
            <text x="720" y="190" fill="#a855f7" fontSize="9" fontFamily="monospace">Namespace: research</text>
            <text x="720" y="205" fill="#10b981" fontSize="8">Calico Zero-Trust CNI</text>
            <text x="720" y="220" fill="#64748b" fontSize="8">mTLS Workload Identity</text>

            {/* DB Store */}
            <rect x="710" y="255" width="150" height="85" rx="6" fill="#0f172a" stroke="#6366f1" strokeWidth="1" />
            <text x="720" y="275" fill="#e2e8f0" fontSize="10" fontWeight="bold">Research Data Lake</text>
            <text x="720" y="290" fill="#818cf8" fontSize="9" fontFamily="monospace">Encrypted Object Store</text>
            <text x="720" y="305" fill="#ef4444" fontSize="8">Blocked from VPC 1 / VPC 3</text>
          </g>

          {/* ================= VPC 3: ADMINISTRATIVE SERVICES ================= */}
          <g onClick={() => setSelectedNode('vpc3')} className="cursor-pointer">
            <rect x="890" y="100" width="170" height="260" rx="12" fill="url(#gradVpc)" stroke={selectedNode === 'vpc3' ? '#06b6d4' : '#334155'} strokeWidth={selectedNode === 'vpc3' ? '2' : '1'} />
            <text x="900" y="125" fill="#f43f5e" fontSize="11" fontWeight="bold" fontFamily="monospace">VPC 3: Admin</text>
            <text x="900" y="140" fill="#64748b" fontSize="9" fontFamily="monospace">10.3.0.0/16</text>

            {/* Admin App */}
            <rect x="900" y="155" width="150" height="85" rx="6" fill="#0f172a" stroke="#f43f5e" strokeWidth="1" />
            <text x="910" y="175" fill="#e2e8f0" fontSize="10" fontWeight="bold">ERP Admin Gateway</text>
            <text x="910" y="190" fill="#f43f5e" fontSize="9" fontFamily="monospace">Restricted Ingress</text>
            <text x="910" y="205" fill="#10b981" fontSize="8">VPN Access Only</text>
            <text x="910" y="220" fill="#64748b" fontSize="8">No Public Gateway</text>

            {/* Sensitive Admin DB */}
            <rect x="900" y="255" width="150" height="85" rx="6" fill="#0f172a" stroke="#e11d48" strokeWidth="1" />
            <text x="910" y="275" fill="#fda4af" fontSize="10" fontWeight="bold">Confidential DB</text>
            <text x="910" y="290" fill="#f43f5e" fontSize="9" fontFamily="monospace">Financial & Payroll</text>
            <text x="910" y="305" fill="#10b981" fontSize="8">AES-256 Storage</text>
            <text x="910" y="320" fill="#ef4444" fontSize="8">Isolated Air-Gap Cloud</text>
          </g>

          {/* Inter-VPC Blocked Barriers */}
          <g>
            {/* Barrier between VPC 1 & VPC 2 */}
            <line x1="690" y1="120" x2="690" y2="340" stroke="#f43f5e" strokeWidth="2" strokeDasharray="4 4" />
            <circle cx="690" cy="230" r="10" fill="#f43f5e" fillOpacity="0.2" stroke="#f43f5e" />
            <text x="690" y="234" textAnchor="middle" fill="#f43f5e" fontSize="10" fontWeight="bold">✕</text>

            {/* Barrier between VPC 2 & VPC 3 */}
            <line x1="880" y1="120" x2="880" y2="340" stroke="#f43f5e" strokeWidth="2" strokeDasharray="4 4" />
            <circle cx="880" cy="230" r="10" fill="#f43f5e" fillOpacity="0.2" stroke="#f43f5e" />
            <text x="880" y="234" textAnchor="middle" fill="#f43f5e" fontSize="10" fontWeight="bold">✕</text>
          </g>
        </svg>
      </div>

      {/* Interactive Component Inspector Drawer */}
      {selectedNode && nodesInfo[selectedNode] && (
        <div className="rounded-xl bg-[#111827] border border-cyan-500/40 p-5 shadow-xl animate-in fade-in duration-200">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                <Info className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  {nodesInfo[selectedNode].title}
                  <StatusBadge status={nodesInfo[selectedNode].status} />
                </h3>
                <p className="text-xs text-cyan-300 font-mono mt-0.5">{nodesInfo[selectedNode].zone} • {nodesInfo[selectedNode].ipRange}</p>
              </div>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-xs font-mono px-2 py-1 rounded bg-slate-800 text-slate-400 hover:text-white"
            >
              Close Inspector
            </button>
          </div>

          <p className="text-xs text-slate-300 mt-3 leading-relaxed">
            {nodesInfo[selectedNode].details}
          </p>

          <div className="mt-4 pt-3 border-t border-slate-800">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Active Security Controls</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {nodesInfo[selectedNode].securityControls.map((ctrl, i) => (
                <div key={i} className="p-2 rounded bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-slate-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                  <span>{ctrl}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Architecture Highlights & Principles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5">
          <div className="flex items-center gap-2 text-cyan-400 font-bold">
            <Lock className="w-4 h-4" /> 1. Hybrid IPSec Encryption
          </div>
          <p className="text-slate-400">
            All communication between the Private Data Center and Public Cloud is tunneled across hardware-accelerated IPSec AES-256 tunnels with zero cleartext transmission.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5">
          <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <Layers className="w-4 h-4" /> 2. Strict VPC Isolation
          </div>
          <p className="text-slate-400">
            VPCs operate with isolated CIDRs and default-deny routing. If a web application in VPC 1 is compromised, it cannot reach VPC 2 or VPC 3.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5">
          <div className="flex items-center gap-2 text-purple-400 font-bold">
            <ShieldCheck className="w-4 h-4" /> 3. 3-Tier Security Groups
          </div>
          <p className="text-slate-400">
            Databases reject all internet ingress and accept queries solely from verified Application Tier Security Groups on dedicated database ports.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HybridArchitecture;
