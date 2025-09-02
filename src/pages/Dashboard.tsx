import React, { useState } from 'react';
import Layout from '../components/Layout/Layout';
import StatsCard from '../components/Dashboard/StatsCard';
import AgentTable from '../components/Dashboard/AgentTable';
import { Bot, MessageSquare, Activity, Bell, ChevronDown } from 'lucide-react';

const projects = [
  { id: 'all', name: 'All Projects', agentCount: 12, color: 'bg-gray-400' },
  {
    id: 'customer-support',
    name: 'Customer Support Platform',
    agentCount: 4,
    color: 'bg-blue-500',
  },
  {
    id: 'sales-automation',
    name: 'Sales Automation Suite',
    agentCount: 3,
    color: 'bg-green-500',
  },
  {
    id: 'documentation',
    name: 'Documentation System',
    agentCount: 2,
    color: 'bg-purple-500',
  },
  {
    id: 'internal-tools',
    name: 'Internal Tools',
    agentCount: 3,
    color: 'bg-orange-500',
  },
];

const activities = [
  {
    id: 1,
    type: 'deployment',
    message: 'Customer Support AI deployed to production',
    time: '2 minutes ago',
    status: 'success',
  },
  {
    id: 2,
    type: 'alert',
    message: 'High latency detected on Sales Assistant',
    time: '15 minutes ago',
    status: 'warning',
  },
  {
    id: 3,
    type: 'conversation',
    message: 'Documentation Helper received 50+ conversations',
    time: '1 hour ago',
    status: 'info',
  },
  {
    id: 4,
    type: 'deployment',
    message: 'New agent version 1.2.4 available',
    time: '2 hours ago',
    status: 'info',
  },
];

// ตัวอย่างรายชื่อ Agent สำหรับ Dropdown (ปรับให้ดึงจาก API ได้ตามจริง)
const agentOptions = [
  { id: 'all', name: 'All Agents' },
  { id: 'cust-support-ai', name: 'Customer Support AI' },
  { id: 'sales-assistant', name: 'Sales Assistant' },
  { id: 'docs-helper', name: 'Documentation Helper' },
];

export default function Dashboard() {
  const [selectedProject, setSelectedProject] = useState('all');
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);

  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [showAgentDropdown, setShowAgentDropdown] = useState(false);

  const currentProject = projects.find((p) => p.id === selectedProject);

  return (
    <Layout title="Dashboard">
      {/* Project Overview */}
      <div className="mb-6">
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Project Overview
            </h2>
            <div className="text-sm text-gray-500">
              Viewing: {currentProject?.name}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            {/* Select Project */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Project
              </label>
              <button
                onClick={() => setShowProjectDropdown(!showProjectDropdown)}
                className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-red-500 focus:border-transparent transition-colors"
              >
                <div className="flex items-center">
                  <div
                    className={`h-3 w-3 rounded-full mr-3 ${currentProject?.color}`}
                  ></div>
                  <span className="text-gray-900">{currentProject?.name}</span>
                  <span className="ml-2 text-sm text-gray-500">
                    ({currentProject?.agentCount} agents)
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-gray-400 transition-transform ${
                    showProjectDropdown ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showProjectDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {projects.map((project) => (
                    <button
                      key={project.id}
                      onClick={() => {
                        setSelectedProject(project.id);
                        setShowProjectDropdown(false);
                      }}
                      className={`w-full flex items-center px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
                        selectedProject === project.id
                          ? 'bg-red-50 text-red-700'
                          : 'text-gray-900'
                      }`}
                    >
                      <div
                        className={`h-3 w-3 rounded-full mr-3 ${
                          selectedProject === project.id
                            ? project.color
                            : 'bg-gray-300'
                        }`}
                      ></div>
                      <div className="flex-1">
                        <div className="font-medium">{project.name}</div>
                        <div className="text-sm text-gray-500">
                          {project.agentCount} agents
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Select Agent (แทน Search Agents เดิม) */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Agent
              </label>
              <button
                onClick={() => setShowAgentDropdown(!showAgentDropdown)}
                className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-red-500 focus:border-transparent transition-colors"
              >
                <span className="text-gray-900">
                  {agentOptions.find((a) => a.id === selectedAgent)?.name}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-gray-400 transition-transform ${
                    showAgentDropdown ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showAgentDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {agentOptions.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => {
                        setSelectedAgent(a.id);
                        setShowAgentDropdown(false);
                      }}
                      className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
                        selectedAgent === a.id
                          ? 'bg-red-50 text-red-700'
                          : 'text-gray-900'
                      }`}
                    >
                      {a.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="flex items-end md:justify-end">
              <button className="p-3 text-gray-400 hover:text-gray-500 rounded-lg hover:bg-gray-50 transition-colors relative">
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
              </button>
            </div>
          </div>

          {/* Active filter chip */}
          {selectedProject !== 'all' && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center flex-wrap gap-2">
                <span className="text-sm text-gray-500">Active filter:</span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  Project: {currentProject?.name}
                  <button
                    onClick={() => setSelectedProject('all')}
                    className="ml-2 text-red-600 hover:text-red-800"
                  >
                    ×
                  </button>
                </span>
                {selectedAgent !== 'all' && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-rose-100 text-rose-800">
                    Agent:{' '}
                    {agentOptions.find((a) => a.id === selectedAgent)?.name}
                    <button
                      onClick={() => setSelectedAgent('all')}
                      className="ml-2 text-red-600 hover:text-red-800"
                    >
                      ×
                    </button>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats (ลบ Success Rate ออก) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatsCard
          title="Total Agents"
          value="12"
          change="20% from last month"
          changeType="increase"
          icon={Bot}
        />
        <StatsCard
          title="Active Deployments"
          value="8"
          change="2 new this week"
          changeType="increase"
          icon={Activity}
        />
        <StatsCard
          title="Conversations"
          value="2,847"
          change="12% from last week"
          changeType="increase"
          icon={MessageSquare}
        />
      </div>

      {/* Agents + Recent Activity (Recent Activity อยู่ใต้ You Agents) */}
      <div className="space-y-8">
        {/* You Agents */}
        <AgentTable />

        {/* Recent Activity */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Recent Activity
            </h3>
          </div>
          <div className="p-6">
            <div className="flow-root">
              <ul className="-mb-8">
                {activities.map((activity, activityIdx) => (
                  <li key={activity.id}>
                    <div className="relative pb-8">
                      {activityIdx !== activities.length - 1 ? (
                        <span
                          className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                          aria-hidden="true"
                        />
                      ) : null}
                      <div className="relative flex space-x-3">
                        <div>
                          <span
                            className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                              activity.status === 'success'
                                ? 'bg-green-500'
                                : activity.status === 'warning'
                                ? 'bg-yellow-500'
                                : 'bg-blue-500'
                            }`}
                          >
                            {activity.type === 'deployment' ? (
                              <Activity className="h-4 w-4 text-white" />
                            ) : activity.type === 'alert' ? (
                              <Bell className="h-4 w-4 text-white" />
                            ) : (
                              <MessageSquare className="h-4 w-4 text-white" />
                            )}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm text-gray-900">
                            {activity.message}
                          </div>
                          <p className="mt-1 text-sm text-gray-500">
                            {activity.time}
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
