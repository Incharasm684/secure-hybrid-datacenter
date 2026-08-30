from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas

router = APIRouter(prefix="/api/vpcs", tags=["VPCs"])

@router.get("", response_model=List[schemas.VPCOut])
def get_vpcs(db: Session = Depends(get_db)):
    vpcs = db.query(models.VPC).all()
    results = []
    for v in vpcs:
        vpc_dict = schemas.VPCOut(
            id=v.id,
            name=v.name,
            cidr=v.cidr,
            description=v.description,
            security_status=v.security_status,
            is_isolated=v.is_isolated,
            subnet_count=v.subnet_count,
            peer_vpcs=v.peer_vpcs,
            applications_count=len(v.applications),
            security_groups_count=len(v.security_groups)
        )
        results.append(vpc_dict)
    return results

@router.post("", response_model=schemas.VPCOut, status_code=status.HTTP_201_CREATED)
def create_vpc(vpc: schemas.VPCCreate, db: Session = Depends(get_db)):
    existing = db.query(models.VPC).filter(models.VPC.id == vpc.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="VPC with this ID already exists")
    
    new_vpc = models.VPC(
        id=vpc.id,
        name=vpc.name,
        cidr=vpc.cidr,
        description=vpc.description,
        security_status=vpc.security_status,
        is_isolated=vpc.is_isolated,
        subnet_count=vpc.subnet_count,
        peer_vpcs=vpc.peer_vpcs
    )
    db.add(new_vpc)
    db.commit()
    db.refresh(new_vpc)
    return schemas.VPCOut(
        id=new_vpc.id,
        name=new_vpc.name,
        cidr=new_vpc.cidr,
        description=new_vpc.description,
        security_status=new_vpc.security_status,
        is_isolated=new_vpc.is_isolated,
        subnet_count=new_vpc.subnet_count,
        peer_vpcs=new_vpc.peer_vpcs,
        applications_count=0,
        security_groups_count=0
    )

@router.get("/{vpc_id}")
def get_vpc_details(vpc_id: str, db: Session = Depends(get_db)):
    v = db.query(models.VPC).filter(models.VPC.id == vpc_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="VPC not found")
    
    return {
        "id": v.id,
        "name": v.name,
        "cidr": v.cidr,
        "description": v.description,
        "security_status": v.security_status,
        "is_isolated": v.is_isolated,
        "subnet_count": v.subnet_count,
        "peer_vpcs": v.peer_vpcs,
        "applications": [
            {
                "id": a.id,
                "name": a.name,
                "tier": a.tier,
                "status": a.status,
                "ip_address": a.ip_address,
                "security_group_id": a.security_group_id
            } for a in v.applications
        ],
        "security_groups": [
            {
                "id": sg.id,
                "name": sg.name,
                "description": sg.description,
                "rules_count": len(sg.rules)
            } for sg in v.security_groups
        ]
    }

@router.put("/{vpc_id}/toggle-isolation")
def toggle_vpc_isolation(vpc_id: str, db: Session = Depends(get_db)):
    v = db.query(models.VPC).filter(models.VPC.id == vpc_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="VPC not found")
    
    v.is_isolated = not v.is_isolated
    v.security_status = "Strictly Isolated" if v.is_isolated else "Peering Allowed (Monitored)"
    db.commit()
    return {"id": v.id, "is_isolated": v.is_isolated, "security_status": v.security_status}
