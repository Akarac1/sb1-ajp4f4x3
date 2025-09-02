import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { 
  Server, 
  Settings, 
  Wrench, 
  Database, 
  Eye, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Play, 
  Download, 
  Save, 
  FileText,
  Check,
  X,
  Loader2,
  Code,
  Terminal,
  Globe,
  Folder,
  Key,
  Shield,
  ChevronDown,
  ChevronUp,
  Copy,
  Square,
  ExternalLink,
  History,
  Zap,
  Lock,
  Search,
  AlertTriangle,
  Upload,
  Cloud,
  Activity,
  Pause,
  RefreshCw
} from 'lucide-react';

const steps = [
  'Choose Template',
  'Basics',
  'Configuration', 
  'Tools',
  'Resources',
  'Review & Generate',
  'Test & Deploy'
];

// Template definitions
const templates = [
  {
    id: 'blank',
    name: 'Blank Server',
    description: 'Start from scratch with an empty MCP server',
    icon: Server,
    color: 'bg-gray-100 text-gray-600',
    prefill: {
      basics: {},
      tools: [],
      resources: [],
      env: {}
    }
  },
  {
    id: 'weather-api',
    name: 'Weather API Server',
    description: 'Python server that fetches weather data from external APIs',
    icon: Cloud,
    color: 'bg-blue-100 text-blue-600',
    prefill: {
      basics: {
        name: 'weather-api-server',
        description: 'MCP server for weather data retrieval',
        runtime: 'python' as const,
        transport: 'stdio' as const
      },
      tools: [{
        id: '1',
        name: 'get_weather',
        description: 'Get current weather for a location',
        parameters: JSON.stringify({
          type: 'object',
          properties: {
            location: { type: 'string', description: 'City name or coordinates' },
            units: { type: 'string', enum: ['metric', 'imperial'], default: 'metric' }
          },
          required: ['location']
        }, null, 2),
        sampleResponse: 'Weather in London: 15°C, partly cloudy'
      }],
      resources: [{
        id: '1',
        name: 'weather_data',
        type: 'dynamic' as const,
        mimeType: 'application/json',
        uri: '/weather/{location}',
        content: ''
      }],
      env: {
        WEATHER_API_KEY: '',
        WEATHER_BASE_URL: 'https://api.openweathermap.org/data/2.5'
      }
    }
  },
  {
    id: 'file-reader',
    name: 'File Reader (TypeScript)',
    description: 'TypeScript server for reading and processing files',
    icon: Folder,
    color: 'bg-green-100 text-green-600',
    prefill: {
      basics: {
        name: 'file-reader-server',
        description: 'MCP server for file operations',
        runtime: 'typescript' as const,
        transport: 'stdio' as const
      },
      tools: [{
        id: '1',
        name: 'read_file',
        description: 'Read contents of a file',
        parameters: JSON.stringify({
          type: 'object',
          properties: {
            path: { type: 'string', description: 'File path to read' },
            encoding: { type: 'string', default: 'utf8' }
          },
          required: ['path']
        }, null, 2),
        sampleResponse: 'File contents: Hello, world!'
      }],
      resources: [{
        id: '1',
        name: 'file_content',
        type: 'file' as const,
        mimeType: 'text/plain',
        uri: 'file://{path}',
        content: ''
      }],
      env: {
        MAX_FILE_SIZE: '10MB',
        ALLOWED_EXTENSIONS: '.txt,.md,.json,.csv'
      }
    }
  },
  {
    id: 'http-fetcher',
    name: 'HTTP Fetcher (TypeScript)',
    description: 'TypeScript server for making HTTP requests',
    icon: Globe,
    color: 'bg-purple-100 text-purple-600',
    prefill: {
      basics: {
        name: 'http-fetcher-server',
        description: 'MCP server for HTTP requests',
        runtime: 'typescript' as const,
        transport: 'http' as const
      },
      tools: [{
        id: '1',
        name: 'fetch_url',
        description: 'Fetch data from a URL',
        parameters: JSON.stringify({
          type: 'object',
          properties: {
            url: { type: 'string', format: 'uri' },
            method: { type: 'string', enum: ['GET', 'POST'], default: 'GET' },
            headers: { type: 'object' }
          },
          required: ['url']
        }, null, 2),
        sampleResponse: 'HTTP 200: {"status": "success", "data": "..."}'
      }],
      resources: [{
        id: '1',
        name: 'http_response',
        type: 'dynamic' as const,
        mimeType: 'application/json',
        uri: '/fetch/{url}',
        content: ''
      }],
      env: {
        TIMEOUT_MS: '5000',
        MAX_REDIRECTS: '5'
      }
    }
  },
  {
    id: 'csv-summarizer',
    name: 'CSV Summarizer (Python)',
    description: 'Python server for analyzing and summarizing CSV data',
    icon: Database,
    color: 'bg-orange-100 text-orange-600',
    prefill: {
      basics: {
        name: 'csv-summarizer-server',
        description: 'MCP server for CSV data analysis',
        runtime: 'python' as const,
        transport: 'stdio' as const
      },
      tools: [{
        id: '1',
        name: 'analyze_csv',
        description: 'Analyze CSV file and provide summary statistics',
        parameters: JSON.stringify({
          type: 'object',
          properties: {
            file_path: { type: 'string', description: 'Path to CSV file' },
            columns: { type: 'array', items: { type: 'string' } }
          },
          required: ['file_path']
        }, null, 2),
        sampleResponse: 'CSV Analysis: 1000 rows, 5 columns, avg value: 42.5'
      }],
      resources: [{
        id: '1',
        name: 'csv_summary',
        type: 'dynamic' as const,
        mimeType: 'application/json',
        uri: '/csv/summary/{file_id}',
        content: ''
      }],
      env: {
        MAX_CSV_SIZE: '100MB',
        PANDAS_ENGINE: 'c'
      }
    }
  }
];

interface Tool {
  id: string;
  name: string;
  description: string;
  parameters: string; // JSON schema as string
  sampleResponse: string;
}

interface Resource {
  id: string;
  name: string;
  type: 'static' | 'dynamic' | 'file';
  mimeType: string;
  uri: string;
  content?: string;
}

interface EnvVar {
  id: string;
  key: string;
  value: string;
  isVaultRef?: boolean;
  vaultName?: string;
}

interface SecretItem {
  id: string;
  name: string;
  description: string;
  type: 'api_key' | 'token' | 'password' | 'certificate';
  lastUsed?: string;
}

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
  tools: Tool[];
  resources: Resource[];
  manifestJson: string;
}

type RunStatus = 'idle' | 'running' | 'stopped' | 'error' | 'deploying' | 'deployed';

export default function CreateMcpServer() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [basedOnVersion, setBasedOnVersion] = useState<number | null>(null);

  // Step 1: Basics
  const [serverName, setServerName] = useState('');
  const [description, setDescription] = useState('');
  const [runtime, setRuntime] = useState<'typescript' | 'python'>('typescript');
  const [transport, setTransport] = useState<'stdio' | 'http'>('stdio');

  // Step 2: Config
  const [envVars, setEnvVars] = useState<EnvVar[]>([]);
  const [permissions, setPermissions] = useState({
    filesystem: false,
    network: true,
    subprocess: false
  });

  // Step 3: Tools
  const [tools, setTools] = useState<Tool[]>([]);
  const [expandedTool, setExpandedTool] = useState<string | null>(null);

  // Step 4: Resources
  const [resources, setResources] = useState<Resource[]>([]);

  // Step 6: Test & Deploy
  const [runStatus, setRunStatus] = useState<RunStatus>('idle');
  const [logs, setLogs] = useState<string[]>([]);
  const [deployUrl, setDeployUrl] = useState('');
  const [selectedTool, setSelectedTool] = useState('');
  const [testArguments, setTestArguments] = useState('{}');
  const [testResult, setTestResult] = useState<any>(null);
  const [testLoading, setTestLoading] = useState(false);

  // Secret Manager
  const [showSecretDrawer, setShowSecretDrawer] = useState(false);
  const [secretSearch, setSecretSearch] = useState('');
  const [secrets, setSecrets] = useState<SecretItem[]>([
    { id: '1', name: 'OPENAI_API_KEY', description: 'OpenAI API Key for GPT models', type: 'api_key', lastUsed: '2 hours ago' },
    { id: '2', name: 'WEATHER_API_KEY', description: 'OpenWeatherMap API Key', type: 'api_key', lastUsed: '1 day ago' },
    { id: '3', name: 'DATABASE_PASSWORD', description: 'Production database password', type: 'password', lastUsed: '3 days ago' },
    { id: '4', name: 'JWT_SECRET', description: 'JWT signing secret', type: 'token', lastUsed: '1 week ago' }
  ]);
  const [selectedEnvId, setSelectedEnvId] = useState<string | null>(null);

  const breadcrumbs = [
    { name: 'Dashboard' },
    { name: 'MCP Servers' },
    { name: 'Create' }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = templates.find(t => t.id === templateId);
    if (template && template.prefill) {
      // Apply prefill data
      if (template.prefill.basics) {
        setServerName(template.prefill.basics.name || '');
        setDescription(template.prefill.basics.description || '');
        setRuntime(template.prefill.basics.runtime || 'typescript');
        setTransport(template.prefill.basics.transport || 'stdio');
      }
      
      if (template.prefill.tools) {
        setTools(template.prefill.tools);
      }
      
      if (template.prefill.resources) {
        setResources(template.prefill.resources);
      }
      
      if (template.prefill.env) {
        const envArray = Object.entries(template.prefill.env).map(([key, value], index) => ({
          id: (index + 1).toString(),
          key,
          value: value as string
        }));
        setEnvVars(envArray);
      }
    }
  };

  const handleResetToBlank = () => {
    setSelectedTemplate('blank');
    setServerName('');
    setDescription('');
    setRuntime('typescript');
    setTransport('stdio');
    setTools([]);
    setResources([]);
    setEnvVars([]);
  };

  const addEnvVar = () => {
    setEnvVars([...envVars, { id: Date.now().toString(), key: '', value: '' }]);
  };

  const updateEnvVar = (id: string, field: 'key' | 'value', value: string) => {
    setEnvVars(envVars.map(env => env.id === id ? { ...env, [field]: value } : env));
  };

  const removeEnvVar = (id: string) => {
    setEnvVars(envVars.filter(env => env.id !== id));
  };

  const insertSecretFromVault = (secretName: string) => {
    if (selectedEnvId) {
      setEnvVars(envVars.map(env => 
        env.id === selectedEnvId 
          ? { 
              ...env, 
              value: `{{vault:${secretName}}}`,
              isVaultRef: true,
              vaultName: secretName
            }
          : env
      ));
      setShowSecretDrawer(false);
      setSelectedEnvId(null);
    }
  };

  const addTool = () => {
    const newTool: Tool = {
      id: Date.now().toString(),
      name: '',
      description: '',
      parameters: '{\n  "type": "object",\n  "properties": {\n    \n  },\n  "required": []\n}',
      sampleResponse: ''
    };
    setTools([...tools, newTool]);
    setExpandedTool(newTool.id);
  };

  const updateTool = (id: string, field: keyof Tool, value: string) => {
    setTools(tools.map(tool => tool.id === id ? { ...tool, [field]: value } : tool));
  };

  const removeTool = (id: string) => {
    setTools(tools.filter(tool => tool.id !== id));
    if (expandedTool === id) {
      setExpandedTool(null);
    }
  };

  const addResource = () => {
    const newResource: Resource = {
      id: Date.now().toString(),
      name: '',
      type: 'static',
      mimeType: 'text/plain',
      uri: '',
      content: ''
    };
    setResources([...resources, newResource]);
  };

  const updateResource = (id: string, field: keyof Resource, value: string) => {
    setResources(resources.map(resource => resource.id === id ? { ...resource, [field]: value } : resource));
  };

  const removeResource = (id: string) => {
    setResources(resources.filter(resource => resource.id !== id));
  };

  const generateManifest = () => {
    return {
      name: serverName || 'untitled-server',
      version: '1.0.0',
      description: description,
      runtime: runtime,
      transport: transport,
      environment: envVars.reduce((acc, env) => {
        if (env.key) acc[env.key] = env.value;
        return acc;
      }, {} as Record<string, string>),
      permissions: permissions,
      tools: tools.map(tool => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.parameters ? JSON.parse(tool.parameters) : {}
      })),
      resources: resources.map(resource => ({
        name: resource.name,
        type: resource.type,
        mimeType: resource.mimeType,
        uri: resource.uri
      }))
    };
  };

  const generateTypeScriptCode = () => {
    const manifest = generateManifest();
    return `import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new McpServer({ 
  name: "${manifest.name}", 
  version: "${manifest.version}" 
});

${tools.map(tool => `
// Tool: ${tool.name}
server.setRequestHandler("tools/call", async (request) => {
  if (request.params.name === "${tool.name}") {
    // TODO: Implement ${tool.name} logic
    return {
      content: [
        {
          type: "text",
          text: "Tool ${tool.name} executed successfully"
        }
      ]
    };
  }
});

server.setRequestHandler("tools/list", async () => {
  return {
    tools: [
      {
        name: "${tool.name}",
        description: "${tool.description}",
        inputSchema: ${tool.parameters}
      }
    ]
  };
});`).join('\n')}

${resources.map(resource => `
// Resource: ${resource.name}
server.setRequestHandler("resources/read", async (request) => {
  if (request.params.uri === "${resource.uri}") {
    return {
      contents: [
        {
          uri: "${resource.uri}",
          mimeType: "${resource.mimeType}",
          ${resource.type === 'static' ? `text: "${resource.content || 'Static content'}"` : 'text: "Dynamic content"'}
        }
      ]
    };
  }
});`).join('\n')}

const transport = new StdioServerTransport();
server.connect(transport);

console.log("${manifest.name} MCP Server running...");`;
  };

  const generatePythonCode = () => {
    const manifest = generateManifest();
    return `from mcp.server.fastmcp import FastMCP
import json

mcp = FastMCP("${manifest.name}")

${tools.map(tool => `
@mcp.tool()
def ${tool.name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}(${tool.parameters ? Object.keys(JSON.parse(tool.parameters).properties || {}).join(', ') : ''}):
    """${tool.description}"""
    # TODO: Implement ${tool.name} logic
    return "${tool.name} executed successfully"`).join('\n\n')}

${resources.map(resource => `
@mcp.resource("${resource.uri}")
def ${resource.name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}():
    """${resource.name}"""
    return "${resource.content || 'Resource content'}"
`).join('\n')}

if __name__ == "__main__":
    mcp.run_stdio()`;
  };

  const handleRunServer = async () => {
    setRunStatus('running');
    setLogs(['Starting MCP server...', `Runtime: ${runtime}`, `Transport: ${transport}`]);
    
    // Simulate server startup
    setTimeout(() => {
      setLogs(prev => [...prev, 'Server started successfully', 'Listening for connections...']);
    }, 1000);
  };

  const handleStopServer = () => {
    setRunStatus('stopped');
    setLogs(prev => [...prev, 'Stopping server...', 'Server stopped']);
  };

  const handleTestTool = async () => {
    setTestLoading(true);
    try {
      // Simulate tool execution
      await new Promise(resolve => setTimeout(resolve, 1500));
      setTestResult({
        success: true,
        output: `Tool "${selectedTool}" executed successfully`,
        stderr: '',
        response: {
          content: [
            {
              type: "text",
              text: `Mock response from ${selectedTool}`
            }
          ]
        }
      });
      setLogs(prev => [...prev, `Tool invocation: ${selectedTool}`, `Args: ${testArguments}`, 'Tool executed successfully']);
    } catch (error) {
      setTestResult({
        success: false,
        output: '',
        stderr: 'Error executing tool',
        response: null
      });
    } finally {
      setTestLoading(false);
    }
  };

  const handleDeploy = async () => {
    setRunStatus('deploying');
    setLogs(prev => [...prev, 'Deploying server to HTTP endpoint...']);
    
    setTimeout(() => {
      const mockUrl = `https://mcp-${serverName.toLowerCase().replace(/[^a-z0-9]/g, '-')}.example.com`;
      setDeployUrl(mockUrl);
      setRunStatus('deployed');
      setLogs(prev => [...prev, `Deployed successfully to ${mockUrl}`, 'Server is now accessible via HTTP']);
    }, 2000);
  };

  const handleSaveDraft = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert('MCP Server saved as draft!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      alert('MCP Server generated successfully!');
      navigate('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportDxt = () => {
    const manifest = generateManifest();
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${serverName || 'mcp-server'}.dxt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredSecrets = secrets.filter(secret =>
    secret.name.toLowerCase().includes(secretSearch.toLowerCase()) ||
    secret.description.toLowerCase().includes(secretSearch.toLowerCase())
  );

  const hasVaultRefs = envVars.some(env => env.isVaultRef);

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Choose Template
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Choose Template</h2>
              <p className="text-gray-600">Start with a template or create from scratch</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((template) => (
                <div
                  key={template.id}
                  onClick={() => handleTemplateSelect(template.id)}
                  className={`
                    relative p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md
                    ${selectedTemplate === template.id 
                      ? 'border-blue-500 bg-blue-50 shadow-md' 
                      : 'border-gray-200 bg-white hover:border-gray-300'
                    }
                  `}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className={`p-3 rounded-lg mb-4 ${template.color}`}>
                      <template.icon className="h-8 w-8" />
                    </div>
                    
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{template.name}</h3>
                    <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                  </div>
                  
                  {selectedTemplate === template.id && (
                    <div className="absolute top-2 right-2">
                      <div className="h-6 w-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <Check className="h-4 w-4 text-white" />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {selectedTemplate && selectedTemplate !== 'blank' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Zap className="h-5 w-5 text-blue-500 mr-2" />
                    <span className="text-sm font-medium text-blue-800">
                      Template selected: {templates.find(t => t.id === selectedTemplate)?.name}
                    </span>
                  </div>
                  <button
                    onClick={handleResetToBlank}
                    className="text-sm text-blue-600 hover:text-blue-700 underline"
                  >
                    Reset to Blank
                  </button>
                </div>
              </div>
            )}

            {basedOnVersion && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-center">
                  <History className="h-5 w-5 text-purple-500 mr-2" />
                  <span className="text-sm font-medium text-purple-800">
                    Based on version {basedOnVersion}
                  </span>
                </div>
              </div>
            )}
          </div>
        );

      case 1: // Basics
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Server Basics</h2>
              <p className="text-gray-600">Configure the basic information for your MCP server</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Server Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., weather-api-server"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe what your MCP server does..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Runtime</label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="typescript"
                        checked={runtime === 'typescript'}
                        onChange={(e) => setRuntime(e.target.value as 'typescript')}
                        className="mr-2"
                      />
                      <Code className="h-4 w-4 mr-2 text-blue-500" />
                      Node.js/TypeScript
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="python"
                        checked={runtime === 'python'}
                        onChange={(e) => setRuntime(e.target.value as 'python')}
                        className="mr-2"
                      />
                      <Terminal className="h-4 w-4 mr-2 text-green-500" />
                      Python
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Transport</label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="stdio"
                        checked={transport === 'stdio'}
                        onChange={(e) => setTransport(e.target.value as 'stdio')}
                        className="mr-2"
                      />
                      <Terminal className="h-4 w-4 mr-2 text-gray-500" />
                      Standard I/O
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="http"
                        checked={transport === 'http'}
                        onChange={(e) => setTransport(e.target.value as 'http')}
                        className="mr-2"
                      />
                      <Globe className="h-4 w-4 mr-2 text-blue-500" />
                      HTTP
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 2: // Configuration
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Configuration</h2>
              <p className="text-gray-600">Set up environment variables and permissions</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Environment Variables */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <Key className="h-5 w-5 text-blue-500 mr-2" />
                    <h3 className="text-lg font-semibold text-gray-900">Environment Variables</h3>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setShowSecretDrawer(true)}
                      className="px-3 py-1 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors text-sm flex items-center"
                    >
                      <Lock className="h-3 w-3 mr-1" />
                      Vault
                    </button>
                    <button
                      onClick={addEnvVar}
                      className="px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {envVars.map((env) => (
                    <div key={env.id} className="flex space-x-2">
                      <input
                        type="text"
                        value={env.key}
                        onChange={(e) => updateEnvVar(env.id, 'key', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="KEY"
                      />
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={env.value}
                          onChange={(e) => updateEnvVar(env.id, 'value', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="value"
                        />
                        {env.isVaultRef && (
                          <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                              <Lock className="h-3 w-3 mr-1" />
                              Managed
                            </span>
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          setSelectedEnvId(env.id);
                          setShowSecretDrawer(true);
                        }}
                        className="p-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg"
                        title="Insert from Vault"
                      >
                        <Lock className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => removeEnvVar(env.id)}
                        className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {envVars.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-4">No environment variables configured</p>
                  )}
                </div>

                {/* Permissions */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex items-center mb-4">
                    <Shield className="h-5 w-5 text-green-500 mr-2" />
                    <h4 className="text-lg font-semibold text-gray-900">Permissions</h4>
                  </div>
                  <div className="space-y-3">
                    <label className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">Filesystem Access</span>
                      <input
                        type="checkbox"
                        checked={permissions.filesystem}
                        onChange={(e) => setPermissions({ ...permissions, filesystem: e.target.checked })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </label>
                    <label className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">Network Access</span>
                      <input
                        type="checkbox"
                        checked={permissions.network}
                        onChange={(e) => setPermissions({ ...permissions, network: e.target.checked })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </label>
                    <label className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">Subprocess Execution</span>
                      <input
                        type="checkbox"
                        checked={permissions.subprocess}
                        onChange={(e) => setPermissions({ ...permissions, subprocess: e.target.checked })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Manifest Preview */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center mb-4">
                  <FileText className="h-5 w-5 text-purple-500 mr-2" />
                  <h3 className="text-lg font-semibold text-gray-900">Manifest Preview</h3>
                </div>
                <div className="bg-gray-900 rounded-lg p-4 overflow-auto max-h-96">
                  <pre className="text-green-400 text-sm font-mono">
                    {JSON.stringify(generateManifest(), null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        );

      case 3: // Tools
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Tools</h2>
                <p className="text-gray-600">Define the tools your MCP server will provide</p>
              </div>
              <button
                onClick={addTool}
                className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Tool
              </button>
            </div>

            <div className="space-y-4">
              {tools.map((tool) => (
                <div key={tool.id} className="bg-white rounded-lg border border-gray-200">
                  <div
                    className="p-4 cursor-pointer hover:bg-gray-50 flex items-center justify-between"
                    onClick={() => setExpandedTool(expandedTool === tool.id ? null : tool.id)}
                  >
                    <div className="flex items-center">
                      <Wrench className="h-5 w-5 text-blue-500 mr-3" />
                      <div>
                        <h3 className="font-medium text-gray-900">{tool.name || 'Untitled Tool'}</h3>
                        <p className="text-sm text-gray-500">{tool.description || 'No description'}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeTool(tool.id);
                        }}
                        className="p-1 text-red-600 hover:text-red-700 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      {expandedTool === tool.id ? (
                        <ChevronUp className="h-4 w-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-gray-400" />
                      )}
                    </div>
                  </div>

                  {expandedTool === tool.id && (
                    <div className="p-4 border-t border-gray-200 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Tool Name</label>
                          <input
                            type="text"
                            value={tool.name}
                            onChange={(e) => updateTool(tool.id, 'name', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., get_weather"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                          <input
                            type="text"
                            value={tool.description}
                            onChange={(e) => updateTool(tool.id, 'description', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="What does this tool do?"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Parameters (JSON Schema)</label>
                        <textarea
                          value={tool.parameters}
                          onChange={(e) => updateTool(tool.id, 'parameters', e.target.value)}
                          rows={8}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                          placeholder="JSON Schema for tool parameters"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Sample Response</label>
                        <textarea
                          value={tool.sampleResponse}
                          onChange={(e) => updateTool(tool.id, 'sampleResponse', e.target.value)}
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Example response from this tool"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {tools.length === 0 && (
                <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                  <Wrench className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">No tools configured yet</p>
                  <button
                    onClick={addTool}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Add Your First Tool
                  </button>
                </div>
              )}
            </div>
          </div>
        );

      case 4: // Resources
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Resources</h2>
                <p className="text-gray-600">Define the resources your MCP server will expose</p>
              </div>
              <button
                onClick={addResource}
                className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Resource
              </button>
            </div>

            <div className="space-y-4">
              {resources.map((resource) => (
                <div key={resource.id} className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <Database className="h-5 w-5 text-green-500 mr-3" />
                      <h3 className="font-medium text-gray-900">{resource.name || 'Untitled Resource'}</h3>
                    </div>
                    <button
                      onClick={() => removeResource(resource.id)}
                      className="p-1 text-red-600 hover:text-red-700 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Resource Name</label>
                      <input
                        type="text"
                        value={resource.name}
                        onChange={(e) => updateResource(resource.id, 'name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., user_data"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                      <select
                        value={resource.type}
                        onChange={(e) => updateResource(resource.id, 'type', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="static">Static</option>
                        <option value="dynamic">Dynamic</option>
                        <option value="file">File</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">MIME Type</label>
                      <input
                        type="text"
                        value={resource.mimeType}
                        onChange={(e) => updateResource(resource.id, 'mimeType', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., text/plain"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">URI/Path</label>
                      <input
                        type="text"
                        value={resource.uri}
                        onChange={(e) => updateResource(resource.id, 'uri', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., /api/users"
                      />
                    </div>
                  </div>

                  {resource.type === 'static' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Static Content</label>
                      <textarea
                        value={resource.content || ''}
                        onChange={(e) => updateResource(resource.id, 'content', e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Static content for this resource"
                      />
                    </div>
                  )}
                </div>
              ))}

              {resources.length === 0 && (
                <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                  <Database className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">No resources configured yet</p>
                  <button
                    onClick={addResource}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Add Your First Resource
                  </button>
                </div>
              )}
            </div>
          </div>
        );

      case 5: // Review & Generate
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Review & Generate</h2>
              <p className="text-gray-600">Review your configuration and generate the MCP server</p>
            </div>

            {/* Vault References Warning */}
            {hasVaultRefs && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-yellow-800">Vault References Detected</h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      This server uses secrets from the vault. Make sure you have the necessary permissions to access these secrets when running or deploying.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Summary */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuration Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Basic Information</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>Name: {serverName || 'Untitled Server'}</p>
                    <p>Runtime: {runtime}</p>
                    <p>Transport: {transport}</p>
                    <p>Tools: {tools.length}</p>
                    <p>Resources: {resources.length}</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Configuration</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>Environment Variables: {envVars.length}</p>
                    <p>Filesystem Access: {permissions.filesystem ? 'Enabled' : 'Disabled'}</p>
                    <p>Network Access: {permissions.network ? 'Enabled' : 'Disabled'}</p>
                    <p>Subprocess: {permissions.subprocess ? 'Enabled' : 'Disabled'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Code Preview Tabs */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8 px-6">
                  <button className="py-4 px-1 border-b-2 border-blue-500 font-medium text-sm text-blue-600">
                    {runtime === 'typescript' ? 'TypeScript' : 'Python'}
                  </button>
                  <button className="py-4 px-1 border-b-2 border-transparent font-medium text-sm text-gray-500 hover:text-gray-700 hover:border-gray-300">
                    Manifest
                  </button>
                </nav>
              </div>
              <div className="p-6">
                <div className="bg-gray-900 rounded-lg p-4 overflow-auto max-h-96">
                  <pre className="text-green-400 text-sm font-mono">
                    {runtime === 'typescript' ? generateTypeScriptCode() : generatePythonCode()}
                  </pre>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={handleSaveDraft}
                  disabled={isLoading}
                  className="flex items-center px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Draft
                </button>
                <button
                  onClick={() => setShowTestModal(true)}
                  className="flex items-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Test Server
                </button>
                <button
                  onClick={handleExportDxt}
                  className="flex items-center px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export .dxt
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Server className="h-4 w-4 mr-2" />
                  )}
                  Generate Server
                </button>
              </div>
            </div>
          </div>
        );

      case 6: // Test & Deploy
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Test & Deploy</h2>
              <p className="text-gray-600">Test your MCP server locally and deploy to production</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Run Locally (STDIO) */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <Terminal className="h-5 w-5 text-blue-500 mr-2" />
                    <h3 className="text-lg font-semibold text-gray-900">Run Locally (STDIO)</h3>
                  </div>
                  <div className="flex items-center space-x-2">
                    {runStatus === 'running' ? (
                      <button
                        onClick={handleStopServer}
                        className="flex items-center px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                      >
                        <Square className="h-4 w-4 mr-2" />
                        Stop
                      </button>
                    ) : (
                      <button
                        onClick={handleRunServer}
                        className="flex items-center px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Run
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Runtime Command</label>
                    <div className="bg-gray-100 rounded-lg p-3 font-mono text-sm">
                      {runtime === 'typescript' 
                        ? `node dist/${serverName || 'server'}.js`
                        : `python ${serverName || 'server'}.py`
                      }
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">Live Logs</label>
                      <button
                        onClick={() => navigator.clipboard.writeText(logs.join('\n'))}
                        className="text-sm text-blue-600 hover:text-blue-700 flex items-center"
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        Copy
                      </button>
                    </div>
                    <div className="bg-black rounded-lg p-4 h-48 overflow-y-auto font-mono text-sm">
                      {logs.map((log, index) => (
                        <div key={index} className="text-green-400">
                          {log}
                        </div>
                      ))}
                      {runStatus === 'running' && (
                        <div className="text-green-400 animate-pulse">█</div>
                      )}
                    </div>
                  </div>

                  {/* Tool Invocation */}
                  {runStatus === 'running' && tools.length > 0 && (
                    <div className="border-t border-gray-200 pt-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Test Tool Call</h4>
                      <div className="space-y-2">
                        <select
                          value={selectedTool}
                          onChange={(e) => setSelectedTool(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        >
                          <option value="">Select a tool</option>
                          {tools.map((tool) => (
                            <option key={tool.id} value={tool.name}>
                              {tool.name}
                            </option>
                          ))}
                        </select>
                        <textarea
                          value={testArguments}
                          onChange={(e) => setTestArguments(e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                          placeholder='{"param": "value"}'
                        />
                        <button
                          onClick={handleTestTool}
                          disabled={!selectedTool || testLoading}
                          className="w-full flex items-center justify-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
                        >
                          {testLoading ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Invoking...
                            </>
                          ) : (
                            <>
                              <Zap className="h-4 w-4 mr-2" />
                              Invoke Tool
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Deploy as HTTP */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <Globe className="h-5 w-5 text-purple-500 mr-2" />
                    <h3 className="text-lg font-semibold text-gray-900">Deploy as HTTP</h3>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      runStatus === 'deployed' ? 'bg-green-100 text-green-800' :
                      runStatus === 'deploying' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {runStatus === 'deployed' ? 'Running' :
                       runStatus === 'deploying' ? 'Deploying' :
                       'Idle'}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {runStatus !== 'deployed' ? (
                    <button
                      onClick={handleDeploy}
                      disabled={runStatus === 'deploying'}
                      className="w-full flex items-center justify-center px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50"
                    >
                      {runStatus === 'deploying' ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Deploying...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Deploy Server
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Deployment URL</label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={deployUrl}
                            readOnly
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-sm font-mono"
                          />
                          <button
                            onClick={() => window.open(deployUrl, '_blank')}
                            className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => window.open(`${deployUrl}/.well-known/mcp/manifest.json`, '_blank')}
                          className="flex items-center px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                          <FileText className="h-4 w-4 mr-2" />
                          Open Manifest
                        </button>
                        <button
                          onClick={() => {
                            setRunStatus('idle');
                            setDeployUrl('');
                          }}
                          className="flex items-center px-3 py-2 text-sm text-red-600 border border-red-300 rounded-lg hover:bg-red-50"
                        >
                          <Pause className="h-4 w-4 mr-2" />
                          Stop
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Activity Log */}
                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Activity Log</h4>
                    <div className="bg-gray-50 rounded-lg p-3 max-h-32 overflow-y-auto">
                      <div className="space-y-1 text-xs text-gray-600">
                        <div>Server configured for HTTP transport</div>
                        <div>Environment variables validated</div>
                        {runStatus === 'deployed' && (
                          <div className="text-green-600">✓ Deployed successfully</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Test Results */}
            {testResult && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Test Results</h3>
                <div className={`p-3 rounded-lg mb-4 ${testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                  <div className="flex items-center">
                    {testResult.success ? (
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                    ) : (
                      <X className="h-4 w-4 text-red-600 mr-2" />
                    )}
                    <span className={`text-sm font-medium ${testResult.success ? 'text-green-800' : 'text-red-800'}`}>
                      {testResult.success ? 'Tool executed successfully' : 'Tool execution failed'}
                    </span>
                  </div>
                </div>

                {testResult.response && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Response</h4>
                    <div className="bg-gray-900 rounded-lg p-3">
                      <pre className="text-green-400 text-sm font-mono">
                        {JSON.stringify(testResult.response, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return selectedTemplate !== '';
      case 1:
        return serverName.trim() !== '';
      case 2:
        return true;
      case 3:
        return true;
      case 4:
        return true;
      case 5:
        return true;
      case 6:
        return true;
      default:
        return false;
    }
  };

  return (
    <Layout breadcrumbs={breadcrumbs}>
      {/* Progress Header */}
      <div className="mb-6">
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Create MCP Server</h2>
            <div className="text-sm text-gray-500">
              Step {currentStep + 1} of {steps.length}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-gray-500 mb-2">
              <span>Progress</span>
              <span>{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Steps */}
          <nav className="overflow-x-auto">
            <ol className="flex items-center space-x-2 min-w-max">
              {steps.map((step, index) => (
                <li key={step} className="flex items-center">
                  <div className="relative flex items-center">
                    <div className={`
                      flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-300 text-sm
                      ${index < currentStep 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : index === currentStep 
                          ? 'bg-blue-500 border-blue-500 text-white' 
                          : 'bg-white border-gray-300 text-gray-500'
                      }
                    `}>
                      {index < currentStep ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <span>{index + 1}</span>
                      )}
                    </div>
                  </div>

                  <div className="ml-2 min-w-0">
                    <p className={`text-sm font-medium ${
                      index <= currentStep ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {step}
                    </p>
                  </div>

                  {index !== steps.length - 1 && (
                    <div className="flex items-center ml-4 mr-2">
                      <ChevronRight className="h-4 w-4 text-gray-300" />
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>

      {/* Step Content */}
      <div className="mb-6">
        {renderStepContent()}
      </div>

      {/* Navigation Footer */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 flex items-center justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentStep === 0}
          className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        
        <div className="text-sm text-gray-500">
          {currentStep + 1} of {steps.length}
        </div>

        {currentStep === steps.length - 1 ? (
          <button
            onClick={handleGenerate}
            disabled={!canProceed() || isLoading}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Generating...' : 'Finish'}
          </button>
        ) : (
          <button
            onClick={handleNext}
            disabled={!canProceed()}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        )}
      </div>

      {/* Secret Manager Drawer */}
      {showSecretDrawer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-end z-50">
          <div className="bg-white h-full w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center">
                <Lock className="h-5 w-5 text-purple-500 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Secret Vault</h3>
              </div>
              <button
                onClick={() => setShowSecretDrawer(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search secrets..."
                  value={secretSearch}
                  onChange={(e) => setSecretSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div className="space-y-2">
                {filteredSecrets.map((secret) => (
                  <div
                    key={secret.id}
                    onClick={() => insertSecretFromVault(secret.name)}
                    className="p-3 border border-gray-200 rounded-lg hover:bg-purple-50 hover:border-purple-300 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{secret.name}</h4>
                        <p className="text-sm text-gray-500">{secret.description}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          secret.type === 'api_key' ? 'bg-blue-100 text-blue-800' :
                          secret.type === 'token' ? 'bg-green-100 text-green-800' :
                          secret.type === 'password' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {secret.type.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    {secret.lastUsed && (
                      <p className="text-xs text-gray-400 mt-1">Last used: {secret.lastUsed}</p>
                    )}
                  </div>
                ))}
              </div>

              {filteredSecrets.length === 0 && (
                <div className="text-center py-8">
                  <Lock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No secrets found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Test Modal */}
      {showTestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Test MCP Server</h3>
              <button
                onClick={() => setShowTestModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Tool</label>
                <select
                  value={selectedTool}
                  onChange={(e) => setSelectedTool(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Choose a tool to test</option>
                  {tools.map((tool) => (
                    <option key={tool.id} value={tool.name}>
                      {tool.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Arguments (JSON)</label>
                <textarea
                  value={testArguments}
                  onChange={(e) => setTestArguments(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                  placeholder='{"param1": "value1"}'
                />
              </div>

              <button
                onClick={handleTestTool}
                disabled={!selectedTool || testLoading}
                className="w-full flex items-center justify-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
              >
                {testLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Running...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Run Test
                  </>
                )}
              </button>

              {testResult && (
                <div className="mt-4 space-y-4">
                  <div className={`p-3 rounded-lg ${testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                    <div className="flex items-center">
                      {testResult.success ? (
                        <Check className="h-4 w-4 text-green-600 mr-2" />
                      ) : (
                        <X className="h-4 w-4 text-red-600 mr-2" />
                      )}
                      <span className={`text-sm font-medium ${testResult.success ? 'text-green-800' : 'text-red-800'}`}>
                        {testResult.success ? 'Test completed successfully' : 'Test failed'}
                      </span>
                    </div>
                  </div>

                  {testResult.output && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Output</h4>
                      <div className="bg-gray-900 rounded-lg p-3">
                        <pre className="text-green-400 text-sm font-mono">{testResult.output}</pre>
                      </div>
                    </div>
                  )}

                  {testResult.stderr && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Error</h4>
                      <div className="bg-gray-900 rounded-lg p-3">
                        <pre className="text-red-400 text-sm font-mono">{testResult.stderr}</pre>
                      </div>
                    </div>
                  )}

                  {testResult.response && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Response</h4>
                      <div className="bg-gray-900 rounded-lg p-3">
                        <pre className="text-blue-400 text-sm font-mono">
                          {JSON.stringify(testResult.response, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}