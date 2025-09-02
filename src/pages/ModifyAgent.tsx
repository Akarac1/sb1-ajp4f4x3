import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import {
  Copy,
  Save,
  Upload,
  RotateCcw,
  GitCompare,
  Eye,
  EyeOff,
  Plus,
  X,
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock,
  Server,
  Globe,
  Database,
  ChevronDown,
  Edit,
  History,
  Code,
  Shield,
  Zap,
  FileText,
  Link,
  Unlink,
  Trash2,
  ArrowRightLeft,
  Repeat2,
} from 'lucide-react';

type ToolType = 'MCP' | 'OpenAPI' | 'RAG';
type ToolStatus = 'connected' | 'error' | 'disabled';

interface ToolRow {
  id: string;
  type: ToolType;
  name: string;
  status: ToolStatus;
  details?: string;
  description?: string;
}

interface AgentConfig {
  id: string;
  name: string;
  description: string;
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  promptVersion: string;
  tools: ToolRow[];
  guardrails: {
    contentFilter: boolean;
    toxicityFilter: boolean;
    piiDetection: boolean;
    rateLimiting: boolean;
    outputValidation: boolean;
  };
  advanced: {
    topP: number;
    frequencyPenalty: number;
    presencePenalty: number;
    stopSequences: string[];
  };
  lastModified: string;
  modifiedBy: string;
}

const mockUATConfig: AgentConfig = {
  id: 'agent-1',
  name: 'Customer Support AI',
  description: 'Handles customer inquiries and support tickets',
  model: 'GPT-4',
  temperature: 0.7,
  maxTokens: 1000,
  systemPrompt:
    'You are a helpful customer support assistant. Always be polite and professional.',
  promptVersion: 'v1.2.3',
  tools: [
    {
      id: 'mcp-weather',
      type: 'MCP',
      name: 'Weather API',
      status: 'connected',
      details: 'serverId: mcp-weather, tools: 2',
      description: 'Get weather information for locations',
    },
    {
      id: 'openapi-crm',
      type: 'OpenAPI',
      name: 'CRM Integration',
      status: 'connected',
      details: 'endpoints: 5, auth: OAuth2',
      description: 'Access customer data and create tickets',
    },
    {
      id: 'rag-docs',
      type: 'RAG',
      name: 'Knowledge Base',
      status: 'error',
      details: 'documents: 1,234, last sync: 2h ago',
      description: 'Search company documentation',
    },
  ],
  guardrails: {
    contentFilter: true,
    toxicityFilter: true,
    piiDetection: false,
    rateLimiting: true,
    outputValidation: true,
  },
  advanced: {
    topP: 1.0,
    frequencyPenalty: 0.0,
    presencePenalty: 0.0,
    stopSequences: [],
  },
  lastModified: '2024-01-15T14:30:00Z',
  modifiedBy: 'Sarah Chen',
};

const mockProdConfig: AgentConfig = {
  ...mockUATConfig,
  systemPrompt:
    'You are a customer support assistant for TechCorp. Be helpful and professional.',
  promptVersion: 'v1.2.1',
  tools: [
    {
      id: 'mcp-weather',
      type: 'MCP',
      name: 'Weather API',
      status: 'connected',
      details: 'serverId: mcp-weather, tools: 2',
      description: 'Get weather information for locations',
    },
    {
      id: 'openapi-crm',
      type: 'OpenAPI',
      name: 'CRM Integration',
      status: 'connected',
      details: 'endpoints: 5, auth: OAuth2',
      description: 'Access customer data and create tickets',
    },
  ],
  guardrails: {
    contentFilter: true,
    toxicityFilter: false,
    piiDetection: false,
    rateLimiting: true,
    outputValidation: false,
  },
  temperature: 0.5,
  lastModified: '2024-01-14T10:15:00Z',
  modifiedBy: 'Mike Johnson',
};

const availableAgents = [
  { id: 'agent-1', name: 'Customer Support AI' },
  { id: 'agent-2', name: 'Sales Assistant' },
  { id: 'agent-3', name: 'Documentation Helper' },
];

const availableTools = {
  MCP: [
    {
      id: 'mcp-weather',
      name: 'Weather API',
      description: 'Get weather information',
    },
    {
      id: 'mcp-calendar',
      name: 'Calendar Integration',
      description: 'Manage calendar events',
    },
    {
      id: 'mcp-email',
      name: 'Email Service',
      description: 'Send and receive emails',
    },
  ],
  OpenAPI: [
    {
      id: 'openapi-crm',
      name: 'CRM Integration',
      description: 'Customer relationship management',
    },
    {
      id: 'openapi-payment',
      name: 'Payment Gateway',
      description: 'Process payments',
    },
    {
      id: 'openapi-analytics',
      name: 'Analytics API',
      description: 'Track user behavior',
    },
  ],
  RAG: [
    {
      id: 'rag-docs',
      name: 'Knowledge Base',
      description: 'Company documentation',
    },
    {
      id: 'rag-faq',
      name: 'FAQ Database',
      description: 'Frequently asked questions',
    },
    {
      id: 'rag-policies',
      name: 'Policy Documents',
      description: 'Company policies and procedures',
    },
  ],
};

export default function ModifyAgent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedAgent, setSelectedAgent] = useState('agent-1');
  const [uatConfig, setUatConfig] = useState<AgentConfig>(mockUATConfig);
  const [prodConfig, setProdConfig] = useState<AgentConfig>(mockProdConfig);
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);
  const [showJsonCompare, setShowJsonCompare] = useState(false);
  const [showAttachTool, setShowAttachTool] = useState<{
    env: 'uat' | 'prod';
    type?: ToolType;
  } | null>(null);
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState<{
    env: 'uat' | 'prod';
    toolId: string;
    toolName: string;
  } | null>(null);
  const [showManageTools, setShowManageTools] = useState<{
    env: 'uat' | 'prod';
  } | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // ▼▼ เพิ่มสำหรับ Dropdown ปุ่ม Sync Environments ▼▼
  const [showCopyMenu, setShowCopyMenu] = useState(false);
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (!target.closest?.('#copy-env-dropdown')) setShowCopyMenu(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);
  // ▲▲ เพิ่มสำหรับ Dropdown ปุ่ม Sync Environments ▲▲

  const breadcrumbs = [
    { name: 'Dashboard' },
    { name: 'Agents' },
    { name: 'Modify Agent' },
  ];

  const getToolIcon = (type: ToolType) => {
    switch (type) {
      case 'MCP':
        return <Server className="h-4 w-4" />;
      case 'OpenAPI':
        return <Globe className="h-4 w-4" />;
      case 'RAG':
        return <Database className="h-4 w-4" />;
    }
  };

  const getToolTypeColor = (type: ToolType) => {
    switch (type) {
      case 'MCP':
        return 'bg-blue-100 text-blue-800';
      case 'OpenAPI':
        return 'bg-green-100 text-green-800';
      case 'RAG':
        return 'bg-purple-100 text-purple-800';
    }
  };

  const getStatusIcon = (status: ToolStatus) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'disabled':
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: ToolStatus) => {
    switch (status) {
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'disabled':
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDisconnectTool = (env: 'uat' | 'prod', toolId: string) => {
    const config = env === 'uat' ? uatConfig : prodConfig;
    const tool = config.tools.find((t) => t.id === toolId);
    if (tool) {
      setShowDisconnectConfirm({ env, toolId, toolName: tool.name });
    }
  };

  const confirmDisconnectTool = () => {
    if (!showDisconnectConfirm) return;

    const { env, toolId } = showDisconnectConfirm;

    if (env === 'uat') {
      setUatConfig((prev) => ({
        ...prev,
        tools: prev.tools.filter((t) => t.id !== toolId),
      }));
    } else {
      setProdConfig((prev) => ({
        ...prev,
        tools: prev.tools.filter((t) => t.id !== toolId),
      }));
    }

    setHasUnsavedChanges(true);
    setShowDisconnectConfirm(null);
  };

  const handleAttachTool = (
    env: 'uat' | 'prod',
    toolType: ToolType,
    toolId: string
  ) => {
    const availableToolsList = availableTools[toolType];
    const selectedTool = availableToolsList.find((t) => t.id === toolId);

    if (!selectedTool) return;

    const newTool: ToolRow = {
      id: selectedTool.id,
      type: toolType,
      name: selectedTool.name,
      status: 'connected',
      details: `${toolType} tool`,
      description: selectedTool.description,
    };

    if (env === 'uat') {
      setUatConfig((prev) => ({
        ...prev,
        tools: [...prev.tools, newTool],
      }));
    } else {
      setProdConfig((prev) => ({
        ...prev,
        tools: [...prev.tools, newTool],
      }));
    }

    setHasUnsavedChanges(true);
    setShowAttachTool(null);
  };

  const handleCopyUATToProd = () => {
    setProdConfig({ ...uatConfig });
    setHasUnsavedChanges(true);
  };

  const handleCopyProdToUAT = () => {
    setUatConfig({ ...prodConfig });
    setHasUnsavedChanges(true);
  };

  const handleSaveToUAT = () => {
    console.log('Saving to UAT:', uatConfig);
    setHasUnsavedChanges(false);
  };

  const handlePublishToProd = () => {
    console.log('Publishing to Prod:', uatConfig);
    setProdConfig({ ...uatConfig });
    setHasUnsavedChanges(false);
  };

  const renderToolsTable = (config: AgentConfig, env: 'uat' | 'prod') => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-gray-900">Connected Tools</h4>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowManageTools({ env })}
            className="flex items-center px-3 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
          >
            <Settings className="h-4 w-4 mr-2" />
            Manage Tools
          </button>
          <button
            onClick={() => setShowAttachTool({ env })}
            className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
          >
            <Plus className="h-4 w-4 mr-2" />
            Attach Tool
          </button>
        </div>
      </div>

      {config.tools.length > 0 ? (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Details
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {config.tools.map((tool) => (
                <tr key={tool.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getToolTypeColor(
                        tool.type
                      )}`}
                    >
                      {getToolIcon(tool.type)}
                      <span className="ml-1">{tool.type}</span>
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {tool.name}
                      </div>
                      {tool.description && (
                        <div className="text-sm text-gray-500">
                          {tool.description}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                        tool.status
                      )}`}
                    >
                      {getStatusIcon(tool.status)}
                      <span className="ml-1 capitalize">{tool.status}</span>
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                    {tool.details}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Settings className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDisconnectTool(env, tool.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Disconnect Tool"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-8 border border-gray-200 rounded-lg bg-gray-50">
          <Database className="h-8 w-8 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-500">No tools connected</p>
        </div>
      )}
    </div>
  );

  const renderConfigSection = (
    title: string,
    icon: React.ReactNode,
    children: React.ReactNode
  ) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center mb-4">
        {icon}
        <h3 className="text-lg font-semibold text-gray-900 ml-2">{title}</h3>
      </div>
      {children}
    </div>
  );

  const renderGuardrailsSection = (
    config: AgentConfig,
    env: 'uat' | 'prod'
  ) => (
    <div className="space-y-3">
      {Object.entries(config.guardrails).map(([key, enabled]) => (
        <label key={key} className="flex items-center">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => {
              const newConfig = {
                ...config,
                guardrails: {
                  ...config.guardrails,
                  [key]: e.target.checked,
                },
              };
              if (env === 'uat') {
                setUatConfig(newConfig);
              } else {
                setProdConfig(newConfig);
              }
              setHasUnsavedChanges(true);
            }}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="ml-2 text-sm text-gray-700 capitalize">
            {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
          </span>
        </label>
      ))}
    </div>
  );

  return (
    <Layout breadcrumbs={breadcrumbs}>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-gray-900">Modify Agent</h1>
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {availableAgents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                UAT
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                PROD
              </span>
            </div>
          </div>

          {/* Top Actions */}
          <div className="flex items-center space-x-3">
            {/* ▼▼ ปุ่ม Dropdown ใหม่ แทนสองปุ่ม Copy ▼▼ */}
            <div id="copy-env-dropdown" className="relative">
              <button
                onClick={() => setShowCopyMenu((v) => !v)}
                className="flex items-center px-3 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                aria-haspopup="menu"
                aria-expanded={showCopyMenu}
              >
                <ArrowRightLeft className="h-4 w-4 mr-2" />
                Sync Environments
                <ChevronDown className="h-4 w-4 ml-2" />
              </button>

              {showCopyMenu && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-lg border border-gray-200 bg-white shadow-lg z-10"
                >
                  <button
                    role="menuitem"
                    onClick={() => {
                      handleCopyUATToProd();
                      setShowCopyMenu(false);
                    }}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 flex items-center"
                  >
                    <Repeat2 className="h-4 w-4 mr-2 text-blue-600" />
                    Copy <span className="mx-1 font-semibold">UAT</span> →{' '}
                    <span className="ml-1 font-semibold">Prod</span>
                  </button>
                  <button
                    role="menuitem"
                    onClick={() => {
                      handleCopyProdToUAT();
                      setShowCopyMenu(false);
                    }}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-green-50 flex items-center"
                  >
                    <Repeat2 className="h-4 w-4 mr-2 text-green-600" />
                    Copy <span className="mx-1 font-semibold">Prod</span> →{' '}
                    <span className="ml-1 font-semibold">UAT</span>
                  </button>
                </div>
              )}
            </div>
            {/* ▲▲ จบปุ่ม Dropdown ใหม่ ▲▲ */}

            <button
              onClick={handleSaveToUAT}
              disabled={!hasUnsavedChanges}
              className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Save className="h-4 w-4 mr-2" />
              Save to UAT
            </button>
            <button
              onClick={handlePublishToProd}
              className="flex items-center px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              <Upload className="h-4 w-4 mr-2" />
              Publish to Prod
            </button>
          </div>
        </div>

        {/* Diff Toolbar */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={showDifferencesOnly}
                  onChange={(e) => setShowDifferencesOnly(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">
                  Show differences only
                </span>
              </label>
              <button
                onClick={() => setShowJsonCompare(true)}
                className="flex items-center px-3 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <GitCompare className="h-4 w-4 mr-2" />
                Compare JSON
              </button>
            </div>
            <div className="text-sm text-gray-500">
              {hasUnsavedChanges && (
                <span className="text-orange-600">• Unsaved changes</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Split Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* UAT Column */}
        <div className="space-y-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h2 className="text-lg font-semibold text-yellow-800 mb-2">
              UAT Environment
            </h2>
            <p className="text-sm text-yellow-700">
              Last modified: {new Date(uatConfig.lastModified).toLocaleString()}{' '}
              by {uatConfig.modifiedBy}
            </p>
          </div>

          {/* Basics */}
          {renderConfigSection(
            'Basics',
            <FileText className="h-5 w-5 text-gray-500" />,
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={uatConfig.name}
                  onChange={(e) => {
                    setUatConfig((prev) => ({ ...prev, name: e.target.value }));
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Model
                </label>
                <select
                  value={uatConfig.model}
                  onChange={(e) => {
                    setUatConfig((prev) => ({
                      ...prev,
                      model: e.target.value,
                    }));
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="GPT-4">GPT-4</option>
                  <option value="GPT-3.5">GPT-3.5</option>
                  <option value="Claude-3">Claude-3</option>
                </select>
              </div>
            </div>
          )}

          {/* Prompt */}
          {renderConfigSection(
            'System Prompt',
            <Edit className="h-5 w-5 text-gray-500" />,
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Version: {uatConfig.promptVersion}
                </span>
                <button className="flex items-center px-3 py-2 text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors text-sm">
                  <History className="h-4 w-4 mr-2" />
                  New Version
                </button>
              </div>
              <textarea
                value={uatConfig.systemPrompt}
                onChange={(e) => {
                  setUatConfig((prev) => ({
                    ...prev,
                    systemPrompt: e.target.value,
                  }));
                  setHasUnsavedChanges(true);
                }}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          )}

          {/* Tools */}
          {renderConfigSection(
            'Tools',
            <Link className="h-5 w-5 text-gray-500" />,
            renderToolsTable(uatConfig, 'uat')
          )}

          {/* Guardrails */}
          {renderConfigSection(
            'Guardrails',
            <Shield className="h-5 w-5 text-gray-500" />,
            renderGuardrailsSection(uatConfig, 'uat')
          )}

          {/* Advanced */}
          {renderConfigSection(
            'Advanced Parameters',
            <Zap className="h-5 w-5 text-gray-500" />,
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Temperature
                </label>
                <input
                  type="number"
                  min="0"
                  max="2"
                  step="0.1"
                  value={uatConfig.temperature}
                  onChange={(e) => {
                    setUatConfig((prev) => ({
                      ...prev,
                      temperature: parseFloat(e.target.value),
                    }));
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Tokens
                </label>
                <input
                  type="number"
                  value={uatConfig.maxTokens}
                  onChange={(e) => {
                    setUatConfig((prev) => ({
                      ...prev,
                      maxTokens: parseInt(e.target.value),
                    }));
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          )}
        </div>

        {/* Prod Column */}
        <div className="space-y-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h2 className="text-lg font-semibold text-green-800 mb-2">
              Production Environment
            </h2>
            <p className="text-sm text-green-700">
              Last modified:{' '}
              {new Date(prodConfig.lastModified).toLocaleString()} by{' '}
              {prodConfig.modifiedBy}
            </p>
          </div>

          {/* Basics */}
          {renderConfigSection(
            'Basics',
            <FileText className="h-5 w-5 text-gray-500" />,
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={prodConfig.name}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Model
                </label>
                <input
                  type="text"
                  value={prodConfig.model}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>
            </div>
          )}

          {/* Prompt */}
          {renderConfigSection(
            'System Prompt',
            <Edit className="h-5 w-5 text-gray-500" />,
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Version: {prodConfig.promptVersion}
                </span>
                {prodConfig.promptVersion !== uatConfig.promptVersion && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                    Different
                  </span>
                )}
              </div>
              <textarea
                value={prodConfig.systemPrompt}
                readOnly
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
              />
            </div>
          )}

          {/* Tools */}
          {renderConfigSection(
            'Tools',
            <Link className="h-5 w-5 text-gray-500" />,
            renderToolsTable(prodConfig, 'prod')
          )}

          {/* Guardrails */}
          {renderConfigSection(
            'Guardrails',
            <Shield className="h-5 w-5 text-gray-500" />,
            renderGuardrailsSection(prodConfig, 'prod')
          )}

          {/* Advanced */}
          {renderConfigSection(
            'Advanced Parameters',
            <Zap className="h-5 w-5 text-gray-500" />,
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Temperature
                </label>
                <input
                  type="text"
                  value={prodConfig.temperature}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Tokens
                </label>
                <input
                  type="text"
                  value={prodConfig.maxTokens}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Manage Tools Modal */}
      {showManageTools && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Manage Tools - {showManageTools.env.toUpperCase()} Environment
              </h3>
              <button
                onClick={() => setShowManageTools(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Manage all tools connected to this agent. You can configure or
                  remove tools as needed.
                </p>
                <button
                  onClick={() => {
                    setShowManageTools(null);
                    setShowAttachTool({ env: showManageTools.env });
                  }}
                  className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Tool
                </button>
              </div>

              {/* Tools List */}
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tool
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {(showManageTools.env === 'uat'
                      ? uatConfig.tools
                      : prodConfig.tools
                    ).map((tool) => (
                      <tr key={tool.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {tool.name}
                            </div>
                            {tool.description && (
                              <div className="text-sm text-gray-500">
                                {tool.description}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getToolTypeColor(
                              tool.type
                            )}`}
                          >
                            {getToolIcon(tool.type)}
                            <span className="ml-1">{tool.type}</span>
                          </span>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                              tool.status
                            )}`}
                          >
                            {getStatusIcon(tool.status)}
                            <span className="ml-1 capitalize">
                              {tool.status}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                              <Settings className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                setShowManageTools(null);
                                handleDisconnectTool(
                                  showManageTools.env,
                                  tool.id
                                );
                              }}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Tool"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {(showManageTools.env === 'uat'
                  ? uatConfig.tools
                  : prodConfig.tools
                ).length === 0 && (
                  <div className="text-center py-8 bg-gray-50">
                    <Database className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">No tools connected</p>
                    <button
                      onClick={() => {
                        setShowManageTools(null);
                        setShowAttachTool({ env: showManageTools.env });
                      }}
                      className="mt-2 text-sm text-blue-600 hover:text-blue-700 underline"
                    >
                      Add your first tool
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Attach Tool Modal */}
      {showAttachTool && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Attach Tool to {showAttachTool.env.toUpperCase()}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tool Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['MCP', 'OpenAPI', 'RAG'] as ToolType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() =>
                        setShowAttachTool({ ...showAttachTool, type })
                      }
                      className={`p-3 border rounded-lg text-center transition-colors ${
                        showAttachTool.type === type
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {getToolIcon(type)}
                      <div className="text-sm font-medium mt-1">{type}</div>
                    </button>
                  ))}
                </div>
              </div>

              {showAttachTool.type && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Available Tools
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {availableTools[showAttachTool.type].map((tool) => (
                      <button
                        key={tool.id}
                        onClick={() =>
                          handleAttachTool(
                            showAttachTool.env,
                            showAttachTool.type!,
                            tool.id
                          )
                        }
                        className="w-full p-3 text-left border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                      >
                        <div className="font-medium text-gray-900">
                          {tool.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {tool.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAttachTool(null)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Disconnect Confirmation Modal */}
      {showDisconnectConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center mb-4">
              <AlertTriangle className="h-6 w-6 text-red-500 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">
                Disconnect Tool
              </h3>
            </div>

            <p className="text-gray-600 mb-6">
              Are you sure you want to disconnect{' '}
              <strong>{showDisconnectConfirm.toolName}</strong> from the{' '}
              {showDisconnectConfirm.env.toUpperCase()} environment? This action
              cannot be undone.
            </p>

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => setShowDisconnectConfirm(null)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDisconnectTool}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Delete Tool
              </button>
            </div>
          </div>
        </div>
      )}

      {/* JSON Compare Modal */}
      {showJsonCompare && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-6xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                JSON Configuration Compare
              </h3>
              <button
                onClick={() => setShowJsonCompare(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">
                  UAT Configuration
                </h4>
                <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto">
                  <pre className="text-green-400 text-sm font-mono">
                    {JSON.stringify(uatConfig, null, 2)}
                  </pre>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">
                  Production Configuration
                </h4>
                <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto">
                  <pre className="text-green-400 text-sm font-mono">
                    {JSON.stringify(prodConfig, null, 2)}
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
