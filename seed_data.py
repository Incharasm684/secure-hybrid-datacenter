import datetime
from sqlalchemy.orm import Session
import models

def seed_database(db: Session):
    # Check if database is already seeded
    if db.query(models.User).count() > 0:
        return

    # 1. Seed Role Permissions
    permissions_data = [
        # Administrator
        ("Administrator", "iam:ManageUsers", "Create, update, and remove enterprise identity records", True),
        ("Administrator", "vpc:ManageNetwork", "Configure VPC CIDRs, subnets, and routing tables", True),
        ("Administrator", "secgroup:FullAccess", "Create, modify, and delete cloud security group rules", True),
        ("Administrator", "k8s:ClusterAdmin", "Administer multi-tenant Kubernetes clusters and namespaces", True),
        ("Administrator", "audit:ViewAllLogs", "Inspect comprehensive SOC audit logs and threat telemetry", False),
        
        # Application Developer
        ("Application Developer", "app:DeployWorkload", "Deploy containerized applications into Development namespace", False),
        ("Application Developer", "app:ViewLogs", "Inspect runtime logs and health diagnostics for assigned apps", False),
        ("Application Developer", "secgroup:ViewRules", "View security group boundaries and port allocations", False),
        ("Application Developer", "infra:ModifySettings", "DENIED: Cannot alter routing, firewall, or security groups", True),

        # Network Engineer
        ("Network Engineer", "vpc:ConfigureRouting", "Manage VPC peering, route tables, and transit gateways", True),
        ("Network Engineer", "secgroup:ManageFirewall", "Author granular inbound and outbound security group filters", True),
        ("Network Engineer", "vpn:ManageIPSecTunnel", "Maintain encrypted IPSec tunnel between Data Center and Cloud", True),
        ("Network Engineer", "k8s:ManageNetworkPolicies", "Define and enforce Kubernetes Calico/Cilium network policies", True),

        # Faculty User
        ("Faculty User", "portal:AccessTeachingApps", "Log in to Student Services & Learning Management Portal", False),
        ("Faculty User", "research:AccessDataset", "Execute authorized computational queries in Research VPC", False),
        ("Faculty User", "vpn:RemoteAccess", "Establish secure remote VPN access from home/campus with MFA", False),
        ("Faculty User", "admin:InfrastructureAccess", "DENIED: No administrative or configuration rights", True),
    ]

    for role_name, key, desc, sensitive in permissions_data:
        db.add(models.RolePermission(
            role_name=role_name,
            permission_key=key,
            description=desc,
            is_sensitive=sensitive
        ))

    # 2. Seed Users
    users_data = [
        ("Dr. Aris Vance", "aris.vance@cisco-hybrid.internal", "Administrator", "Cybersecurity Operations", "Active", True),
        ("Elena Rostova", "elena.rostova@cisco-hybrid.internal", "Network Engineer", "Cloud Infrastructure", "Active", True),
        ("Marcus Brody", "marcus.brody@cisco-hybrid.internal", "Application Developer", "Software Engineering", "Active", True),
        ("Prof. Sarah Jenkins", "sarah.jenkins@university.edu", "Faculty User", "Computer Science Faculty", "Active", True),
        ("Devin Chen", "devin.chen@university.edu", "Faculty User", "Data Science & AI Lab", "Active", True),
        ("Guest Auditor", "auditor.external@thirdparty.sec", "Application Developer", "Quality Assurance", "Suspended", False),
    ]

    for name, email, role, dept, status, mfa in users_data:
        db.add(models.User(
            name=name,
            email=email,
            role=role,
            department=dept,
            status=status,
            mfa_enabled=mfa,
            created_at=datetime.datetime.utcnow() - datetime.timedelta(days=12)
        ))

    # 3. Seed VPCs
    vpcs_data = [
        ("vpc-student", "VPC 1: Student Services", "10.1.0.0/16", "Public-facing academic portals, student information API, and read replicas", "Protected", True, 3, ""),
        ("vpc-research", "VPC 2: Research Services", "10.2.0.0/16", "Isolated computational AI workloads, HPC datasets, and container clusters", "Protected", True, 2, ""),
        ("vpc-admin", "VPC 3: Administrative Services", "10.3.0.0/16", "Highly restricted zone hosting enterprise ERP, payroll, and student grade databases", "Strictly Isolated", True, 2, "")
    ]

    for vpc_id, name, cidr, desc, status, iso, subnets, peers in vpcs_data:
        db.add(models.VPC(
            id=vpc_id,
            name=name,
            cidr=cidr,
            description=desc,
            security_status=status,
            is_isolated=iso,
            subnet_count=subnets,
            peer_vpcs=peers
        ))

    # 4. Seed Security Groups & Rules
    sgs_data = [
        ("sg-web-public", "Public Web Tier SG", "Permits HTTP/HTTPS ingress from public internet and forwards to App Tier", "vpc-student"),
        ("sg-app-internal", "Application Tier SG", "Permits incoming microservice calls strictly from Web Tier SG (Port 8080)", "vpc-student"),
        ("sg-db-isolated", "Database Tier SG", "Zero public ingress; permits SQL traffic strictly from App Tier SG (Port 5432)", "vpc-student"),
        ("sg-research-k8s", "Research Compute SG", "Isolates research Kubernetes worker nodes with mTLS within VPC 2", "vpc-research"),
        ("sg-admin-secure", "Enterprise Core SG", "Restricted strictly to IPSec VPN Gateway ingress; zero public routing", "vpc-admin"),
    ]

    for sg_id, name, desc, vpc_id in sgs_data:
        db.add(models.SecurityGroup(id=sg_id, name=name, description=desc, vpc_id=vpc_id))

    # Security Rules
    rules_data = [
        # sg-web-public
        ("sg-web-public", "inbound", "TCP", "80", "0.0.0.0/0", "10.1.1.0/24", "ALLOW", "HTTP Web Traffic from Internet"),
        ("sg-web-public", "inbound", "TCP", "443", "0.0.0.0/0", "10.1.1.0/24", "ALLOW", "HTTPS Secure Web Traffic from Internet"),
        ("sg-web-public", "inbound", "TCP", "22", "0.0.0.0/0", "10.1.1.0/24", "DENY", "Direct SSH from Internet Blocked"),
        ("sg-web-public", "outbound", "TCP", "8080", "10.1.1.0/24", "sg-app-internal", "ALLOW", "Forward authorized requests to Application Tier"),
        
        # sg-app-internal
        ("sg-app-internal", "inbound", "TCP", "8080", "sg-web-public", "10.1.2.0/24", "ALLOW", "API traffic strictly from Web Security Group"),
        ("sg-app-internal", "inbound", "TCP", "ALL", "0.0.0.0/0", "10.1.2.0/24", "DENY", "Direct Public Internet Access Prohibited"),
        ("sg-app-internal", "outbound", "TCP", "5432", "10.1.2.0/24", "sg-db-isolated", "ALLOW", "Database queries to PostgreSQL cluster"),

        # sg-db-isolated
        ("sg-db-isolated", "inbound", "TCP", "5432", "sg-app-internal", "10.1.3.0/24", "ALLOW", "PostgreSQL database access from App Tier only"),
        ("sg-db-isolated", "inbound", "TCP", "ALL", "0.0.0.0/0", "10.1.3.0/24", "DENY", "Zero public internet access to database"),
        ("sg-db-isolated", "inbound", "TCP", "ALL", "sg-web-public", "10.1.3.0/24", "DENY", "Direct Web-to-DB bypass blocked by 3-tier policy"),
        ("sg-db-isolated", "outbound", "TCP", "ALL", "10.1.3.0/24", "0.0.0.0/0", "DENY", "Egress to Internet Blocked (Data exfiltration prevention)"),

        # sg-research-k8s
        ("sg-research-k8s", "inbound", "TCP", "443", "10.2.1.0/24", "10.2.1.0/24", "ALLOW", "Intra-cluster communication for AI training pods"),
        ("sg-research-k8s", "inbound", "TCP", "ALL", "10.1.0.0/16", "10.2.0.0/16", "DENY", "Cross-VPC traffic from Student VPC blocked"),

        # sg-admin-secure
        ("sg-admin-secure", "inbound", "TCP", "443", "192.168.1.0/24", "10.3.1.0/24", "ALLOW", "Encrypted IPSec VPN access from On-Premises DC"),
        ("sg-admin-secure", "inbound", "TCP", "ALL", "0.0.0.0/0", "10.3.1.0/24", "DENY", "Public routing denied for Sensitive Admin DB"),
    ]

    for sg_id, direct, proto, port, src, dst, act, desc in rules_data:
        db.add(models.SecurityRule(
            security_group_id=sg_id,
            direction=direct,
            protocol=proto,
            port=port,
            source=src,
            destination=dst,
            action=act,
            description=desc
        ))

    # 5. Seed Applications (Hybrid and Cloud)
    apps_data = [
        ("app-student-web", "Student Web Portal", "Web", "vpc-student", True, "Healthy", "sg-web-public", "production", "10.1.1.15", 443, "Public-facing campus portal with TLS termination"),
        ("app-student-api", "Student Services API", "Application", "vpc-student", True, "Healthy", "sg-app-internal", "production", "10.1.2.24", 8080, "Core business logic and authentication microservices"),
        ("app-student-db", "Student PostgreSQL Database", "Database", "vpc-student", True, "Healthy", "sg-db-isolated", "", "10.1.3.50", 5432, "Relational store for academic records and enrollment"),
        ("app-research-engine", "HPC AI Research Engine", "Application", "vpc-research", True, "Healthy", "sg-research-k8s", "research", "10.2.1.80", 9000, "Distributed model training and high-performance computing pods"),
        ("app-research-store", "Research Data Lake", "Database", "vpc-research", True, "Healthy", "sg-research-k8s", "research", "10.2.2.10", 9092, "Encrypted object and tensor storage with strict access control"),
        ("app-admin-core", "ERP Financial Core", "Database", "vpc-admin", True, "Healthy", "sg-admin-secure", "", "10.3.1.5", 1521, "Restricted ledger and payroll database accessed via IPSec VPN"),
        ("app-onprem-dc", "Enterprise Active Directory & DC", "Core", None, False, "Healthy", None, "enterprise-core", "192.168.1.10", 389, "On-premises enterprise directory, identity federation, and Cisco ASA firewall"),
        ("app-faculty-portal", "Faculty Remote Workstation Gateway", "Web", None, False, "Healthy", None, "enterprise-core", "192.168.1.45", 443, "Secure remote access concentrator with Duo MFA enforcement"),
    ]

    for app_id, name, tier, vpc_id, is_cloud, status, sg_id, k8s_ns, ip, port, desc in apps_data:
        db.add(models.Application(
            id=app_id,
            name=name,
            tier=tier,
            vpc_id=vpc_id,
            is_cloud=is_cloud,
            status=status,
            security_group_id=sg_id,
            k8s_namespace=k8s_ns,
            ip_address=ip,
            port=port,
            description=desc
        ))

    # 6. Seed Kubernetes Namespaces, Pods & Network Policies
    k8s_ns_data = [
        ("ns-production", "production", "Production", 6, "Active - Strict Calico Policy", "High Isolation"),
        ("ns-development", "development", "Development", 4, "Active - Sandbox Policy", "Namespace Isolated"),
        ("ns-research", "research", "Research", 5, "Active - Zero Trust Workloads", "Strict Isolation"),
        ("ns-enterprise-core", "enterprise-core", "On-Premises Hybrid", 3, "Active - VPN Bridged", "Perimeter Guarded"),
    ]

    for ns_id, name, env, pod_cnt, status, iso_lvl in k8s_ns_data:
        db.add(models.KubernetesNamespace(
            id=ns_id,
            name=name,
            environment=env,
            pod_count=pod_cnt,
            network_policy_status=status,
            isolation_level=iso_lvl
        ))

    # Pods
    k8s_pods_data = [
        ("pod-web-01", "ns-production", "web-frontend-79cf-x1", "app=student-portal", "Running", "172.16.10.11", "backend-service only", "Ingress Controller"),
        ("pod-web-02", "ns-production", "web-frontend-79cf-x2", "app=student-portal", "Running", "172.16.10.12", "backend-service only", "Ingress Controller"),
        ("pod-api-01", "ns-production", "api-gateway-41a0-v1", "app=student-api", "Running", "172.16.10.21", "db-service only", "web-frontend only"),
        ("pod-dev-01", "ns-development", "dev-sandbox-runner-01", "env=dev-testing", "Running", "172.16.20.10", "Dev namespace only (Deny Prod)", "Dev Ingress"),
        ("pod-res-01", "ns-research", "ai-trainer-worker-gpu-1", "role=hpc-worker", "Running", "172.16.30.5", "Research Store only", "Authorized Faculty"),
        ("pod-res-02", "ns-research", "ai-trainer-worker-gpu-2", "role=hpc-worker", "Running", "172.16.30.6", "Research Store only", "Authorized Faculty"),
    ]

    for p_id, ns_id, name, label, status, ip, egress, ingress in k8s_pods_data:
        db.add(models.KubernetesPod(
            id=p_id,
            namespace_id=ns_id,
            name=name,
            app_label=label,
            status=status,
            ip_address=ip,
            egress_allowed_to=egress,
            ingress_allowed_from=ingress
        ))

    # K8s Policies
    k8s_policies_data = [
        ("ns-production", "default-deny-ingress-egress", "all", "Ingress,Egress", "Deny all inbound traffic by default; whitelist label app=student-portal from ingress", "Deny cross-namespace egress; allow internal DNS & DB on port 5432"),
        ("ns-development", "isolate-dev-from-prod", "all", "Egress", "Allow developer pods ingress on port 8080", "Drop all SYN packets destined for production CIDR (172.16.10.0/24)"),
        ("ns-research", "zero-trust-research-enclave", "role=hpc-worker", "Ingress,Egress", "Allow mTLS mutual authentication from Faculty VPN nodes", "Egress locked to VPC 2 internal CIDR (10.2.0.0/16)"),
    ]

    for ns_id, name, sel, p_types, ing_rules, eg_rules in k8s_policies_data:
        db.add(models.KubernetesPolicy(
            namespace_id=ns_id,
            name=name,
            pod_selector=sel,
            policy_types=p_types,
            ingress_rules=ing_rules,
            egress_rules=eg_rules
        ))

    # 7. Seed Security Logs
    logs_data = [
        (datetime.datetime.utcnow() - datetime.timedelta(minutes=4), "Unauthorized SSH Login Attempt Blocked", "High", "198.51.100.42 (WAN)", "10.1.1.15 (Web SG)", "Brute Force Attack", "Blocked", "Dropped by sg-web-public Port 22 Rule", "Automated threat scanner detected 45 failed SSH attempts."),
        (datetime.datetime.utcnow() - datetime.timedelta(minutes=14), "Cross-VPC Lateral Movement Intercepted", "Critical", "10.1.1.15 (Student VPC)", "10.3.1.5 (Admin DB VPC)", "Cross-VPC Attack", "Blocked", "VPC Boundary Isolation & Non-Routed CIDR", "Attacker attempted to probe port 1521 across VPC boundaries; no routing table exists."),
        (datetime.datetime.utcnow() - datetime.timedelta(minutes=32), "Direct Database Ingress Blocked", "High", "198.51.100.99 (Public IP)", "10.1.3.50 (PostgreSQL)", "Direct Data Exfiltration Attempt", "Blocked", "Dropped by sg-db-isolated Policy", "Direct public connection to port 5432 was dropped immediately."),
        (datetime.datetime.utcnow() - datetime.timedelta(hours=1, minutes=15), "Kubernetes Cross-Namespace Probe Dropped", "Medium", "pod-dev-01 (development ns)", "pod-api-01 (production ns)", "Namespace Policy Violation", "Blocked", "Calico NetworkPolicy: isolate-dev-from-prod", "Dev pod attempted to invoke internal production API; dropped by kernel eBPF filter."),
        (datetime.datetime.utcnow() - datetime.timedelta(hours=2, minutes=45), "IAM Privilege Escalation Denied", "High", "marcus.brody (Developer)", "vpc:ManageNetwork (VPC Config)", "Unauthorized IAM Action", "Blocked", "RBAC Enforcer: Missing vpc:ManageNetwork Grant", "Developer role attempted to add unauthorized VPC route; request rejected."),
        (datetime.datetime.utcnow() - datetime.timedelta(hours=4, minutes=10), "IPSec Hybrid VPN Tunnel Health Check", "Low", "192.168.1.1 (Cisco ASA)", "10.0.0.1 (Cloud Security Gateway)", "Telemetry / Health", "Allowed", "IPSec AES-256 GCM Tunnel Active", "Encrypted hybrid link operating with 0% packet loss and 8ms latency."),
        (datetime.datetime.utcnow() - datetime.timedelta(hours=6, minutes=20), "Compromised Container Containment Verified", "Critical", "10.1.1.15 (Web Tier Pod)", "10.1.3.50 (DB Tier)", "Multi-Tier Web Exploit", "Contained", "3-Tier Security Group Isolation Active", "Exploited web server was isolated; database tier blocked all non-API connections."),
    ]

    for ts, ev, sev, src, dst, atype, status, act, det in logs_data:
        db.add(models.SecurityLog(
            timestamp=ts,
            event=ev,
            severity=sev,
            source=src,
            destination=dst,
            attack_type=atype,
            status=status,
            action_taken=act,
            details=det
        ))

    # 8. Seed Security Recommendations
    recommendations_data = [
        ("IAM", "Enforce Multi-Factor Authentication (MFA) Across All Faculty & Contractor Accounts", "Two faculty/contractor user accounts currently have single-factor authentication enabled, creating potential phishing vulnerabilities.", 8, "pending", "enforce_mfa"),
        ("Network Security", "Enable Zero-Trust Default Deny on All Ephemeral Pod Egress Routes", "Development and testing pods have outbound connectivity to public endpoints. Enforcing default-deny egress reduces data exfiltration risks.", 6, "pending", "strict_k8s_egress"),
        ("VPC", "Implement Flow Logs & Anomaly Detection on VPC 2 (Research Enclave)", "VPC Flow Logs should be streamed directly to the Cisco SIEM collector for AI-assisted automated anomaly alerts.", 5, "applied", "enable_vpc_flow_logs"),
        ("Security Groups", "Restrict Internal Application Port 8080 to Exact Pod Security Identity", "Tighten the application tier security group to accept packets only from validated cryptographic workload identities.", 4, "pending", "tighten_app_sg"),
        ("Firewall", "Deploy Cisco Secure Workload (Tetration) Microsegmentation", "Extend microsegmentation across the hybrid IPSec tunnel to provide continuous zero-trust validation for faculty remote desktop connections.", 7, "pending", "enable_microsegmentation")
    ]

    for cat, title, desc, imp, status, act in recommendations_data:
        db.add(models.SecurityRecommendation(
            category=cat,
            title=title,
            description=desc,
            impact_score=imp,
            status=status,
            remediation_action=act
        ))

    db.commit()
