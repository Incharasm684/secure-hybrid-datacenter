from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas

router = APIRouter(prefix="/api/security-groups", tags=["Security Groups"])

@router.get("", response_model=List[schemas.SecurityGroupOut])
def get_security_groups(db: Session = Depends(get_db)):
    return db.query(models.SecurityGroup).all()

@router.post("", response_model=schemas.SecurityGroupOut, status_code=status.HTTP_201_CREATED)
def create_security_group(sg: schemas.SecurityGroupCreate, db: Session = Depends(get_db)):
    existing = db.query(models.SecurityGroup).filter(models.SecurityGroup.id == sg.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Security Group ID already exists")
    
    new_sg = models.SecurityGroup(
        id=sg.id,
        name=sg.name,
        description=sg.description,
        vpc_id=sg.vpc_id
    )
    db.add(new_sg)
    db.commit()
    db.refresh(new_sg)
    return new_sg

@router.put("/{sg_id}", response_model=schemas.SecurityGroupOut)
def update_security_group(sg_id: str, sg_update: schemas.SecurityGroupCreate, db: Session = Depends(get_db)):
    sg = db.query(models.SecurityGroup).filter(models.SecurityGroup.id == sg_id).first()
    if not sg:
        raise HTTPException(status_code=404, detail="Security Group not found")
    
    sg.name = sg_update.name
    sg.description = sg_update.description
    sg.vpc_id = sg_update.vpc_id
    db.commit()
    db.refresh(sg)
    return sg

@router.post("/{sg_id}/rules", response_model=schemas.SecurityRuleOut, status_code=status.HTTP_201_CREATED)
def add_security_rule(sg_id: str, rule: schemas.SecurityRuleCreate, db: Session = Depends(get_db)):
    sg = db.query(models.SecurityGroup).filter(models.SecurityGroup.id == sg_id).first()
    if not sg:
        raise HTTPException(status_code=404, detail="Security Group not found")
    
    new_rule = models.SecurityRule(
        security_group_id=sg_id,
        direction=rule.direction,
        protocol=rule.protocol,
        port=rule.port,
        source=rule.source,
        destination=rule.destination,
        action=rule.action,
        description=rule.description
    )
    db.add(new_rule)
    db.commit()
    db.refresh(new_rule)
    return new_rule

@router.delete("/rules/{rule_id}")
def delete_security_rule(rule_id: int, db: Session = Depends(get_db)):
    rule = db.query(models.SecurityRule).filter(models.SecurityRule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Security Rule not found")
    
    db.delete(rule)
    db.commit()
    return {"detail": "Security rule deleted successfully", "rule_id": rule_id}
