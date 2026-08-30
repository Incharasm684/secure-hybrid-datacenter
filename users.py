from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas

router = APIRouter(prefix="/api", tags=["IAM & Users"])

@router.get("/users", response_model=List[schemas.UserOut])
def get_users(db: Session = Depends(get_db)):
    return db.query(models.User).all()

@router.post("/users", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == user.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="User with this email already exists")
    
    new_user = models.User(
        name=user.name,
        email=user.email,
        role=user.role,
        department=user.department,
        status=user.status,
        mfa_enabled=user.mfa_enabled
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.put("/users/{user_id}", response_model=schemas.UserOut)
def update_user(user_id: int, user_update: schemas.UserUpdate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user_update.name is not None:
        user.name = user_update.name
    if user_update.role is not None:
        user.role = user_update.role
    if user_update.department is not None:
        user.department = user_update.department
    if user_update.status is not None:
        user.status = user_update.status
    if user_update.mfa_enabled is not None:
        user.mfa_enabled = user_update.mfa_enabled

    db.commit()
    db.refresh(user)
    return user

@router.delete("/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Keep at least one admin
    if user.role == "Administrator":
        admin_count = db.query(models.User).filter(models.User.role == "Administrator").count()
        if admin_count <= 1:
            raise HTTPException(status_code=400, detail="Cannot delete the primary Administrator account")

    db.delete(user)
    db.commit()
    return {"detail": "User deleted successfully", "id": user_id}

@router.post("/users/{user_id}/toggle-mfa", response_model=schemas.UserOut)
def toggle_user_mfa(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.mfa_enabled = not user.mfa_enabled
    db.commit()
    db.refresh(user)
    return user

@router.get("/roles")
def get_roles(db: Session = Depends(get_db)):
    permissions = db.query(models.RolePermission).all()
    roles_dict = {}
    for p in permissions:
        if p.role_name not in roles_dict:
            roles_dict[p.role_name] = []
        roles_dict[p.role_name].append({
            "key": p.permission_key,
            "description": p.description,
            "is_sensitive": p.is_sensitive
        })
    
    return [
        {
            "role": role_name,
            "permissions": perms,
            "user_count": db.query(models.User).filter(models.User.role == role_name).count()
        }
        for role_name, perms in roles_dict.items()
    ]

@router.get("/permissions", response_model=List[schemas.RolePermissionOut])
def get_permissions(db: Session = Depends(get_db)):
    return db.query(models.RolePermission).all()
