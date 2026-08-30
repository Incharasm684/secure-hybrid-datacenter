from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas

router = APIRouter(prefix="/api/recommendations", tags=["Security Recommendations"])

@router.get("", response_model=List[schemas.SecurityRecommendationOut])
def get_recommendations(db: Session = Depends(get_db)):
    return db.query(models.SecurityRecommendation).all()

@router.post("/remediate/{rec_id}")
def remediate_recommendation(rec_id: int, db: Session = Depends(get_db)):
    rec = db.query(models.SecurityRecommendation).filter(models.SecurityRecommendation.id == rec_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")

    rec.status = "applied"
    
    # If the recommendation was for MFA, enable MFA for all users
    if rec.remediation_action == "enforce_mfa":
        users = db.query(models.User).all()
        for u in users:
            u.mfa_enabled = True

    # Record log
    db.add(models.SecurityLog(
        event=f"Security Posture Hardening Applied: {rec.title}",
        severity="Low",
        source="Cisco Security Posture Optimizer",
        destination="Hybrid Infrastructure",
        attack_type="Configuration Hardening",
        status="Allowed",
        action_taken=f"Applied Policy ({rec.remediation_action}) +{rec.impact_score} Score Points",
        details="Automated zero-trust remediation applied across network interfaces."
    ))

    db.commit()
    db.refresh(rec)
    return {"detail": "Recommendation remediated successfully", "recommendation": rec}

@router.post("/reset")
def reset_recommendations(db: Session = Depends(get_db)):
    recs = db.query(models.SecurityRecommendation).all()
    for r in recs:
        r.status = "pending"
    db.commit()
    return {"detail": "Recommendations reset to pending"}
