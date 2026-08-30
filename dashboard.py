from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/stats", response_model=schemas.DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_apps = db.query(models.Application).count()
    protected_apps = db.query(models.Application).filter(models.Application.status.in_(["Healthy", "Protected"])).count()
    total_vpcs = db.query(models.VPC).count()
    active_sgs = db.query(models.SecurityGroup).count()
    active_users = db.query(models.User).filter(models.User.status == "Active").count()
    alerts_count = db.query(models.SecurityLog).count()
    sim_count = db.query(models.AttackSimulation).count()

    # Dynamic Security Score computation (Base 75 + bonuses for security posture)
    base_score = 75
    applied_recs = db.query(models.SecurityRecommendation).filter(models.SecurityRecommendation.status == "applied").all()
    for rec in applied_recs:
        base_score += rec.impact_score
    
    # Check MFA coverage
    total_active_users = db.query(models.User).filter(models.User.status == "Active").count()
    mfa_users = db.query(models.User).filter(models.User.status == "Active", models.User.mfa_enabled == True).count()
    if total_active_users > 0 and (mfa_users / total_active_users) >= 0.8:
        base_score += 5

    # Check VPC isolation
    isolated_vpcs = db.query(models.VPC).filter(models.VPC.is_isolated == True).count()
    if isolated_vpcs >= total_vpcs:
        base_score += 4

    security_score = min(base_score, 100)

    # Alerts by severity
    logs = db.query(models.SecurityLog).all()
    severity_counts = {"Low": 0, "Medium": 0, "High": 0, "Critical": 0}
    for log in logs:
        if log.severity in severity_counts:
            severity_counts[log.severity] += 1
        else:
            severity_counts["Medium"] += 1

    # Attack types
    attack_counts = {
        "Brute Force / IAM": 0,
        "Cross-VPC Lateral Movement": 0,
        "Direct Database Ingress": 0,
        "K8s Cross-Namespace Probe": 0,
        "Web Tier Pivot Exploit": 0
    }
    for log in logs:
        if "SSH" in log.event or "IAM" in log.event:
            attack_counts["Brute Force / IAM"] += 1
        elif "Cross-VPC" in log.event:
            attack_counts["Cross-VPC Lateral Movement"] += 1
        elif "Database" in log.event:
            attack_counts["Direct Database Ingress"] += 1
        elif "Namespace" in log.event or "Kubernetes" in log.event:
            attack_counts["K8s Cross-Namespace Probe"] += 1
        else:
            attack_counts["Web Tier Pivot Exploit"] += 1

    # Network traffic summary
    traffic_summary = {
        "total_packets_inspected": "1,489,200",
        "allowed_traffic_ratio": "94.2%",
        "blocked_malicious_packets": "86,410",
        "hybrid_vpn_tunnel_status": "Encrypted (IPSec AES-256)",
        "firewall_inspection_state": "Active (Cisco ASA)",
        "zero_trust_enforcement": "100%"
    }

    recent_logs = db.query(models.SecurityLog).order_by(models.SecurityLog.timestamp.desc()).limit(6).all()
    recent_sims = db.query(models.AttackSimulation).order_by(models.AttackSimulation.timestamp.desc()).limit(4).all()

    return schemas.DashboardStats(
        total_applications=total_apps,
        total_vpcs=total_vpcs,
        protected_applications=protected_apps,
        active_security_groups=active_sgs,
        active_users=active_users,
        security_alerts_count=alerts_count,
        attack_simulations_count=sim_count,
        security_score=security_score,
        alerts_by_severity=severity_counts,
        attacks_by_type=attack_counts,
        network_traffic_summary=traffic_summary,
        recent_logs=recent_logs,
        recent_simulations=[
            {
                "id": sim.id,
                "scenario_name": sim.scenario_name,
                "target": sim.target,
                "result": sim.result,
                "containment_layer": sim.containment_layer,
                "timestamp": sim.timestamp.isoformat()
            } for sim in recent_sims
        ]
    )
