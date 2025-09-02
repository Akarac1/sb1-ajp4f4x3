import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { 
  Server, 
  Plus, 
  Search, 
  Filter, 
  Play, 
  Square, 
  Globe, 
  FileText, 
  Edit, 
  Copy, 
  Trash2, 
  MoreHorizontal,
  Eye,
  History,
  Activity,
  Code,
  Terminal,
  Clock,
  User,
  ChevronDown
} from 'lucide-react';

interface McpServer {
  id: string;
  name: string;
  description: string;
  runtime: 'typescript' | 'python';
  transport: 'stdio' | 'http';
  version: number;
  status: 'idle' | 'running' | 'stopped' | 'deployed' | 'error';
  author: string;
  createdAt: string;
  updatedAt: string;
  toolsCount: number;
  resourcesCount: number;
  deployUrl?: string;
}

const mockServers: McpServer[] = [
  {
    id: '1',
    name: 'weather-api-server',
    description: 'MCP server for weather data retrieval',
    runtime: 'python',
    transport: 'stdio',
    version: 3,
    status: 'running',
    author: 'Sarah Chen',
    createdAt: '2024-01-13T16:45:00Z',
    updatedAt: '2024-01-15T14:30:00Z',
    toolsCount: 2,
    resourcesCount: 1
  },
  {
    id: '2',
    name: 'file-reader-server',
    description: 'TypeScript server for file operations',
    runtime: 'typescript',
    transport: 'stdio',
    version: 1,
    status: 'deployed',
    author: 'Mike Johnson',
    createdAt: '2024-01-12T10:20:00Z',
    updatedAt: '2024-01-14T09:15:00Z',
    toolsCount: 3,
    resourcesCount: 2,
    deployUrl: 'https://file-reader.example.com'
  },
  {
    id: '3',
    name: 'http-fetcher-server',
    description: 'TypeScript server for HTTP requests',
    runtime: 'typescript',
    transport: 'http',
    version: 2,
    status: 'stopped',
    author: 'Lisa Wong',
    createdAt: '2024-01-10T14:30:00Z',
    updatedAt: '2024-01-13T11:45:00Z',
    toolsCount: 1,
    resourcesCount: 1
  },
  {
    id: '4',
    name: 'csv-analyzer-server',
    description: 'Python server for CSV data analysis',
    runtime: 'python',
    transport: 'stdio',
    version: 1,
    status: 'error',
    author: 'David Kim',
    createdAt: '2024-01-08T09:00:00Z',
    updatedAt: '2024-01-12T16:20:00Z',
    toolsCount: 4,
    resourcesCount: 3
  },
  {
    id: '5',
    name: 'database-connector',
    description: 'Database operations MCP server',
    runtime: 'typescript',
    transport: 'http',
    version: 5,
    status: 'idle',
    author: 'Sarah Chen',
    createdAt: '2024-01-05T11:15:00Z',
    updatedAt: '2024-01-11T13:30:00Z',
    toolsCount: 6,
    resourcesCount: 4
  }
];

export default function McpServerRegistry() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [runtimeFilter, setRuntimeFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const breadcrumbs = [
    { name: 'Dashboard' },
    { name: 'MCP Servers' }
  ];

  const filteredServers = mockServers.filter(server => {
    const matchesSearch = server.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         server.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         server.author.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || server.status === statusFilter;
    const matchesRuntime = runtimeFilter === 'all' || server.runtime === runtimeFilter;
    
    return matchesSearch && matchesStatus && matchesRuntime;
  });

  const handleStatusToggle = (serverId: string, currentStatus: string) => {
    // Mock status toggle logic
    console.log(`Toggling status for server ${serverId} from ${currentStatus}`);
  };

  const handleDeploy = (serverId: string) => {
    console.log(`Deploying server ${serverId}`);
  };

  const handleViewLogs = (serverId: string) => {
    navigate(`/mcp-servers/${serverId}?tab=logs`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-green-100 text-green-800';
      case 'deployed':
        return 'bg-blue-100 text-blue-800';
      case 'stopped':
        return 'bg-gray-100 text-gray-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <Play className="h-3 w-3" />;
      case 'deployed':
        return <Globe className="h-3 w-3" />;
      case 'stopped':
        return <Square className="h-3 w-3" />;
      case 'error':
        return <Activity className="h-3 w-3" />;
      default:
        return <Clock className="h-3 w-3" />;
    }
  };

  const getRuntimeIcon = (runtime: string) => {
    return runtime === 'typescript' ? (
      <Code className="h-4 w-4 text-blue-500" />
    ) : (
      <Terminal className="h-4 w-4 text-green-500" />
    );
  };

  return (
    <Layout breadcrumbs={breadcrumbs}>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">MCP Servers</h1>
          <p className="text-gray-600">Manage your Model Context Protocol servers</p>
        </div>
        <button
          onClick={() => navigate('/create-mcp-server')}
          className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Server
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Servers</p>
              <p className="text-3xl font-bold text-gray-900">{mockServers.length}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <Server className="h-6 w-6 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Running</p>
              <p className="text-3xl font-bold text-green-600">
                {mockServers.filter(s => s.status === 'running').length}
              </p>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <Play className="h-6 w-6 text-green-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Deployed</p>
              <p className="text-3xl font-bold text-blue-600">
                {mockServers.filter(s => s.status === 'deployed').length}
              </p>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <Globe className="h-6 w-6 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Tools</p>
              <p className="text-3xl font-bold text-purple-600">
                {mockServers.reduce((sum, s) => sum + s.toolsCount, 0)}
              </p>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <Activity className="h-6 w-6 text-purple-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search servers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center px-3 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 ml-4"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
            <ChevronDown className={`h-4 w-4 ml-2 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {showFilters && (
          <div className="flex items-center space-x-4 pt-4 border-t border-gray-200">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="running">Running</option>
                <option value="deployed">Deployed</option>
                <option value="stopped">Stopped</option>
                <option value="idle">Idle</option>
                <option value="error">Error</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Runtime</label>
              <select
                value={runtimeFilter}
                onChange={(e) => setRuntimeFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Runtimes</option>
                <option value="typescript">TypeScript</option>
                <option value="python">Python</option>
              </select>
            </div>

            {(statusFilter !== 'all' || runtimeFilter !== 'all') && (
              <button
                onClick={() => {
                  setStatusFilter('all');
                  setRuntimeFilter('all');
                }}
                className="text-sm text-blue-600 hover:text-blue-700 underline mt-6"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Servers Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Your Servers</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Server
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Runtime
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Version
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Resources
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Updated
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredServers.map((server) => (
                <tr key={server.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Server className="h-5 w-5 text-blue-600" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{server.name}</div>
                        <div className="text-sm text-gray-500">{server.description}</div>
                        <div className="text-xs text-gray-400">by {server.author}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getRuntimeIcon(server.runtime)}
                      <span className="ml-2 text-sm text-gray-900 capitalize">{server.runtime}</span>
                    </div>
                    <div className="text-xs text-gray-500">{server.transport}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-mono text-gray-900">v{server.version}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(server.status)}`}>
                      {getStatusIcon(server.status)}
                      <span className="ml-1 capitalize">{server.status}</span>
                    </span>
                    {server.deployUrl && (
                      <div className="text-xs text-blue-600 mt-1">
                        <a href={server.deployUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                          View deployment
                        </a>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>{server.toolsCount} tools</div>
                    <div>{server.resourcesCount} resources</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(server.updatedAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      {/* Quick Actions */}
                      <button
                        onClick={() => handleStatusToggle(server.id, server.status)}
                        className={`p-2 rounded-lg transition-colors ${
                          server.status === 'running' 
                            ? 'text-red-600 hover:text-red-700 hover:bg-red-50'
                            : 'text-green-600 hover:text-green-700 hover:bg-green-50'
                        }`}
                        title={server.status === 'running' ? 'Stop' : 'Run'}
                      >
                        {server.status === 'running' ? (
                          <Square className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </button>

                      <button
                        onClick={() => handleDeploy(server.id)}
                        className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Deploy"
                      >
                        <Globe className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => handleViewLogs(server.id)}
                        className="p-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-colors"
                        title="View Logs"
                      >
                        <FileText className="h-4 w-4" />
                      </button>

                      {/* More Actions Dropdown */}
                      <div className="relative">
                        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        {/* Dropdown menu would go here */}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredServers.length === 0 && (
          <div className="text-center py-12">
            <Server className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No servers found</h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || statusFilter !== 'all' || runtimeFilter !== 'all'
                ? 'Try adjusting your search or filter criteria'
                : 'Get started by creating your first MCP server'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && runtimeFilter === 'all' && (
              <button
                onClick={() => navigate('/create-mcp-server')}
                className="inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Server
              </button>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}