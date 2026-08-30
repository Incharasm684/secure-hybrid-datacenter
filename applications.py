from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas

router = APIRouter(prefix="/api/applications", tags=["Applications"])

@router.get("", response_model=List[schemas.ApplicationOut])
def get_applications(db: Session = Depends(get_db)):
    return db.query(models.Application).all()

@router.post("", response_model=schemas.ApplicationOut, status_code=status.HTTP_201_CREATED)
def create_application(app: schemas.ApplicationCreate, db: Session = Depends(get_db)):
    existing = db.query(models.Application).filter(models.Application.id == app.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Application with this ID already exists")
    
    new_app = models.Application(
        id=app.id,
        name=app.name,
        tier=app.tier,
        vpc_id=app.vpc_id,
        is_cloud=app.is_cloud,
        status=app.status or "Healthy",
        security_group_id=app.security_group_id,
        k8s_namespace=app.k8s_namespace,
        ip_address=app.ip_address,
        port=app.port,
        description=app.description
    )
    db.add(new_app)
    db.commit()
    db.refresh(new_app)
    return new_app

@router.put("/{app_id}", response_model=schemas.ApplicationOut)
def update_application(app_id: str, app_update: schemas.ApplicationUpdate, db: Session = Depends(get_db)):
    app = db.query(models.Application).filter(models.Application.id == app_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    
    if app_update.status is not None:
        app.status = app_update.status
    if app_update.security_group_id is not None:
        app.security_group_id = app_update.security_group_id
    if app_update.description is not None:
        app.description = app_update.description

    db.commit()
    db.refresh(app)
    return app

@router.post("/{app_id}/quarantine", response_model=schemas.ApplicationOut)
def quarantine_application(app_id: str, db: Session = Depends(get_db)):
    app = db.query(models.Application).filter(models.Application.id == app_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    
    app.status = "Isolated (Quarantined)" if app.status != "Isolated (Quarantined)" else "Healthy"
    
    # Log the action
    db.add(models.SecurityLog(
        event=f"Application {app.name} security quarantine status changed to {app.status}",
        severity="High" if app.status == "Isolated (Quarantined)" else "Low",
        source="SOC Administrator Console",
        destination=app.ip_address or "Internal Network",
        attack_type="Incident Response / Containment",
        status="Contained" if app.status == "Isolated (Quarantined)" else "Allowed",
        action_taken="Dynamic Security Group & CNI Isolation Applied"
    ))

    db.commit()
    db.refresh(app)
    return app
