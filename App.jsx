import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';

// Pages
import Dashboard from './pages/Dashboard';
import HybridArchitecture from './pages/HybridArchitecture';
import VpcSegmentation from './pages/VpcSegmentation';
import IamManagement from './pages/IamManagement';
import SecurityGroups from './pages/SecurityGroups';
import KubernetesSecurity from './pages/KubernetesSecurity';
import AttackSimulation from './pages/AttackSimulation';
import SecurityLogs from './pages/SecurityLogs';
import SecurityRecommendations from './pages/SecurityRecommendations';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/architecture" element={<HybridArchitecture />} />
          <Route path="/vpc-segmentation" element={<VpcSegmentation />} />
          <Route path="/iam" element={<IamManagement />} />
          <Route path="/security-groups" element={<SecurityGroups />} />
          <Route path="/kubernetes" element={<KubernetesSecurity />} />
          <Route path="/attack-simulation" element={<AttackSimulation />} />
          <Route path="/logs" element={<SecurityLogs />} />
          <Route path="/recommendations" element={<SecurityRecommendations />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
