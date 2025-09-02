import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CreateAgent from './pages/CreateAgent';
import Monitoring from './pages/Monitoring';
// import Deploy from './pages/Deploy';
import Evaluation from './pages/Evaluation';
import PromptManagement from './pages/PromptManagement';
import ApiKeys from './pages/ApiKeys';
// import Templates from './pages/Templates';
// import Team from './pages/Team';
// import CreateMcpServer from './pages/CreateMcpServer';
// import McpServerRegistry from './pages/McpServerRegistry';
// import McpServerDetail from './pages/McpServerDetail';
import ModifyAgent from './pages/ModifyAgent';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/create-agent" element={<CreateAgent />} />
        <Route path="/monitoring" element={<Monitoring />} />
        {/* <Route path="/deploy" element={<Deploy />} /> */}
        <Route path="/evaluation" element={<Evaluation />} />
        <Route path="/prompt-management" element={<PromptManagement />} />
        <Route path="/api-keys" element={<ApiKeys />} />
        {/* <Route path="/templates" element={<Templates />} /> */}
        {/* <Route path="/team" element={<Team />} /> */}
        {/* <Route path="/create-mcp-server" element={<CreateMcpServer />} /> */}
        {/* <Route path="/mcp-servers" element={<McpServerRegistry />} /> */}
        {/* <Route path="/mcp-servers/:id" element={<McpServerDetail />} /> */}
        <Route path="/modify-agent" element={<ModifyAgent />} />
        <Route path="/modify-agent/:id" element={<ModifyAgent />} />
        <Route path="/settings" element={<Login />} />
      </Routes>
    </Router>
  );
}

export default App;
