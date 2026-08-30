import json
import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas

router = APIRouter(prefix="/api", tags=["Attack Simulation"])

@router.post("/simulate-attack", response_model=schemas.SimulateAttackResponse)
def simulate_attack(payload: schemas.SimulateAttackRequest, db: Session = Depends(get_db)):
    scenario_id = payload.scenario_id
    custom_target = payload.custom_target

    now = datetime.datetime.utcnow()

    if scenario_id == "unauthorized_access":
        scenario_name = "Unauthorized Application & IAM Access"
        target = custom_target or "Enterprise Core Identity & VPC Settings"
        attack_vector = "Brute Force & Privilege Escalation"
        status = "Blocked"
        result = "Attack Contained Successfully"
        containment_layer = "IAM RBAC & Duo MFA Enforcement"
        
        steps = [
            schemas.AttackStep(
                step_number=1,
                phase="Reconnaissance & Infiltration",
                description="Attacker executes automated credential stuffing on the campus authentication endpoint.",
                actor="External Threat Actor (198.51.100.77)",
                target=target,
                status="IN_PROGRESS",
                security_control="Web Application Firewall (WAF)",
                details="120 rapid authentication attempts detected within 4 seconds."
            ),
            schemas.AttackStep(
                step_number=2,
                phase="Identity & Access Management (IAM) Check",
                description="Attacker attempts to authenticate without Multi-Factor Authentication (MFA) token.",
                actor="External Threat Actor",
                target="IAM Authentication Broker",
                status="CHECKING_POLICY",
                security_control="Zero-Trust IAM RBAC Policy",
                details="User account requires cryptographic Duo MFA push; secondary challenge unanswered."
            ),
            schemas.AttackStep(
                step_number=3,
                phase="Privilege Escalation Attempt",
                description="Attacker tries to issue API call to modify VPC 3 route tables (vpc:ManageNetwork).",
                actor="External Threat Actor",
                target="Cloud Management Plane",
                status="BLOCKED",
                security_control="Role-Based Access Control (RBAC)",
                details="Action denied: Faculty and unauthenticated sessions lack vpc:ManageNetwork capability."
            ),
            schemas.AttackStep(
                step_number=4,
                phase="Incident Response & Lockdown",
                description="Origin IP blacklisted; session token revoked; security incident logged to SOC SIEM.",
                actor="Cisco Security Orchestrator",
                target="Threat Actor IP",
                status="CONTAINED",
                security_control="Automated Adaptive Security Appliance (ASA) Shunning",
                details="Attack contained at perimeter with zero lateral breach."
            )
        ]
        mitigation_summary = "Identity & Access Management policies strictly prevented unauthorized access. Least-privilege RBAC ensured that even valid credentials could not execute administrative network commands."

    elif scenario_id == "compromised_webapp":
        scenario_name = "Compromised Web App Multi-Tier Lateral Pivot"
        target = custom_target or "Student PostgreSQL Database (10.1.3.50)"
        attack_vector = "Web Vulnerability -> Lateral Movement Pivot"
        status = "Blocked"
        result = "Attack Contained Successfully"
        containment_layer = "3-Tier Cloud Security Groups & Network Segmentation"

        steps = [
            schemas.AttackStep(
                step_number=1,
                phase="Initial Web Tier Breach",
                description="Attacker exploits zero-day input vulnerability in public-facing Web Portal (Port 443).",
                actor="Remote Exploit Scanner",
                target="Student Web Portal (10.1.1.15)",
                status="COMPROMISED",
                security_control="Web Tier Security Group (sg-web-public)",
                details="Reverse shell established within isolated Web container container sandbox."
            ),
            schemas.AttackStep(
                step_number=2,
                phase="Direct Database Exfiltration Attempt",
                description="From compromised Web container, attacker attempts direct raw TCP connection to Database (10.1.3.50:5432).",
                actor="Compromised Web Pod",
                target="Student Database (10.1.3.50)",
                status="CHECKING_POLICY",
                security_control="Database Security Group (sg-db-isolated)",
                details="Checking inbound firewall rule: Source 10.1.1.15 is NOT in allowed sg-app-internal group."
            ),
            schemas.AttackStep(
                step_number=3,
                phase="Security Group Enforcement",
                description="Database Security Group immediately drops all direct packets originating from Web Tier.",
                actor="Cloud Security Gateway",
                target="Student Database Tier",
                status="BLOCKED",
                security_control="3-Tier Microsegmentation Filter",
                details="Packet dropped: DB tier permits SQL ingress strictly from Application Tier (sg-app-internal)."
            ),
            schemas.AttackStep(
                step_number=4,
                phase="Enterprise Network Isolation Check",
                description="Attacker attempts to traverse IPSec hybrid VPN tunnel to probe on-premises Active Directory.",
                actor="Compromised Web Pod",
                target="Enterprise Core DC (192.168.1.10)",
                status="BLOCKED",
                security_control="Cisco Enterprise Firewall & VPN Transit ACL",
                details="Cisco ASA drops cross-environment packet; Public cloud web pods cannot route to on-premise core."
            ),
            schemas.AttackStep(
                step_number=5,
                phase="Automated Isolation & Quarantine",
                description="SOC triggers dynamic quarantine on compromised pod; healthy replica spawned automatically.",
                actor="Cisco Security Orchestrator",
                target="Student Web Portal",
                status="CONTAINED",
                security_control="Automated Network Quarantine & CNI Isolation",
                details="Attack completely contained within Tier 1; Database and Enterprise DC remain 100% untouched."
            )
        ]
        mitigation_summary = "3-Tier Network Architecture and Security Groups blocked direct web-to-database communication. Network segmentation stopped lateral movement to the Enterprise Data Center."

    elif scenario_id == "cross_vpc":
        scenario_name = "Cross-VPC Lateral Movement Attack"
        target = custom_target or "Administrative Services VPC 3 (10.3.0.0/16)"
        attack_vector = "Inter-VPC Port Scanning & Route Hijacking"
        status = "Blocked"
        result = "Attack Contained Successfully"
        containment_layer = "VPC Isolation Boundaries & Non-Routed CIDRs"

        steps = [
            schemas.AttackStep(
                step_number=1,
                phase="Internal Network Reconnaissance",
                description="Threat actor inside Student Services VPC (10.1.0.0/16) conducts port scan against 10.3.1.0/24 (Admin VPC).",
                actor="Threat Actor in VPC 1",
                target="Admin ERP Core (10.3.1.5)",
                status="IN_PROGRESS",
                security_control="Cloud VPC Router",
                details="Nmap SYN scan targeting Oracle ERP port 1521 across VPC boundaries."
            ),
            schemas.AttackStep(
                step_number=2,
                phase="Routing Table & Peering Validation",
                description="Cloud routing table inspects packet destination CIDR 10.3.0.0/16.",
                actor="Cloud Transit Virtual Router",
                target="VPC Route Table",
                status="CHECKING_POLICY",
                security_control="VPC Route Isolation Boundary",
                details="No VPC Peering Connection or Transit Route exists between VPC 1 and VPC 3."
            ),
            schemas.AttackStep(
                step_number=3,
                phase="Packet Blackholing & Drop",
                description="Virtual router discards packet (ICMP Host Unreachable / Blackhole Drop).",
                actor="Cloud Network Fabric",
                target="Admin VPC Boundary",
                status="BLOCKED",
                security_control="VPC Network Boundary Isolation",
                details="Packets cannot cross un-peered VPC boundaries under zero-trust cloud architecture."
            ),
            schemas.AttackStep(
                step_number=4,
                phase="SIEM Anomaly Alert Triggered",
                description="VPC Flow Logs stream cross-VPC drop event to Cisco SIEM with Critical severity.",
                actor="Cisco Threat Intelligence",
                target="Security Operations Center",
                status="CONTAINED",
                security_control="VPC Flow Logs & SIEM Anomaly Detector",
                details="High-confidence lateral movement indicator triggered; attacker isolated inside VPC 1 sandbox."
            )
        ]
        mitigation_summary = "VPC segmentation created impermeable boundaries between Student Services and Administrative Services. Without explicit VPC peering, inter-VPC traffic is physically impossible."

    else:  # k8s_pod_isolation
        scenario_name = "Kubernetes Cross-Namespace Policy Violation"
        target = custom_target or "Production API Gateway Pod (production namespace)"
        attack_vector = "Pod-to-Pod Cross-Namespace Injection"
        status = "Blocked"
        result = "Attack Contained Successfully"
        containment_layer = "Kubernetes Calico/Cilium NetworkPolicy (eBPF)"

        steps = [
            schemas.AttackStep(
                step_number=1,
                phase="Sandbox Pod Escape Probe",
                description="Malicious script running in Development pod (172.16.20.10) probes Production pod IP (172.16.10.21).",
                actor="Sandbox Runner (dev namespace)",
                target="api-gateway-41a0-v1 (prod namespace)",
                status="IN_PROGRESS",
                security_control="Kubernetes CNI Plugin",
                details="Attacker generates HTTP GET request targeting internal production endpoint."
            ),
            schemas.AttackStep(
                step_number=2,
                phase="Network Policy Evaluation",
                description="Calico CNI evaluates egress rules of development namespace and ingress rules of production.",
                actor="Kubernetes Kernel eBPF Engine",
                target="NetworkPolicy: isolate-dev-from-prod",
                status="CHECKING_POLICY",
                security_control="Kubernetes NetworkPolicy Controller",
                details="Rule check: Namespace development is strictly blocked from communicating with namespace production."
            ),
            schemas.AttackStep(
                step_number=3,
                phase="Kernel Level Packet Drop",
                description="eBPF hook in Linux kernel drops TCP handshake SYN packet before socket creation.",
                actor="Host OS Kernel (eBPF)",
                target="Production Pod",
                status="BLOCKED",
                security_control="eBPF Zero-Trust Microsegmentation",
                details="Packet dropped at node network interface with 0 CPU overhead on production pods."
            ),
            schemas.AttackStep(
                step_number=4,
                phase="Security Telemetry Dispatch",
                description="Policy violation event forwarded to Kubernetes audit log and SOC monitoring dashboard.",
                actor="K8s Audit Logger",
                target="SOC Dashboard",
                status="CONTAINED",
                security_control="Kubernetes Audit & Threat Detection",
                details="Zero unauthorized cross-namespace requests reached production microservices."
            )
        ]
        mitigation_summary = "Kubernetes Network Policies enforced strict namespace isolation. Development workloads were unable to access production microservices."

    # Record the simulation in DB
    sim_record = models.AttackSimulation(
        scenario_id=scenario_id,
        scenario_name=scenario_name,
        target=target,
        attack_vector=attack_vector,
        result=result,
        containment_layer=containment_layer,
        steps_json=json.dumps([s.model_dump() for s in steps]),
        timestamp=now
    )
    db.add(sim_record)

    # Record a corresponding High/Critical Security Log
    db.add(models.SecurityLog(
        timestamp=now,
        event=f"Attack Simulation: {scenario_name} executed against {target}",
        severity="Critical" if "Cross-VPC" in scenario_name or "Lateral" in scenario_name else "High",
        source=steps[0].actor,
        destination=target,
        attack_type=scenario_name,
        status="Contained",
        action_taken=f"Blocked by {containment_layer}",
        details=mitigation_summary
    ))

    db.commit()

    return schemas.SimulateAttackResponse(
        scenario_id=scenario_id,
        scenario_name=scenario_name,
        target=target,
        attack_vector=attack_vector,
        status=status,
        result=result,
        containment_layer=containment_layer,
        overall_verdict="ATTACK CONTAINED - ZERO LATERAL SPREAD",
        steps=steps,
        mitigation_summary=mitigation_summary,
        timestamp=now
    )

@router.get("/simulations/history")
def get_simulation_history(db: Session = Depends(get_db)):
    sims = db.query(models.AttackSimulation).order_by(models.AttackSimulation.timestamp.desc()).limit(15).all()
    return [
        {
            "id": s.id,
            "scenario_id": s.scenario_id,
            "scenario_name": s.scenario_name,
            "target": s.target,
            "attack_vector": s.attack_vector,
            "result": s.result,
            "containment_layer": s.containment_layer,
            "steps": json.loads(s.steps_json) if s.steps_json else [],
            "timestamp": s.timestamp.isoformat()
        } for s in sims
    ]
