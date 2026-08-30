import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base, SessionLocal
from seed_data import seed_database
from routers import (
    dashboard,
    users,
    vpcs,
    applications,
    security_groups,
    k8s,
    simulation,
    logs,
    recommendations
)

# Initialize Database and create tables
Base.metadata.create_all(bind=engine)

# Seed realistic enterprise data
db = SessionLocal()
try:
    seed_database(db)
finally:
    db.close()

# Initialize FastAPI Application
app = FastAPI(
    title="Secure Hybrid Data Center Security Simulator API",
    description="Backend API for simulating hybrid enterprise data center and cloud security architectures, IAM, Security Groups, VPC isolation, and cyberattack containment.",
    version="1.0.0"
)

# Configure CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(dashboard.router)
app.include_router(users.router)
app.include_router(vpcs.router)
app.include_router(applications.router)
app.include_router(security_groups.router)
app.include_router(k8s.router)
app.include_router(simulation.router)
app.include_router(logs.router)
app.include_router(recommendations.router)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "system": "Secure Hybrid Data Center Security Simulator",
        "project": "Cisco Virtual Internship 2026",
        "docs_url": "/docs"
    }

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "hybrid-dc-security-api"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
