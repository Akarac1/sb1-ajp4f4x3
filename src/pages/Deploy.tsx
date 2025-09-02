import React, { useState } from 'react';
import Layout from '../components/Layout/Layout';
import { GitBranch, Play, RotateCcw, Copy, ExternalLink, CheckCircle, Clock, AlertCircle } from 'lucide-react';

const deployments = [
  { id: 1, version: '1.2.3', environment: 'Production', status: 'Active', deployed: '2 hours ago', agent: 'Customer Support AI' },
  { id: 2, version: '1.2.2', environment: 'Staging', status: 'Active', deployed: '1 day ago', agent: 'Sales Assistant' },
  { id: 3, version: '1.1.9', environment: 'Development', status: 'Failed', deployed: '3 days ago', agent: 'Documentation Helper' },
];

const pipelineSteps = [
  { name: 'Build', status: 'completed', duration: '45s' },
  { name: 'Test', status: 'completed', duration: '1m 20s' },
  { name: 'Security Scan', status: 'completed', duration: '30s' },
  { name: 'Deploy', status: 'running', duration: '15s' },
  { name: 'Health Check', status: 'pending', duration: '-' }
];

export default function Deploy() {
  const [selectedEnvironment, setSelectedEnvironment] = useState('Production');

  const breadcrumbs = [
    { name: 'Dashboard' },
    { name: 'Deploy' }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'running':
        return <Clock className="h-5 w-5 text-blue-500" />;
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-300" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Layout breadcrumbs={breadcrumbs}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Deployment Management</h1>
        <p className="text-gray-600">Manage agent deployments across different environments</p>
      </div>

      {/* Environment Tabs */}
      <div className="mb-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {['Development', 'Staging', 'Production'].map((env) => (
              <button
                key={env}
                onClick={() => setSelectedEnvironment(env)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedEnvironment === env
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {env}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pipeline Visualization */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">CI/CD Pipeline</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {pipelineSteps.map((step, index) => (
                  <div key={step.name} className="flex items-center">
                    <div className="flex-shrink-0">
                      {getStatusIcon(step.status)}
                    </div>
                    <div className="ml-4 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900">{step.name}</p>
                        <p className="text-sm text-gray-500">{step.duration}</p>
                      </div>
                      <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            step.status === 'completed' ? 'bg-green-500' :
                            step.status === 'running' ? 'bg-blue-500' :
                            step.status === 'failed' ? 'bg-red-500' :
                            'bg-gray-200'
                          }`}
                          style={{ 
                            width: step.status === 'completed' ? '100%' : 
                                   step.status === 'running' ? '60%' : '0%' 
                          }}
                        />
                      </div>
                    </div>
                    {index < pipelineSteps.length - 1 && (
                      <div className="absolute left-2 mt-6 w-0.5 h-8 bg-gray-200" />
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 flex space-x-4">
                <button className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                  <Play className="h-4 w-4 mr-2" />
                  Deploy Now
                </button>
                <button className="flex items-center px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Rollback
                </button>
              </div>
            </div>
          </div>

          {/* Deployment History */}
          <div className="mt-8 bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Deployment History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Version
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Agent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Environment
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Deployed
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {deployments.map((deployment) => (
                    <tr key={deployment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <GitBranch className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm font-mono text-gray-900">{deployment.version}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {deployment.agent}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {deployment.environment}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(deployment.status)}`}>
                          {deployment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {deployment.deployed}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* API & Webhook Generator */}
        <div className="space-y-8">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">API Configuration</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Endpoint URL</label>
                <div className="flex">
                  <input
                    type="text"
                    value="https://api.agenthub.com/v1/agents/cs-ai"
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg bg-gray-50 text-sm font-mono"
                  />
                  <button className="px-3 py-2 bg-blue-500 text-white rounded-r-lg hover:bg-blue-600">
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">API Key</label>
                <div className="flex">
                  <input
                    type="password"
                    value="sk_live_••••••••••••••••••••"
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg bg-gray-50 text-sm font-mono"
                  />
                  <button className="px-3 py-2 bg-blue-500 text-white rounded-r-lg hover:bg-blue-600">
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Webhook URL</label>
                <div className="flex">
                  <input
                    type="text"
                    value="https://webhook.site/unique-url"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg text-sm"
                    placeholder="Enter your webhook URL"
                  />
                  <button className="px-3 py-2 bg-gray-500 text-white rounded-r-lg hover:bg-gray-600">
                    Save
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <button className="flex items-center text-blue-600 hover:text-blue-700 text-sm">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View API Documentation
                </button>
              </div>
            </div>
          </div>

          {/* Deployment Logs */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Recent Logs</h3>
            </div>
            <div className="p-6">
              <div className="bg-black rounded-lg p-4 font-mono text-sm text-green-400 max-h-64 overflow-y-auto">
                <div>2024-01-15 14:32:15 [INFO] Starting deployment...</div>
                <div>2024-01-15 14:32:18 [INFO] Building agent container...</div>
                <div>2024-01-15 14:32:45 [INFO] Running tests...</div>
                <div>2024-01-15 14:33:12 [INFO] Tests passed successfully</div>
                <div>2024-01-15 14:33:15 [INFO] Deploying to production...</div>
                <div>2024-01-15 14:33:30 [INFO] Health check passed</div>
                <div>2024-01-15 14:33:32 [SUCCESS] Deployment completed</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}