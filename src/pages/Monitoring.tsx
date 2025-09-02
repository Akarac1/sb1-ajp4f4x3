import React, { useState } from 'react';
import Layout from '../components/Layout/Layout';
import MetricCard from '../components/Monitoring/MetricCard';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Calendar, RefreshCw, Download, AlertTriangle, Filter, ChevronDown } from 'lucide-react';

const projects = [
  { id: 'all', name: 'All Projects' },
  { id: 'customer-support', name: 'Customer Support Platform' },
  { id: 'sales-automation', name: 'Sales Automation Suite' },
  { id: 'documentation', name: 'Documentation System' },
  { id: 'internal-tools', name: 'Internal Tools' }
];

const agentsByProject = {
  'all': [
    { id: 'all', name: 'All Agents' },
    { id: 'cs-ai', name: 'Customer Support AI' },
    { id: 'sales-assistant', name: 'Sales Assistant' },
    { id: 'doc-helper', name: 'Documentation Helper' },
    { id: 'lead-scorer', name: 'Lead Scorer' },
    { id: 'ticket-router', name: 'Ticket Router' }
  ],
  'customer-support': [
    { id: 'all', name: 'All Agents' },
    { id: 'cs-ai', name: 'Customer Support AI' },
    { id: 'ticket-router', name: 'Ticket Router' }
  ],
  'sales-automation': [
    { id: 'all', name: 'All Agents' },
    { id: 'sales-assistant', name: 'Sales Assistant' },
    { id: 'lead-scorer', name: 'Lead Scorer' }
  ],
  'documentation': [
    { id: 'all', name: 'All Agents' },
    { id: 'doc-helper', name: 'Documentation Helper' }
  ],
  'internal-tools': [
    { id: 'all', name: 'All Agents' }
  ]
};

const latencyData = [
  { time: '00:00', latency: 120 },
  { time: '04:00', latency: 98 },
  { time: '08:00', latency: 156 },
  { time: '12:00', latency: 203 },
  { time: '16:00', latency: 178 },
  { time: '20:00', latency: 134 },
];

const tokenData = [
  { time: '00:00', tokens: 1200 },
  { time: '04:00', tokens: 800 },
  { time: '08:00', tokens: 2100 },
  { time: '12:00', tokens: 3400 },
  { time: '16:00', tokens: 2800 },
  { time: '20:00', tokens: 1900 },
];

const violations = [
  { id: 1, agent: 'Customer Support AI', rule: 'Content Filter', severity: 'High', count: 3, time: '10:30 AM' },
  { id: 2, agent: 'Sales Assistant', rule: 'Rate Limit', severity: 'Medium', count: 7, time: '09:15 AM' },
  { id: 3, agent: 'Documentation Helper', rule: 'Token Limit', severity: 'Low', count: 2, time: '08:45 AM' },
];

export default function Monitoring() {
  const [dateRange, setDateRange] = useState('24h');
  const [selectedProject, setSelectedProject] = useState('all');
  const [selectedAgent, setSelectedAgent] = useState('all');
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [showAgentDropdown, setShowAgentDropdown] = useState(false);

  const handleProjectChange = (projectId: string) => {
    setSelectedProject(projectId);
    setSelectedAgent('all'); // Reset agent selection when project changes
    setShowProjectDropdown(false);
  };

  const handleAgentChange = (agentId: string) => {
    setSelectedAgent(agentId);
    setShowAgentDropdown(false);
  };

  const currentProject = projects.find(p => p.id === selectedProject);
  const currentAgent = agentsByProject[selectedProject]?.find(a => a.id === selectedAgent);
  const availableAgents = agentsByProject[selectedProject] || [];

  const breadcrumbs = [
    { name: 'Dashboard' },
    { name: 'Monitoring' }
  ];

  return (
    <Layout breadcrumbs={breadcrumbs}>
      {/* Top Controls */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Monitoring Dashboard</h1>
          
          <div className="flex items-center space-x-4">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
            
            <button className="flex items-center px-3 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </button>
            
            <button className="flex items-center px-3 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </button>
          </div>
        </div>
        
        {/* Project and Agent Filters */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <Filter className="h-5 w-5 text-gray-400 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Monitor by Agent</h3>
            </div>
            <div className="text-sm text-gray-500">
              Monitoring: {currentProject?.name} → {currentAgent?.name}
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Project Selector */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Project</label>
              <button
                onClick={() => setShowProjectDropdown(!showProjectDropdown)}
                className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <div className="flex items-center">
                  <div className="h-3 w-3 bg-blue-500 rounded-full mr-3"></div>
                  <span className="text-gray-900">{currentProject?.name}</span>
                </div>
                <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${showProjectDropdown ? 'rotate-180' : ''}`} />
              </button>
              
              {showProjectDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {projects.map((project) => (
                    <button
                      key={project.id}
                      onClick={() => handleProjectChange(project.id)}
                      className={`w-full flex items-center px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
                        selectedProject === project.id ? 'bg-blue-50 text-blue-700' : 'text-gray-900'
                      }`}
                    >
                      <div className={`h-3 w-3 rounded-full mr-3 ${
                        selectedProject === project.id ? 'bg-blue-500' : 'bg-gray-300'
                      }`}></div>
                      {project.name}
                      {selectedProject === project.id && (
                        <div className="ml-auto">
                          <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Agent Selector */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Agent</label>
              <button
                onClick={() => setShowAgentDropdown(!showAgentDropdown)}
                className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <div className="flex items-center">
                  <div className={`h-3 w-3 rounded-full mr-3 ${
                    selectedAgent === 'all' ? 'bg-gray-400' : 'bg-green-500'
                  }`}></div>
                  <span className="text-gray-900">{currentAgent?.name}</span>
                </div>
                <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${showAgentDropdown ? 'rotate-180' : ''}`} />
              </button>
              
              {showAgentDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {availableAgents.map((agent) => (
                    <button
                      key={agent.id}
                      onClick={() => handleAgentChange(agent.id)}
                      className={`w-full flex items-center px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
                        selectedAgent === agent.id ? 'bg-green-50 text-green-700' : 'text-gray-900'
                      }`}
                    >
                      <div className={`h-3 w-3 rounded-full mr-3 ${
                        selectedAgent === agent.id 
                          ? (agent.id === 'all' ? 'bg-gray-400' : 'bg-green-500')
                          : 'bg-gray-300'
                      }`}></div>
                      {agent.name}
                      {selectedAgent === agent.id && (
                        <div className="ml-auto">
                          <div className={`h-2 w-2 rounded-full ${
                            agent.id === 'all' ? 'bg-gray-400' : 'bg-green-500'
                          }`}></div>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* Active Filters Display */}
          {(selectedProject !== 'all' || selectedAgent !== 'all') && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">Active filters:</span>
                {selectedProject !== 'all' && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Project: {currentProject?.name}
                    <button
                      onClick={() => handleProjectChange('all')}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedAgent !== 'all' && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Agent: {currentAgent?.name}
                    <button
                      onClick={() => handleAgentChange('all')}
                      className="ml-2 text-green-600 hover:text-green-800"
                    >
                      ×
                    </button>
                  </span>
                )}
                <button
                  onClick={() => {
                    setSelectedProject('all');
                    setSelectedAgent('all');
                  }}
                  className="text-sm text-gray-500 hover:text-gray-700 underline"
                >
                  Clear all
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard
          title="LLM Cost"
          value="$248.73"
          change="12% from yesterday"
          changeType="increase"
          color="red"
        />
        <MetricCard
          title="Average Latency"
          value="156"
          unit="ms"
          change="8% improvement"
          changeType="decrease"
          color="green"
        />
        <MetricCard
          title="Token Usage"
          value="1.2M"
          change="15% from yesterday"
          changeType="increase"
          color="blue"
        />
        <MetricCard
          title="Accuracy"
          value="94.2%"
          change="0.3% improvement"
          changeType="increase"
          color="green"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Latency Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={latencyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="time" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip />
              <Line type="monotone" dataKey="latency" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Token Usage Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={tokenData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="time" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip />
              <Bar dataKey="tokens" fill="#3B82F6" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Guardrail Violations */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Guardrail Violations</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {violations.map((violation) => (
                <div key={violation.id} className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <AlertTriangle className="h-5 w-5 text-red-500" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">{violation.agent}</p>
                      <p className="text-sm text-gray-600">{violation.rule} violation</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      violation.severity === 'High' ? 'bg-red-100 text-red-800' :
                      violation.severity === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {violation.severity}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">{violation.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tool/API Failure Rate */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Tool & API Performance</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">Knowledge Base Search</span>
                <div className="flex items-center">
                  <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '98%' }}></div>
                  </div>
                  <span className="text-sm text-green-600">98%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">External API Calls</span>
                <div className="flex items-center">
                  <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '87%' }}></div>
                  </div>
                  <span className="text-sm text-yellow-600">87%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">Database Queries</span>
                <div className="flex items-center">
                  <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '95%' }}></div>
                  </div>
                  <span className="text-sm text-green-600">95%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alert Settings */}
      <div className="mt-8 bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Alert Configuration</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <label className="flex items-center">
              <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
              <span className="ml-2 text-sm text-gray-700">Cost threshold alerts</span>
            </label>
            <label className="flex items-center">
              <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
              <span className="ml-2 text-sm text-gray-700">High latency alerts</span>
            </label>
            <label className="flex items-center">
              <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
              <span className="ml-2 text-sm text-gray-700">Accuracy drop alerts</span>
            </label>
            <label className="flex items-center">
              <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
              <span className="ml-2 text-sm text-gray-700">Guardrail violations</span>
            </label>
          </div>
        </div>
      </div>
    </Layout>
  );
}