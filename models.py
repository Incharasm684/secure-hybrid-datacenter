import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    role = Column(String(50), nullable=False)  # Administrator, Application Developer, Network Engineer, Faculty User
    department = Column(String(100), default="Information Technology")
    status = Column(String(20), default="Active")  # Active, Suspended, Inactive
    mfa_enabled = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class RolePermission(Base):
    __tablename__ = "role_permissions"

    id = Column(Integer, primary_key=True, index=True)
    role_name = Column(String(50), nullable=False, index=True)
    permission_key = Column(String(100), nullable=False)
    description = Column(String(255), nullable=False)
    is_sensitive = Column(Boolean, default=False)

class VPC(Base):
    __tablename__ = "vpcs"

    id = Column(String(50), primary_key=True, index=True)  # vpc-student, vpc-research, vpc-admin
    name = Column(String(100), nullable=False)
    cidr = Column(String(50), nullable=False)
    description = Column(String(255))
    security_status = Column(String(50), default="Protected")  # Protected, Isolated, Monitoring
    is_isolated = Column(Boolean, default=True)
    subnet_count = Column(Integer, default=2)
    peer_vpcs = Column(String(255), default="")  # comma-separated list of allowed peering

    applications = relationship("Application", back_populates="vpc", cascade="all, delete-orphan")
    security_groups = relationship("SecurityGroup", back_populates="vpc", cascade="all, delete-orphan")

class SecurityGroup(Base):
    __tablename__ = "security_groups"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(String(255))
    vpc_id = Column(String(50), ForeignKey("vpcs.id"), nullable=True)

    vpc = relationship("VPC", back_populates="security_groups")
    rules = relationship("SecurityRule", back_populates="security_group", cascade="all, delete-orphan")

class SecurityRule(Base):
    __tablename__ = "security_rules"

    id = Column(Integer, primary_key=True, index=True)
    security_group_id = Column(String(50), ForeignKey("security_groups.id"), nullable=False)
    direction = Column(String(20), default="inbound")  # inbound, outbound
    protocol = Column(String(20), default="TCP")  # TCP, UDP, ICMP, ALL
    port = Column(String(50), default="80")  # 80, 443, 8080, 5432, ALL
    source = Column(String(100), default="0.0.0.0/0")  # CIDR or Security Group ID
    destination = Column(String(100), default="0.0.0.0/0")
    action = Column(String(20), default="ALLOW")  # ALLOW, DENY
    description = Column(String(255))

    security_group = relationship("SecurityGroup", back_populates="rules")

class Application(Base):
    __tablename__ = "applications"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    tier = Column(String(50), nullable=False)  # Web, Application, Database, Core
    vpc_id = Column(String(50), ForeignKey("vpcs.id"), nullable=True)
    is_cloud = Column(Boolean, default=True)  # True = Public Cloud, False = Private Data Center
    status = Column(String(50), default="Healthy")  # Healthy, Protected, Compromised, Isolated
    security_group_id = Column(String(50), ForeignKey("security_groups.id"), nullable=True)
    k8s_namespace = Column(String(50), default="")
    ip_address = Column(String(50), default="10.1.1.10")
    port = Column(Integer, default=80)
    description = Column(String(255))

    vpc = relationship("VPC", back_populates="applications")

class KubernetesNamespace(Base):
    __tablename__ = "k8s_namespaces"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    environment = Column(String(50), default="Production")  # Production, Development, Research
    pod_count = Column(Integer, default=4)
    network_policy_status = Column(String(50), default="Active - Zero Trust")
    isolation_level = Column(String(50), default="Strict Isolation")

    policies = relationship("KubernetesPolicy", back_populates="namespace", cascade="all, delete-orphan")
    pods = relationship("KubernetesPod", back_populates="namespace", cascade="all, delete-orphan")

class KubernetesPod(Base):
    __tablename__ = "k8s_pods"

    id = Column(String(50), primary_key=True, index=True)
    namespace_id = Column(String(50), ForeignKey("k8s_namespaces.id"), nullable=False)
    name = Column(String(100), nullable=False)
    app_label = Column(String(50), nullable=False)
    status = Column(String(50), default="Running")
    ip_address = Column(String(50), default="172.16.1.12")
    egress_allowed_to = Column(String(255), default="Same Namespace Only")
    ingress_allowed_from = Column(String(255), default="Ingress Controller")

    namespace = relationship("KubernetesNamespace", back_populates="pods")

class KubernetesPolicy(Base):
    __tablename__ = "k8s_policies"

    id = Column(Integer, primary_key=True, index=True)
    namespace_id = Column(String(50), ForeignKey("k8s_namespaces.id"), nullable=False)
    name = Column(String(100), nullable=False)
    pod_selector = Column(String(100), default="all")
    policy_types = Column(String(100), default="Ingress,Egress")
    ingress_rules = Column(Text, default="Deny All Except Authorized Labels")
    egress_rules = Column(Text, default="Deny All Inter-Namespace Traffic")

    namespace = relationship("KubernetesNamespace", back_populates="policies")

class SecurityLog(Base):
    __tablename__ = "security_logs"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    event = Column(String(255), nullable=False)
    severity = Column(String(20), default="Medium")  # Low, Medium, High, Critical
    source = Column(String(100), nullable=False)
    destination = Column(String(100), nullable=False)
    attack_type = Column(String(100), default="Unauthorized Connection")
    status = Column(String(50), default="Blocked")  # Blocked, Contained, Detected, Allowed
    action_taken = Column(String(255), default="Dropped by Firewall/Security Group")
    details = Column(Text, default="")

class AttackSimulation(Base):
    __tablename__ = "attack_simulations"

    id = Column(Integer, primary_key=True, index=True)
    scenario_id = Column(String(50), nullable=False)
    scenario_name = Column(String(100), nullable=False)
    target = Column(String(100), nullable=False)
    attack_vector = Column(String(100), nullable=False)
    result = Column(String(50), default="Attack Contained Successfully")
    containment_layer = Column(String(100), default="Network Segmentation / Security Group")
    steps_json = Column(Text, default="[]")
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

class SecurityRecommendation(Base):
    __tablename__ = "security_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(50), default="Network Security")  # IAM, Network Security, VPC, Kubernetes, Firewall
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    impact_score = Column(Integer, default=5)
    status = Column(String(20), default="pending")  # pending, applied
    remediation_action = Column(String(100), default="apply_policy")
