import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { 
  Server, 
  Settings, 
  Wrench, 
  Database, 
  History, 
  Activity, 
  FileText,
  Play,
  Square,
  Globe,
  Copy,
  Edit,
  Trash2,
  Download,
  GitBranch,
  Eye,
  RotateCcw,
  ChevronRight,
  ChevronDown,
  Check,
  X,
  ExternalLink,
  Clock,
  User,
  Code,
  Terminal
} from 'lucide-react';

interface McpServerSnapshot {
  id: string;
  version: number;
  createdAt: string;
  author: string;
  basics: {
    name: string;
    runtime: 'typescript' | 'python';
    transport: 'stdio' | 'http';
    description?: string;
  };
  config: {
    env: Record<string, string>;
    permissions: {
      filesystem: boolean;
      network: boolean;
      subprocess?: boolean;
    };
  };
  tools: Array<{
    id: string;
    name: string;
    description: string;
    parameters: string;
    sampleResponse: string;
  }>;
  resources: Array<{
    id: string;
    name: string;
    type: 'static' | 'dynamic' | 'file';
    mimeType: string;
    uri: string;
    content?: string;
  }>;
  manifestJson: string;
  diffSummary?: {
    toolsChanged: number;
    resourcesChanged: number;
    envChanged: number;
  };
}

const mockVersions: McpServerSnapshot[] = [
  {
    id: '1',
    version: 3,
    createdAt: '2024-01-15T14:30:00Z',
    author: 'Sarah Chen',
    basics: {
      name: 'weather-api-server',
      runtime: 'python',
      transport: 'stdio',
      description: 'MCP server for weather data retrieval'
    },
    config: {
      env: { WEATHER_API_KEY: '{{vault:WEATHER_API_KEY}}', WEATHER_BASE_URL: 'https://api.openweathermap.org/data/2.5' },
      permissions: { filesystem: false, network: true, subprocess: false }
    },
    tools: [
      {
        id: '1',
        name: 'get_weather',
        description: 'Get current weather for a location',
        parameters: '{"type": "object", "properties": {"location": {"type": "string"}}}',
        sampleResponse: 'Weather in London: 15°C, partly cloudy'
      }
    ],
    resources: [
      {
        id: '1',
        name: 'weather_data',
        type: 'dynamic',
        mimeType: 'application/json',
        uri: '/weather/{location}'
      }
    ],
    manifestJson: '{}',
    diffSummary: { toolsChanged: 1, resourcesChanged: 0, envChanged: 1 }
  },
  {
    id: '2',
    version: 2,
    createdAt: '2024-01-14T10:15:00Z',
    author: 'Mike Johnson',
    basics: {
      name: 'weather-api-server',
      runtime: 'python',
      transport: 'stdio',
      description: 'MCP server for weather data'
    },
    config: {
      env: { WEATHER_API_KEY: 'sk-test-123' },
      permissions: { filesystem: false, network: true, subprocess: false }
    },
    tools: [],
    resources: [
      {
        id: '1',
        name: 'weather_data',
        type: 'dynamic',
        mimeType: 'application/json',
        uri: '/weather/{location}'
      }
    ],
    manifestJson: '{}',
    diffSummary: { toolsChanged: 0, resourcesChanged: 1, envChanged: 0 }
  },
  {
    id: '3',
    version: 1,
    createdAt: '2024-01-13T16:45:00Z',
    author: 'Sarah Chen',
    basics: {
      name: 'weather-api-server',
      runtime: 'python',
      transport: 'stdio',
      description: 'Initial version'
    },
    config: {
      env: {},
      permissions: { filesystem: false, network: false, subprocess: false }
    },
    tools: [],
    resources: [],
    manifestJson: '{}',
    diffSummary: { toolsChanged: 0, resourcesChanged: 0, envChanged: 0 }
  }
];

const mockActivityLog = [
  { id: '1', type: 'deploy', message: 'Server deployed to production', timestamp: '2024-01-15T14:35:00Z', user: 'Sarah Chen' },
  { id: '2', type: 'test', message: 'Tool get_weather tested successfully', timestamp: '2024-01-15T14:32:00Z', user: 'Sarah Chen' },
  { id: '3', type: 'update', message: 'Version 3 created with tool updates', timestamp: '2024-01-15T14:30:00Z', user: 'Sarah Chen' },
  { id: '4', type: 'test', message: 'Connection test failed', timestamp: '2024-01-14T11:20:00Z', user: 'Mike Johnson' },
  { id: '5', type: 'create', message: 'Version 2 created', timestamp: '2024-01-14T10:15:00Z', user: 'Mike Johnson' }
];

export default function McpServerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedVersions, setSelectedVersions] = useState<string[]>([]);
  const [showDiffModal, setShowDiffModal] = useState(false);
  const [expandedTool, setExpandedTool] = useState<string | null>(null);
  const [runStatus, setRunStatus] = useState<'idle' | 'running' | 'stopped'>('idle');

  const breadcrumbs = [
    { name: 'Dashboard' },
    { name: 'MCP Servers' },
    { name: 'weather-api-server' }
  ];

  const currentVersion = mockVersions[0]; // Latest version

  const handleVersionSelect = (versionId: string) => {
    if (selectedVersions.includes(versionId)) {
      setSelectedVersions(selectedVersions.filter(id => id !== versionId));
    } else if (selectedVersions.length < 2) {
      setSelectedVersions([...selectedVersions, versionId]);
    }
  };

  const handleRestore = (version: number) => {
    if (confirm(`Are you sure you want to restore to version ${version}? This will create a new draft.`)) {
      navigate(`/create-mcp-server?restore=${version}`);
    }
  };

  const handleRunToggle = () => {
    if (runStatus === 'running') {
      setRunStatus('stopped');
    } else {
      setRunStatus('running');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'deploy': return <Globe className="h-4 w-4 text-blue-500" />;
      case 'test': return <Play className="h-4 w-4 text-green-500" />;
      case 'update': return <Edit className="h-4 w-4 text-purple-500" />;
      case 'create': return <Server className="h-4 w-4 text-gray-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* Server Status */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Server Status</h3>
                <div className="flex items-center space-x-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    runStatus === 'running' ? 'bg-green-100 text-green-800' :
                    runStatus === 'stopped' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {runStatus === 'running' ? 'Running' : runStatus === 'stopped' ? 'Stopped' : 'Idle'}
                  </span>
                  <button
                    onClick={handleRunToggle}
                    className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                      runStatus === 'running' 
                        ? 'bg-red-500 text-white hover:bg-red-600'
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                  >
                    {runStatus === 'running' ? (
                      <>
                        <Square className="h-4 w-4 mr-2" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Run
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Basic Information</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>Name: {currentVersion.basics.name}</p>
                    <p>Runtime: {currentVersion.basics.runtime}</p>
                    <p>Transport: {currentVersion.basics.transport}</p>
                    <p>Version: {currentVersion.version}</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Configuration</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>Environment Variables: {Object.keys(currentVersion.config.env).length}</p>
                    <p>Filesystem Access: {currentVersion.config.permissions.filesystem ? 'Enabled' : 'Disabled'}</p>
                    <p>Network Access: {currentVersion.config.permissions.network ? 'Enabled' : 'Disabled'}</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Resources</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>Tools: {currentVersion.tools.length}</p>
                    <p>Resources: {currentVersion.resources.length}</p>
                    <p>Last Updated: {formatDate(currentVersion.createdAt)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="flex flex-wrap gap-3">
                <button className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Server
                </button>
                <button className="flex items-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
                  <Play className="h-4 w-4 mr-2" />
                  Test Tools
                </button>
                <button className="flex items-center px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors">
                  <Globe className="h-4 w-4 mr-2" />
                  Deploy
                </button>
                <button className="flex items-center px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </button>
                <button className="flex items-center px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Copy className="h-4 w-4 mr-2" />
                  Clone
                </button>
              </div>
            </div>
          </div>
        );

      case 'tools':
        return (
          <div className="space-y-4">
            {currentVersion.tools.map((tool) => (
              <div key={tool.id} className="bg-white rounded-lg border border-gray-200">
                <div
                  className="p-4 cursor-pointer hover:bg-gray-50 flex items-center justify-between"
                  onClick={() => setExpandedTool(expandedTool === tool.id ? null : tool.id)}
                >
                  <div className="flex items-center">
                    <Wrench className="h-5 w-5 text-blue-500 mr-3" />
                    <div>
                      <h3 className="font-medium text-gray-900">{tool.name}</h3>
                      <p className="text-sm text-gray-500">{tool.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg">
                      <Play className="h-4 w-4" />
                    </button>
                    {expandedTool === tool.id ? (
                      <ChevronDown className="h-4 w-4 text-gray-400" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    )}
                  </div>
                </div>

                {expandedTool === tool.id && (
                  <div className="p-4 border-t border-gray-200 space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Parameters Schema</h4>
                      <div className="bg-gray-900 rounded-lg p-3">
                        <pre className="text-green-400 text-sm font-mono">
                          {JSON.stringify(JSON.parse(tool.parameters), null, 2)}
                        </pre>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Sample Response</h4>
                      <div className="bg-gray-100 rounded-lg p-3">
                        <p className="text-sm text-gray-800">{tool.sampleResponse}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {currentVersion.tools.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <Wrench className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No tools configured</p>
              </div>
            )}
          </div>
        );

      case 'resources':
        return (
          <div className="space-y-4">
            {currentVersion.resources.map((resource) => (
              <div key={resource.id} className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <Database className="h-5 w-5 text-green-500 mr-3" />
                    <div>
                      <h3 className="font-medium text-gray-900">{resource.name}</h3>
                      <p className="text-sm text-gray-500">{resource.uri}</p>
                    </div>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    resource.type === 'static' ? 'bg-blue-100 text-blue-800' :
                    resource.type === 'dynamic' ? 'bg-green-100 text-green-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {resource.type}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>
                    <span className="font-medium">MIME Type:</span> {resource.mimeType}
                  </div>
                  <div>
                    <span className="font-medium">URI:</span> {resource.uri}
                  </div>
                </div>
              </div>
            ))}

            {currentVersion.resources.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <Database className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No resources configured</p>
              </div>
            )}
          </div>
        );

      case 'versions':
        return (
          <div className="space-y-6">
            {/* Version Actions */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Version History</h3>
                <div className="flex items-center space-x-3">
                  {selectedVersions.length === 2 && (
                    <button
                      onClick={() => setShowDiffModal(true)}
                      className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <GitBranch className="h-4 w-4 mr-2" />
                      Compare
                    </button>
                  )}
                  <span className="text-sm text-gray-500">
                    {selectedVersions.length === 0 ? 'Select versions to compare' :
                     selectedVersions.length === 1 ? 'Select one more version' :
                     'Ready to compare'}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Version
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Author
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Changes
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {mockVersions.map((version) => (
                      <tr key={version.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              checked={selectedVersions.includes(version.id)}
                              onChange={() => handleVersionSelect(version.id)}
                              className="mr-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <div className="flex items-center">
                              <span className="text-sm font-medium text-gray-900">v{version.version}</span>
                              {version.version === currentVersion.version && (
                                <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Current
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                              <User className="h-4 w-4 text-gray-600" />
                            </div>
                            <span className="text-sm text-gray-900">{version.author}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(version.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            {version.diffSummary && (
                              <>
                                <span>{version.diffSummary.toolsChanged} tools</span>
                                <span>{version.diffSummary.resourcesChanged} resources</span>
                                <span>{version.diffSummary.envChanged} env vars</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <button className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50">
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleRestore(version.version)}
                              className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                            >
                              <RotateCcw className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'activity':
        return (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Log</h3>
            <div className="flow-root">
              <ul className="-mb-8">
                {mockActivityLog.map((activity, activityIdx) => (
                  <li key={activity.id}>
                    <div className="relative pb-8">
                      {activityIdx !== mockActivityLog.length - 1 ? (
                        <span
                          className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                          aria-hidden="true"
                        />
                      ) : null}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center ring-8 ring-white">
                            {getActivityIcon(activity.type)}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div>
                            <div className="text-sm text-gray-900">
                              {activity.message}
                            </div>
                            <p className="mt-1 text-sm text-gray-500">
                              {activity.user} • {formatDate(activity.timestamp)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );

      case 'logs':
        return (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Server Logs</h3>
              <div className="flex items-center space-x-2">
                <button className="flex items-center px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </button>
                <button className="flex items-center px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy
                </button>
              </div>
            </div>
            <div className="bg-black rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm">
              <div className="text-green-400">2024-01-15 14:30:15 [INFO] Starting MCP server...</div>
              <div className="text-green-400">2024-01-15 14:30:16 [INFO] Loading configuration...</div>
              <div className="text-green-400">2024-01-15 14:30:17 [INFO] Registering tools: get_weather</div>
              <div className="text-green-400">2024-01-15 14:30:18 [INFO] Registering resources: weather_data</div>
              <div className="text-green-400">2024-01-15 14:30:19 [INFO] Server started successfully</div>
              <div className="text-green-400">2024-01-15 14:30:20 [INFO] Listening for connections...</div>
              <div className="text-blue-400">2024-01-15 14:32:15 [DEBUG] Tool call: get_weather</div>
              <div className="text-blue-400">2024-01-15 14:32:16 [DEBUG] Args: {`{"location":"London"}`}</div>
              <div className="text-green-400">2024-01-15 14:32:17 [INFO] Tool executed successfully</div>
              <div className="text-green-400 animate-pulse">█</div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Layout breadcrumbs={breadcrumbs}>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{currentVersion.basics.name}</h1>
          <p className="text-gray-600">{currentVersion.basics.description}</p>
        </div>
        <div className="flex items-center space-x-3">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            runStatus === 'running' ? 'bg-green-100 text-green-800' :
            runStatus === 'stopped' ? 'bg-red-100 text-red-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            v{currentVersion.version} • {runStatus}
          </span>
          <button className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', name: 'Overview', icon: Server },
              { id: 'tools', name: 'Tools', icon: Wrench },
              { id: 'resources', name: 'Resources', icon: Database },
              { id: 'versions', name: 'Versions', icon: History },
              { id: 'activity', name: 'Activity', icon: Activity },
              { id: 'logs', name: 'Logs', icon: FileText }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4 mr-2" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {renderTabContent()}

      {/* Diff Modal */}
      {showDiffModal && selectedVersions.length === 2 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-6xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Compare Versions: v{mockVersions.find(v => v.id === selectedVersions[0])?.version} vs v{mockVersions.find(v => v.id === selectedVersions[1])?.version}
              </h3>
              <button
                onClick={() => setShowDiffModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">
                  Version {mockVersions.find(v => v.id === selectedVersions[0])?.version}
                </h4>
                <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto">
                  <pre className="text-green-400 text-sm font-mono">
                    {JSON.stringify(mockVersions.find(v => v.id === selectedVersions[0]), null, 2)}
                  </pre>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">
                  Version {mockVersions.find(v => v.id === selectedVersions[1])?.version}
                </h4>
                <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto">
                  <pre className="text-green-400 text-sm font-mono">
                    {JSON.stringify(mockVersions.find(v => v.id === selectedVersions[1]), null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}