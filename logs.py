from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from database import get_db
import models
import schemas

router = APIRouter(prefix="/api/logs", tags=["Security Logs & Alerts"])

@router.get("", response_model=List[schemas.SecurityLogOut])
def get_logs(
    severity: Optional[str] = Query(None),
    attack_type: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    search: Optional[str] = Query(None),
    limit: int = Query(50, le=200),
    db: Session = Depends(get_db)
):
    query = db.query(models.SecurityLog)

    if severity and severity != "ALL":
        query = query.filter(models.SecurityLog.severity == severity)
    if attack_type and attack_type != "ALL":
        query = query.filter(models.SecurityLog.attack_type == attack_type)
    if status_filter and status_filter != "ALL":
        query = query.filter(models.SecurityLog.status == status_filter)
    if search:
        s = f"%{search}%"
        query = query.filter(
            or_(
                models.SecurityLog.event.ilike(s),
                models.SecurityLog.source.ilike(s),
                models.SecurityLog.destination.ilike(s),
                models.SecurityLog.action_taken.ilike(s),
                models.SecurityLog.attack_type.ilike(s)
            )
        )

    return query.order_by(models.SecurityLog.timestamp.desc()).limit(limit).all()

@router.post("", response_model=schemas.SecurityLogOut, status_code=status.HTTP_201_CREATED)
def create_log(log: schemas.SecurityLogCreate, db: Session = Depends(get_db)):
    new_log = models.SecurityLog(
        event=log.event,
        severity=log.severity,
        source=log.source,
        destination=log.destination,
        attack_type=log.attack_type,
        status=log.status,
        action_taken=log.action_taken,
        details=log.details or ""
    )
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    return new_log

@router.delete("/clear")
def clear_logs(db: Session = Depends(get_db)):
    db.query(models.SecurityLog).delete()
    db.commit()
    return {"detail": "Security logs cleared"}
