# Secure Hybrid Data Center Security Simulator

[![Cisco Virtual Internship 2026](https://img.shields.io/badge/Cisco%20Virtual%20Internship-2026-005073?style=for-the-badge&logo=cisco&logoColor=white)](https://www.cisco.com)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4+-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Zero-Trust](https://img.shields.io/badge/Architecture-Zero--Trust%20Microsegmentation-10B981?style=for-the-badge)](https://www.cisco.com/c/en/us/products/security/zero-trust.html)

A professional, full-stack cybersecurity architecture simulation and Security Operations Center (SOC) dashboard built for the **Cisco Virtual Internship 2026**.

This platform demonstrates how modern **hybrid enterprise network security, cloud VPC segmentation, stateful Cloud Security Groups, IAM Role-Based Access Control (RBAC), and Kubernetes Calico Network Policies** work synergistically to contain advanced cyber threats.

---

## 🎯 Core Cybersecurity Thesis Demonstrated

> **"If one application is compromised, network segmentation, IAM policies, Security Groups, VPC isolation, and Kubernetes Network Policies prevent the attack from spreading to other applications, adjacent VPCs, cloud resources, or the on-premises enterprise network."**

---

## 🏛️ Hybrid Security Architecture Overview

```
+---------------------------------------------------------------------------------------------------+
|                                 PRIVATE ENTERPRISE DATA CENTER                                    |
|                                                                                                   |
|  [Campus Users & Remote Faculty] ---> [Cisco ASA Next-Gen Firewall] ---> [Active Directory Core] |
|          (Duo 2FA / VPN)                          |                      (192.168.1.0/24)         |
|                                                   v                                               |
|                                        [IPSec VPN Gateway]                                        |
+---------------------------------------------------|-----------------------------------------------+
                                                    |
                                                    |  Encrypted IPSec VPN Hybrid Tunnel
                                                    |  (AES-256-GCM / IKEv2 / 0% Cleartext)
                                                    v
+---------------------------------------------------|-----------------------------------------------+
|                                      PUBLIC CLOUD ENVIRONMENT                                     |
|                                                                                                   |
|                                    [Cloud Security Gateway]                                       |
|                                               |                                                   |
|                        +----------------------+----------------------+                            |
|                        |                      |                      |                            |
|                        v                      v                      v                            |
|               +------------------+   +------------------+   +------------------+                  |
|               |  VPC 1: Student  |   |  VPC 2: Research |   |   VPC 3: Admin   |                  |
|               |  (10.1.0.0/16)   |   |  (10.2.0.0/16)   |   |  (10.3.0.0/16)   |                  |
|               +------------------+   +------------------+   +------------------+                  |
|               | * Web Tier (80)  |   | * AI K8s Pods    |   | * ERP Admin Core |                  |
|               | * App API (8080) |   | * Calico CNI     |   | * Sensitive DB   |                  |
|               | * Postgres (5432)|   | * Research Lake  |   | * VPN Only Route |                  |
|               +------------------+   +------------------+   +------------------+                  |
|                        |                      |                      |                            |
|                        +-- [X] CROSS-VPC BLOCKED --+-- [X] CROSS-VPC BLOCKED -+                   |
+---------------------------------------------------------------------------------------------------+
```

---

## 🛡️ 16 Key Cisco Cybersecurity Concepts Implemented

1. **Hybrid Data Center Architecture**: Bridge on-premises enterprise resources with public cloud infrastructure.
2. **Private Enterprise Data Center**: Cisco ASA Next-Gen Firewall, Active Directory, and internal subnetting.
3. **Public Cloud Environment**: Multi-VPC setup with granular internet gateway and transit attachments.
4. **Secure Hybrid Connectivity**: Hardware-accelerated IPSec AES-256-GCM encrypted VPN tunnels.
5. **Identity & Access Management (IAM)**: Centralized identity provider enforcing least privilege.
6. **Role-Based Access Control (RBAC)**: Distinct permissions for Administrator, Network Engineer, Developer, and Faculty.
7. **Cloud Security Groups**: Stateful L4 ingress/egress filtering rules (Web -> App -> DB).
8. **VPC Segmentation**: Non-routable CIDRs and default-deny inter-VPC routing tables.
9. **Application Isolation**: 3-Tier isolation ensuring databases have zero direct public route.
10. **Kubernetes Workload Security**: Namespaces (`production`, `development`, `research`) and pod labels.
11. **Network Policies**: Calico/Cilium eBPF zero-trust ingress and egress rule enforcement.
12. **Multi-Stage Attack Simulation**: Interactive simulator showing real-time lateral movement containment.
13. **Attack Containment Proof**: Visual verification that compromised tiers cannot pivot across boundaries.
14. **Security Operations & Telemetry**: Live SOC SIEM logs with severity filtering and CSV export.
15. **Duo Multi-Factor Authentication**: Enforced secondary verification on remote faculty access.
16. **Principle of Least Privilege**: Posture scoring and one-click remediation optimization.

---

## 💻 Tech Stack

### Frontend
- **React 18** + **Vite 6** (Fast, modern single-page application)
- **Tailwind CSS 3.4** (Dark cybersecurity SOC theme)
- **Lucide React** (Crisp enterprise cybersecurity icons)
- **Recharts** (Threat telemetry charts and severity breakdown)
- **React Router 6** (Seamless multi-page navigation)
- **Axios** (API communication)

### Backend
- **Python 3.13 / 3.10+** + **FastAPI** (High-performance asynchronous REST API)
- **SQLAlchemy 2.0** (ORM and data modeling)
- **Pydantic 2.0** (Schema validation)
- **Uvicorn** (ASGI web server)

### Database
- **SQLite 3** (Zero-configuration local database with automatic realistic enterprise seeding on startup)

---

## 🚀 Quickstart & Installation Instructions

### Prerequisites
- **Python 3.10+** (Tested on Python 3.13)
- **Node.js 18+** (Tested on Node.js 24 LTS)

---

### Step 1: Start the FastAPI Backend

1. Open a terminal and navigate to the backend directory:
   ```bash
   cd secure-hybrid-datacenter/backend
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Run the backend server:
   ```bash
   python -m uvicorn main:app --reload --port 8000
   ```

4. Verify backend health:
   - Backend API: `http://localhost:8000`
   - Interactive Swagger API Docs: `http://localhost:8000/docs`

---

### Step 2: Start the React Frontend

1. Open a second terminal and navigate to the frontend directory:
   ```bash
   cd secure-hybrid-datacenter/frontend
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Launch the Vite development server:
   ```bash
   npm run dev
   ```

4. Open your browser and access the application at:
   👉 **`http://localhost:5173`**

---

## 🖥️ Application Pages Overview

| Page | Route | Description |
|---|---|---|
| **SOC Dashboard** | `/` | Executive SOC KPIs, 24h traffic telemetry, security score ring, and threat severity distribution. |
| **Hybrid Architecture** | `/architecture` | Interactive SVG network topology showing On-Prem DC, IPSec VPN, and 3-tier Cloud VPCs with clickable inspectors. |
| **VPC Segmentation** | `/vpc-segmentation` | Multi-VPC boundary management, CIDR masks, and inter-VPC default-deny traffic matrix. |
| **IAM & RBAC Control** | `/iam` | Role-Based Access Control, Duo MFA enforcement, and identity lifecycle management. |
| **Cloud Security Groups** | `/security-groups` | 3-Tier stateful firewall rules (Web, App, DB) verifying direct DB access is blocked. |
| **Kubernetes Security** | `/kubernetes` | Multi-tenant namespace topology with live pod-to-pod eBPF policy testing console. |
| **Attack Simulator** | `/attack-simulation` | 4 multi-stage cyberattack scenarios with visual step-by-step containment tracking. |
| **Security Alerts & SIEM** | `/logs` | Forensic incident audit trail with severity filters and CSV download capability. |
| **Posture & Audit** | `/recommendations` | Zero-Trust compliance scoring with 1-click dynamic remediation actions. |

---

## 🧪 Simulated Attack Scenarios Guide

When presenting this project during the Cisco Virtual Internship evaluation, demonstrate the following 4 attack scenarios in the **Attack Simulator** (`/attack-simulation`):

### Attack Scenario 1: Compromised Web Application (Multi-Tier Lateral Pivot)
- **Vector**: Threat actor exploits zero-day input flaw on Public Web Portal (Port 443).
- **Execution**: Attacker gains reverse shell in Web container and attempts direct raw SQL connection to PostgreSQL Database (Port 5432) and on-premises core.
- **Defense Mechanism**: Security Group `sg-db-isolated` drops non-app packets; Cisco ASA blocks traversal over VPN tunnel.
- **Verdict**: `ATTACK CONTAINED` — Zero database breach or cross-environment spread.

### Attack Scenario 2: Cross-VPC Lateral Movement Attack
- **Vector**: Attacker inside Student Services VPC (10.1.0.0/16) probes Administrative Services (10.3.0.0/16).
- **Execution**: Nmap SYN scan targeting Oracle ERP Port 1521 across VPC boundaries.
- **Defense Mechanism**: Cloud Transit router identifies non-routable CIDR with no active VPC peering connection; packet dropped at virtual boundary.
- **Verdict**: `ATTACK CONTAINED` — VPC boundaries isolate critical administrative records.

### Attack Scenario 3: Unauthorized Application & Cloud IAM Escalation
- **Vector**: Credential stuffing attack against cloud management plane.
- **Execution**: Attacker attempts API call `vpc:ManageNetwork` without secondary Duo MFA token.
- **Defense Mechanism**: IAM RBAC Broker rejects call due to missing capability and failed MFA challenge.
- **Verdict**: `ATTACK CONTAINED` — Session revoked and origin IP blacklisted.

### Attack Scenario 4: Kubernetes Cross-Namespace Policy Violation
- **Vector**: Malicious payload inside `development` sandbox attempts to query `production` API microservice.
- **Execution**: Pod-to-pod HTTP probe from 172.16.20.10 to 172.16.10.21.
- **Defense Mechanism**: Calico eBPF kernel hook drops SYN packet prior to TCP socket establishment.
- **Verdict**: `ATTACK CONTAINED` — Development workload isolated from production data.

---

## 📂 Project Structure

```
secure-hybrid-datacenter/
├── backend/
│   ├── main.py                  # FastAPI entry point & CORS configuration
│   ├── database.py              # SQLite connection & SQLAlchemy declarative Base
│   ├── models.py                # Database models for Users, VPCs, SGs, Pods, Logs
│   ├── schemas.py               # Pydantic request/response validation schemas
│   ├── seed_data.py             # Automatic enterprise hybrid topology seed data
│   ├── test_api.py              # Automated backend test suite
│   ├── requirements.txt         # Python dependencies
│   └── routers/
│       ├── dashboard.py         # SOC metrics & security score calculation
│       ├── users.py             # IAM, RBAC & MFA endpoints
│       ├── vpcs.py              # VPC segmentation endpoints
│       ├── applications.py      # Hybrid workloads & quarantine actions
│       ├── security_groups.py   # Security groups & firewall rules
│       ├── k8s.py               # Kubernetes namespaces & policy tester
│       ├── simulation.py        # Attack simulation execution engine
│       ├── logs.py              # Security alerts & SIEM query endpoints
│       └── recommendations.py   # Posture hardening & remediation
│
├── frontend/
│   ├── index.html               # Single-page HTML entry point
│   ├── package.json             # React dependencies & scripts
│   ├── vite.config.js           # Vite development & build configuration
│   ├── tailwind.config.js       # Dark cybersecurity theme palette
│   ├── postcss.config.js        # PostCSS pipeline
│   └── src/
│       ├── main.jsx             # React DOM root mounting
│       ├── App.jsx              # React Router configuration
│       ├── index.css            # Cyber glow utilities & scrollbars
│       ├── services/
│       │   └── api.js           # Axios service layer
│       ├── components/
│       │   ├── Layout.jsx       # App shell wrapper
│       │   ├── Sidebar.jsx      # Navigation sidebar with Cisco branding
│       │   ├── Header.jsx       # Top bar with live security score & clock
│       │   ├── MetricCard.jsx   # Glassmorphic KPI card
│       │   ├── StatusBadge.jsx  # Glowing status pill
│       │   └── Modal.jsx        # Reusable modal dialog
│       └── pages/
│           ├── Dashboard.jsx               # Executive SOC overview
│           ├── HybridArchitecture.jsx      # Interactive SVG network topology
│           ├── VpcSegmentation.jsx         # VPC isolation boundaries
│           ├── IamManagement.jsx           # RBAC & Duo MFA control
│           ├── SecurityGroups.jsx          # 3-Tier firewall rule matrix
│           ├── KubernetesSecurity.jsx      # Calico eBPF policy console
│           ├── AttackSimulation.jsx        # Cyber attack simulation player
│           ├── SecurityLogs.jsx            # SIEM incident forensic logs
│           └── SecurityRecommendations.jsx # Posture optimization & score
│
└── README.md                    # Project documentation
```

---

## 🏆 Cisco Virtual Internship 2026 Submission Note

This project is built from scratch as an end-to-end working system. It contains:
- Complete source code with zero placeholder or stub functions
- Fully connected frontend and backend
- Pre-populated realistic Cisco enterprise topologies
- 100% locally runnable with zero paid cloud dependency
