from typing import List
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas

router = APIRouter(prefix="/api/k8s", tags=["Kubernetes Security"])

@router.get("/namespaces", response_model=List[schemas.KubernetesNamespaceOut])
def get_namespaces(db: Session = Depends(get_db)):
    return db.query(models.KubernetesNamespace).all()

@router.get("/policies", response_model=List[schemas.KubernetesPolicyOut])
def get_policies(db: Session = Depends(get_db)):
    return db.query(models.KubernetesPolicy).all()

@router.post("/test-traffic")
def test_pod_traffic(payload: dict = Body(...), db: Session = Depends(get_db)):
    source_pod_id = payload.get("source_pod_id")
    target_pod_id = payload.get("target_pod_id")
    target_port = payload.get("target_port", 80)

    src_pod = db.query(models.KubernetesPod).filter(models.KubernetesPod.id == source_pod_id).first()
    dst_pod = db.query(models.KubernetesPod).filter(models.KubernetesPod.id == target_pod_id).first()

    if not src_pod or not dst_pod:
        raise HTTPException(status_code=404, detail="Source or target pod not found")

    # Evaluate traffic
    allowed = False
    reason = ""
    rule_applied = ""

    if src_pod.namespace_id == dst_pod.namespace_id:
        if "web" in src_pod.name and "api" in dst_pod.name:
            allowed = True
            reason = "Authorized In-Namespace Pod Communication (Web -> API allowed on port 8080)"
            rule_applied = "Calico NetworkPolicy: allow-ingress-web-to-api"
        elif "web" in src_pod.name and "web" in dst_pod.name:
            allowed = True
            reason = "Intra-tier cluster health check allowed"
            rule_applied = "Default In-Tier Mesh Policy"
        else:
            allowed = False
            reason = "Default Deny: No explicit Ingress rule matched between these pod labels"
            rule_applied = "Calico NetworkPolicy: default-deny-all"
    else:
        # Cross namespace traffic is strictly blocked by default
        allowed = False
        reason = f"Cross-Namespace Isolation: Traffic from {src_pod.namespace.name} to {dst_pod.namespace.name} is prohibited"
        rule_applied = "Calico NetworkPolicy: isolate-namespaces-zero-trust"

    # Record log
    db.add(models.SecurityLog(
        event=f"K8s Traffic Probe: {src_pod.name} ({src_pod.namespace.name}) -> {dst_pod.name} ({dst_pod.namespace.name})",
        severity="Low" if allowed else "Medium",
        source=f"{src_pod.ip_address} ({src_pod.name})",
        destination=f"{dst_pod.ip_address} ({dst_pod.name})",
        attack_type="K8s Pod-to-Pod Traffic Test",
        status="Allowed" if allowed else "Blocked",
        action_taken=rule_applied,
        details=reason
    ))
    db.commit()

    return {
        "source_pod": {"id": src_pod.id, "name": src_pod.name, "namespace": src_pod.namespace.name, "ip": src_pod.ip_address},
        "target_pod": {"id": dst_pod.id, "name": dst_pod.name, "namespace": dst_pod.namespace.name, "ip": dst_pod.ip_address},
        "allowed": allowed,
        "action": "ALLOW" if allowed else "DROP",
        "reason": reason,
        "rule_applied": rule_applied
    }
