from typing import List, Optional, Any
from pydantic import BaseModel
from datetime import datetime

# --- User & IAM Schemas ---
class UserBase(BaseModel):
    name: str
    email: str
    role: str
    department: Optional[str] = "Information Technology"
    status: Optional[str] = "Active"
    mfa_enabled: Optional[bool] = True

class UserCreate(UserBase):
    pass

class UserUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    department: Optional[str] = None
    status: Optional[str] = None
    mfa_enabled: Optional[bool] = None

class UserOut(UserBase):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class RolePermissionOut(BaseModel):
    id: int
    role_name: str
    permission_key: str
    description: str
    is_sensitive: bool

    class Config:
        from_attributes = True

# --- VPC Schemas ---
class VPCBase(BaseModel):
    id: str
    name: str
    cidr: str
    description: Optional[str] = None
    security_status: Optional[str] = "Protected"
    is_isolated: Optional[bool] = True
    subnet_count: Optional[int] = 2
    peer_vpcs: Optional[str] = ""

class VPCCreate(VPCBase):
    pass

class VPCOut(VPCBase):
    applications_count: Optional[int] = 0
    security_groups_count: Optional[int] = 0

    class Config:
        from_attributes = True

# --- Security Rule & Group Schemas ---
class SecurityRuleBase(BaseModel):
    security_group_id: str
    direction: str = "inbound"
    protocol: str = "TCP"
    port: str = "80"
    source: str = "0.0.0.0/0"
    destination: str = "0.0.0.0/0"
    action: str = "ALLOW"
    description: Optional[str] = None

class SecurityRuleCreate(SecurityRuleBase):
    pass

class SecurityRuleOut(SecurityRuleBase):
    id: int

    class Config:
        from_attributes = True

class SecurityGroupBase(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    vpc_id: Optional[str] = None

class SecurityGroupCreate(SecurityGroupBase):
    pass

class SecurityGroupOut(SecurityGroupBase):
    rules: List[SecurityRuleOut] = []

    class Config:
        from_attributes = True

# --- Application Schemas ---
class ApplicationBase(BaseModel):
    id: str
    name: str
    tier: str
    vpc_id: Optional[str] = None
    is_cloud: bool = True
    status: Optional[str] = "Healthy"
    security_group_id: Optional[str] = None
    k8s_namespace: Optional[str] = ""
    ip_address: Optional[str] = "10.1.1.10"
    port: Optional[int] = 80
    description: Optional[str] = None

class ApplicationCreate(ApplicationBase):
    pass

class ApplicationUpdate(BaseModel):
    status: Optional[str] = None
    security_group_id: Optional[str] = None
    description: Optional[str] = None

class ApplicationOut(ApplicationBase):
    class Config:
        from_attributes = True

# --- Kubernetes Schemas ---
class KubernetesPolicyOut(BaseModel):
    id: int
    namespace_id: str
    name: str
    pod_selector: str
    policy_types: str
    ingress_rules: str
    egress_rules: str

    class Config:
        from_attributes = True

class KubernetesPodOut(BaseModel):
    id: str
    namespace_id: str
    name: str
    app_label: str
    status: str
    ip_address: str
    egress_allowed_to: str
    ingress_allowed_from: str

    class Config:
        from_attributes = True

class KubernetesNamespaceOut(BaseModel):
    id: str
    name: str
    environment: str
    pod_count: int
    network_policy_status: str
    isolation_level: str
    pods: List[KubernetesPodOut] = []
    policies: List[KubernetesPolicyOut] = []

    class Config:
        from_attributes = True

# --- Security Log Schemas ---
class SecurityLogBase(BaseModel):
    event: str
    severity: str = "Medium"
    source: str
    destination: str
    attack_type: str = "Unauthorized Connection"
    status: str = "Blocked"
    action_taken: str = "Dropped by Firewall/Security Group"
    details: Optional[str] = ""

class SecurityLogCreate(SecurityLogBase):
    pass

class SecurityLogOut(SecurityLogBase):
    id: int
    timestamp: datetime

    class Config:
        from_attributes = True

# --- Attack Simulation Schemas ---
class AttackStep(BaseModel):
    step_number: int
    phase: str
    description: str
    actor: str
    target: str
    status: str  # "IN_PROGRESS", "CHECKING_POLICY", "BLOCKED", "CONTAINED", "COMPROMISED"
    security_control: str
    details: str

class SimulateAttackRequest(BaseModel):
    scenario_id: str  # unauthorized_access, compromised_webapp, cross_vpc, k8s_pod_isolation, hybrid_vpn_bypass
    custom_target: Optional[str] = None

class SimulateAttackResponse(BaseModel):
    scenario_id: str
    scenario_name: str
    target: str
    attack_vector: str
    status: str
    result: str
    containment_layer: str
    overall_verdict: str
    steps: List[AttackStep]
    mitigation_summary: str
    timestamp: datetime

# --- Security Recommendation Schemas ---
class SecurityRecommendationOut(BaseModel):
    id: int
    category: str
    title: str
    description: str
    impact_score: int
    status: str
    remediation_action: str

    class Config:
        from_attributes = True

# --- Dashboard Stats Schemas ---
class DashboardStats(BaseModel):
    total_applications: int
    total_vpcs: int
    protected_applications: int
    active_security_groups: int
    active_users: int
    security_alerts_count: int
    attack_simulations_count: int
    security_score: int
    alerts_by_severity: dict
    attacks_by_type: dict
    network_traffic_summary: dict
    recent_logs: List[SecurityLogOut]
    recent_simulations: List[Any]
