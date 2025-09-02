import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import Stepper from '../components/CreateAgent/Stepper';
import TemplateCard from '../components/CreateAgent/TemplateCard';
import ChatInterface from '../components/CreateAgent/ChatInterface';
import { agentService, CreateAgentData } from '../lib/supabase';
import {
  MessageSquare,
  Database,
  Plug,
  Globe,
  Upload,
  Plus,
  Trash2,
  Check,
  X,
  Loader2,
  Network,
  Zap,
  User,
  Mic,
  Bot,
  Send,
  Volume2,
  Settings,
  LayoutDashboard,
  CheckCircle,
  Wrench,
  Play,
  RefreshCw,
  Info,
} from 'lucide-react';

/** ──────────────────────────────────────────────────────────────────────────
 *  Steps (เหมือนเดิมทุกเทมเพลต)
 *  ────────────────────────────────────────────────────────────────────────── */
const steps = [
  'Choose Template',
  'Agent Basics',
  'Template Config',
  'Prompt & Logic',
  'Model & Params',
  'Guardrails',
  'Review & Publish',
  'Chat with Agent',
];

/** ──────────────────────────────────────────────────────────────────────────
 *  Templates (เพิ่ม Custom Agent)
 *  ────────────────────────────────────────────────────────────────────────── */
const templates = [
  {
    id: 'rag',
    title: 'RAG Agent',
    description: 'Retrieval-Augmented Generation for knowledge-based responses',
    icon: Database,
    badges: ['Knowledge Base', 'Document Search', 'Q&A'],
  },
  {
    id: 'mcp',
    title: 'MCP Agent',
    description: 'Model Context Protocol for structured interactions',
    icon: Plug,
    badges: ['Protocol', 'Structured', 'Integration'],
  },
  {
    id: 'openapi',
    title: 'OpenAPI Agent',
    description: 'API-first agent with OpenAPI specification support',
    icon: Globe,
    badges: ['API', 'REST', 'Integration'],
  },
  {
    id: 'custom',
    title: 'Custom Agent',
    description: 'Mix & match tools (MCP, RAG, OpenAPI) in one agent',
    icon: Settings,
    badges: ['Flexible', 'Composable', 'Multi-Tool'],
  },
] as const;

type TemplateId = (typeof templates)[number]['id'];

interface McpConnection {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string;
  status: 'connected' | 'disconnected';
}

/** ──────────────────────────────────────────────────────────────────────────
 *  (เพิ่ม) VoiceInterface modal อย่างง่าย
 *  ────────────────────────────────────────────────────────────────────────── */
function VoiceInterface({
  agent,
  onClose,
}: {
  agent: {
    name: string;
    description?: string;
    template_type: string;
    model: string;
  };
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden">
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-3 rounded-lg">
              <Mic className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">{agent.name}</h3>
              <p className="text-purple-100">Voice Interface • {agent.model}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-white/10 rounded-lg hover:bg-white/20"
          >
            Close
          </button>
        </div>

        <div className="p-8 bg-gradient-to-b from-purple-50 to-white min-h-[420px] flex flex-col items-center justify-center">
          <div className="relative mb-8">
            <button className="w-32 h-32 bg-purple-500 rounded-full flex items-center justify-center shadow-2xl hover:bg-purple-600 transition-all duration-300 hover:scale-105">
              <Mic className="h-12 w-12 text-white" />
            </button>
            <div className="absolute inset-0 rounded-full bg-purple-500 opacity-20 animate-ping"></div>
            <div
              className="absolute inset-2 rounded-full bg-purple-400 opacity-30 animate-ping"
              style={{ animationDelay: '0.5s' }}
            ></div>
          </div>

          <div className="text-center mb-6">
            <h4 className="text-2xl font-semibold text-gray-800 mb-2">
              Ready to Listen
            </h4>
            <p className="text-gray-600">
              Click the microphone to start speaking with your agent
            </p>
          </div>

          <div className="flex items-center space-x-1 mb-8">
            {[...Array(7)].map((_, i) => (
              <div
                key={i}
                className="w-1 bg-purple-400 rounded-full animate-pulse"
                style={{
                  height: `${Math.random() * 40 + 10}px`,
                  animationDelay: `${i * 0.1}s`,
                }}
              ></div>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <button className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center">
              <Volume2 className="h-4 w-4 mr-2" />
              Adjust Volume
            </button>
            <button className="px-6 py-3 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors flex items-center">
              <Settings className="h-4 w-4 mr-2" />
              Voice Settings
            </button>
          </div>

          <p className="text-xs text-gray-500 mt-6 text-center max-w-md">
            This is a preview modal of your voice interface.
          </p>
        </div>
      </div>
    </div>
  );
}

/** ──────────────────────────────────────────────────────────────────────────
 *  Main Component
 *  ────────────────────────────────────────────────────────────────────────── */
export default function CreateAgent() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId | ''>('');
  const [isPublished, setIsPublished] = useState(false);
  const [showChatInterface, setShowChatInterface] = useState(false);
  const [showVoiceInterface, setShowVoiceInterface] = useState(false);

  /** ── Agent basics */
  const [agentName, setAgentName] = useState('');
  const [agentDescription, setAgentDescription] = useState('');
  const [interfaceType, setInterfaceType] = useState<'chat' | 'voice'>('chat');

  /** ── Prompt & Logic */
  const [systemPrompt, setSystemPrompt] = useState('');

  /** ── Model & Params */
  const [selectedModel, setSelectedModel] = useState('gpt-4');
  const [selectedApiKey, setSelectedApiKey] = useState('');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2000);
  const [topP, setTopP] = useState(1.0);
  const [frequencyPenalty, setFrequencyPenalty] = useState(0.0);
  const [presencePenalty, setPresencePenalty] = useState(0.0);

  /** ── Guardrails */
  const [contentFilter, setContentFilter] = useState(true);
  const [rateLimiting, setRateLimiting] = useState(true);
  const [piiDetection, setPiiDetection] = useState(true);
  const [toxicityFilter, setToxicityFilter] = useState(true);
  const [biasDetection, setBiasDetection] = useState(true);
  const [customRules, setCustomRules] = useState('');

  /** ── RAG */
  const [ragKnowledgeBase, setRagKnowledgeBase] = useState('');
  const [ragChunkSize, setRagChunkSize] = useState(1000);
  const [ragOverlap, setRagOverlap] = useState(200);
  const [ragRetrievalMethod, setRagRetrievalMethod] = useState('semantic');
  const [embeddingModel, setEmbeddingModel] = useState(
    'text-embedding-ada-002'
  );
  const [enableCitations, setEnableCitations] = useState(true);
  const [uploadedFiles, setUploadedFiles] = useState<
    Array<{ id: string; name: string; size: string }>
  >([]);

  /** ── MCP basic config (used by MCP & Custom) */
  const [mcpConnections, setMcpConnections] = useState<McpConnection[]>([]);
  const [showMcpForm, setShowMcpForm] = useState(false);
  const [mcpFormData, setMcpFormData] = useState({
    name: '',
    baseUrl: '',
    apiKey: '',
  });

  /** ── MCP advanced test panel */
  const [testingConnection, setTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'failed' | null>(
    null
  );
  const [mcpLogs, setMcpLogs] = useState<string[]>([]);
  const [mcpCapabilities, setMcpCapabilities] = useState<any | null>(null);
  const [mcpTools, setMcpTools] = useState<
    { name: string; description?: string }[]
  >([]);
  const [selectedMcpTool, setSelectedMcpTool] = useState<string>('');
  const [mcpToolParamsJson, setMcpToolParamsJson] = useState<string>('{}');
  const [mcpToolResponse, setMcpToolResponse] = useState<any | null>(null);

  /** ── OpenAPI */
  const [openapiSpecUrl, setOpenapiSpecUrl] = useState('');
  const [openapiAuthType, setOpenapiAuthType] = useState('');
  const [openapiApiKey, setOpenapiApiKey] = useState('');
  const [openapiBaseUrl, setOpenapiBaseUrl] = useState('');

  /** ── API Keys modal */
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [apiKeyFormData, setApiKeyFormData] = useState({
    name: '',
    provider: 'OpenAI' as
      | 'OpenAI'
      | 'Anthropic'
      | 'Google'
      | 'Azure'
      | 'Custom',
    key: '',
  });
  const [apiKeys, setApiKeys] = useState([
    { id: 'openai-prod', name: 'OpenAI Production', provider: 'OpenAI' },
    { id: 'openai-dev', name: 'OpenAI Development', provider: 'OpenAI' },
  ]);

  /** ── Custom Agent: เลือกเปิด/ปิด tool */
  const [customTools, setCustomTools] = useState({
    useMcp: true,
    useRag: true,
    useOpenapi: false,
  });

  const breadcrumbs = [{ name: 'Dashboard' }, { name: 'Create Agent' }];

  const handleNext = () => {
    if (currentStep < steps.length - 1) setCurrentStep((s) => s + 1);
  };
  const handlePrevious = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  };

  /** ────────────────────────────────────────────────────────────────────────
   *  Publish / Draft / UAT
   *  ─────────────────────────────────────────────────────────────────────── */
  const baseTemplate: TemplateId =
    selectedTemplate === 'custom' ? 'custom' : (selectedTemplate as TemplateId);

  const buildAgentData = (
    status: 'active' | 'draft' | 'uat'
  ): CreateAgentData => {
    // รวม config ตาม template ที่เลือก
    const includeMcp =
      baseTemplate === 'mcp' ||
      (baseTemplate === 'custom' && customTools.useMcp);
    const includeRag =
      baseTemplate === 'rag' ||
      (baseTemplate === 'custom' && customTools.useRag);
    const includeOpenapi =
      baseTemplate === 'openapi' ||
      (baseTemplate === 'custom' && customTools.useOpenapi);

    return {
      name: agentName || 'Untitled Agent',
      description: agentDescription,
      template_type: baseTemplate as any,
      model: selectedModel,
      interface_type: interfaceType,
      system_prompt: systemPrompt,
      temperature,
      max_tokens: maxTokens,
      top_p: topP,
      frequency_penalty: frequencyPenalty,
      presence_penalty: presencePenalty,
      guardrails: {
        content_filter: contentFilter,
        pii_detection: piiDetection,
        toxicity_filter: toxicityFilter,
        custom_rules: customRules,
      },
      // MCP
      mcp_config: includeMcp
        ? {
            connections: mcpConnections.map((c) => ({
              name: c.name,
              base_url: c.baseUrl,
              api_key: c.apiKey ? '***' : '',
              status: c.status,
            })),
          }
        : {},
      // OpenAPI
      openapi_config: includeOpenapi
        ? {
            spec_url: openapiSpecUrl,
            auth_type: openapiAuthType,
            api_key: openapiApiKey ? '***' : '',
            base_url: openapiBaseUrl,
          }
        : {},
      // RAG
      rag_config: includeRag
        ? {
            knowledge_base: ragKnowledgeBase,
            chunk_size: ragChunkSize,
            overlap: ragOverlap,
            retrieval_method: ragRetrievalMethod,
          }
        : {},
      status,
    } as CreateAgentData;
  };

  const handlePublish = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const agentData = buildAgentData('active');
      await agentService.createAgent(agentData);
      setCurrentStep(7);
      setIsPublished(true);
    } catch (err) {
      console.error('Error publishing agent:', err);
      setError(err instanceof Error ? err.message : 'Failed to publish agent');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const agentData = buildAgentData('draft');
      const createdAgent = await agentService.createAgent(agentData);
      alert(`Agent "${createdAgent.name}" saved as draft!`);
    } catch (err) {
      console.error('Error saving draft:', err);
      setError(err instanceof Error ? err.message : 'Failed to save draft');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveUAT = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const agentData = buildAgentData('uat');
      await agentService.createAgent(agentData);
      alert(`Agent "${agentName || 'Untitled Agent'}" saved to UAT!`);
    } catch (err) {
      console.error('Error saving to UAT:', err);
      setError(err instanceof Error ? err.message : 'Failed to save to UAT');
    } finally {
      setIsLoading(false);
    }
  };

  /** ────────────────────────────────────────────────────────────────────────
   *  MCP: Connection CRUD + Tests
   *  ─────────────────────────────────────────────────────────────────────── */
  const handleAddMcpConnection = () => {
    setShowMcpForm(true);
    setMcpFormData({ name: '', baseUrl: '', apiKey: '' });
    setTestResult(null);
    setMcpCapabilities(null);
    setMcpTools([]);
    setSelectedMcpTool('');
    setMcpToolResponse(null);
    setMcpLogs([]);
  };

  const handleCancelMcpForm = () => {
    setShowMcpForm(false);
    setMcpFormData({ name: '', baseUrl: '', apiKey: '' });
    setTestResult(null);
  };

  const log = (line: string) =>
    setMcpLogs((l) => [...l, `[${new Date().toLocaleTimeString()}] ${line}`]);

  const withAuthHeaders = (headers: Record<string, string> = {}) => {
    const out: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };
    if (mcpFormData.apiKey)
      out['Authorization'] = `Bearer ${mcpFormData.apiKey}`;
    return out;
  };

  // ทดลอง ping /health
  const handleMcpPing = async () => {
    try {
      setTestingConnection(true);
      setTestResult(null);
      log('Pinging MCP server /health ...');
      const res = await fetch(
        `${mcpFormData.baseUrl.replace(/\/$/, '')}/health`,
        {
          headers: withAuthHeaders(),
        }
      );
      const ok = res.ok;
      const data = await res.json().catch(() => ({}));
      log(`Health response: ${ok ? 'OK' : 'FAILED'} ${JSON.stringify(data)}`);
      setTestResult(ok ? 'success' : 'failed');
    } catch (e: any) {
      log(`Health error: ${e?.message || e}`);
      setTestResult('failed');
    } finally {
      setTestingConnection(false);
    }
  };

  const handleMcpDiscover = async () => {
    try {
      setTestingConnection(true);
      log('Discovering capabilities ...');
      const paths = ['/.well-known/mcp', '/mcp/capabilities', '/capabilities'];
      let found: any = null;
      for (const p of paths) {
        try {
          const r = await fetch(
            `${mcpFormData.baseUrl.replace(/\/$/, '')}${p}`,
            {
              headers: withAuthHeaders(),
            }
          );
          if (r.ok) {
            found = await r.json().catch(() => ({}));
            log(`Capabilities from ${p}: ${JSON.stringify(found)}`);
            break;
          }
        } catch {}
      }
      if (!found) {
        log('Capabilities not found on known paths.');
      }
      setMcpCapabilities(found);
    } catch (e: any) {
      log(`Discover error: ${e?.message || e}`);
    } finally {
      setTestingConnection(false);
    }
  };

  // List tools
  const handleMcpListTools = async () => {
    try {
      setTestingConnection(true);
      log('Listing tools ...');
      const res = await fetch(
        `${mcpFormData.baseUrl.replace(/\/$/, '')}/tools/list`,
        {
          method: 'GET',
          headers: withAuthHeaders(),
        }
      );
      if (!res.ok) {
        log(`List tools failed with status ${res.status}`);
        setMcpTools([]);
        return;
      }
      const data = await res.json().catch(() => ({}));
      const tools = (data?.tools || data || []) as any[];
      const mapped = tools.map((t: any) => ({
        name: t.name || t.id || 'unknown_tool',
        description: t.description,
      }));
      setMcpTools(mapped);
      if (mapped.length && !selectedMcpTool) setSelectedMcpTool(mapped[0].name);
      log(`Tools: ${JSON.stringify(mapped)}`);
    } catch (e: any) {
      log(`List tools error: ${e?.message || e}`);
    } finally {
      setTestingConnection(false);
    }
  };

  // Call tool (POST /tools/call)
  const handleMcpCallTool = async () => {
    try {
      setTestingConnection(true);
      setMcpToolResponse(null);
      log(`Calling tool "${selectedMcpTool}" ...`);
      let params: any = {};
      try {
        params = JSON.parse(mcpToolParamsJson || '{}');
      } catch {
        log('Params JSON invalid. Using {}.');
      }
      const res = await fetch(
        `${mcpFormData.baseUrl.replace(/\/$/, '')}/tools/call`,
        {
          method: 'POST',
          headers: withAuthHeaders(),
          body: JSON.stringify({ tool: selectedMcpTool, params }),
        }
      );
      const data = await res.json().catch(() => ({}));
      setMcpToolResponse(data);
      log(`Tool response: ${JSON.stringify(data)}`);
      setTestResult(res.ok ? 'success' : 'failed');
    } catch (e: any) {
      log(`Call tool error: ${e?.message || e}`);
      setTestResult('failed');
    } finally {
      setTestingConnection(false);
    }
  };

  const handleSaveConnection = () => {
    const newConnection: McpConnection = {
      id: Date.now().toString(),
      name: mcpFormData.name,
      baseUrl: mcpFormData.baseUrl,
      apiKey: mcpFormData.apiKey,
      status: testResult === 'success' ? 'connected' : 'disconnected',
    };
    setMcpConnections((s) => [...s, newConnection]);
    setShowMcpForm(false);
    setMcpFormData({ name: '', baseUrl: '', apiKey: '' });
    setTestResult(null);
  };

  const handleDeleteConnection = (id: string) => {
    setMcpConnections((s) => s.filter((c) => c.id !== id));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;
    const newFiles = Array.from(files).map((file) => ({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
    }));
    setUploadedFiles((u) => [...u, ...newFiles]);
  };

  const handleDeleteFile = (fileId: string) => {
    setUploadedFiles((u) => u.filter((f) => f.id !== fileId));
  };

  const handleSaveApiKey = () => {
    const newApiKey = {
      id: Date.now().toString(),
      name: apiKeyFormData.name,
      provider: apiKeyFormData.provider,
    };
    setApiKeys((s) => [...s, newApiKey]);
    setSelectedApiKey(newApiKey.id);
    setShowApiKeyModal(false);
    setApiKeyFormData({ name: '', provider: 'OpenAI', key: '' });
  };

  const isFormComplete =
    mcpFormData.name && mcpFormData.baseUrl && mcpFormData.apiKey;

  /** ────────────────────────────────────────────────────────────────────────
   *  Step 8 Renderer (Chat/Voice preview ตาม interfaceType)
   *  ─────────────────────────────────────────────────────────────────────── */
  const renderChatWithAgent = () => {
    const agentDisplayName = agentName || 'Your AI Agent';
    const model = selectedModel || 'GPT-4';
    const templateType = (selectedTemplate || 'rag').toString();

    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-8 text-center border border-green-200">
          <div className="bg-green-500 rounded-full p-4 w-20 h-20 mx-auto mb-6 flex items-center justify-center shadow-lg">
            <CheckCircle className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            🎉 Agent Published Successfully!
          </h2>
          <p className="text-lg text-gray-600 mb-2">
            Your agent "{agentDisplayName}" is now live and ready to use!
          </p>
          <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
            <span className="bg-white px-3 py-1 rounded-full border">
              Model: {model}
            </span>
            <span className="bg-white px-3 py-1 rounded-full border">
              Template: {templateType.toUpperCase()}
            </span>
            <span className="bg-white px-3 py-1 rounded-full border">
              Interface: {interfaceType}
            </span>
          </div>
        </div>

        {interfaceType === 'chat' ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg mr-4">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">
                      {agentDisplayName}
                    </h3>
                    <p className="text-blue-100">
                      Chat Interface • {model} • Online
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm">Active</span>
                </div>
              </div>
            </div>

            <div className="p-6 bg-gray-50 min-h-[400px]">
              <div className="space-y-4 mb-6">
                <div className="flex items-start space-x-3">
                  <div className="bg-blue-500 rounded-full p-2 flex-shrink-0">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm max-w-md">
                    <p className="text-gray-800">
                      Hello! I'm {agentDisplayName}. I'm powered by {model} and
                      ready to help you.
                    </p>
                    <p className="text-xs text-gray-500 mt-2">Just now</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 justify-end">
                  <div className="bg-blue-500 rounded-lg p-4 shadow-sm max-w-md text-white">
                    <p>Hello! Can you help me with my question?</p>
                    <p className="text-xs text-blue-100 mt-2">Just now</p>
                  </div>
                  <div className="bg-gray-300 rounded-full p-2 flex-shrink-0">
                    <User className="h-4 w-4 text-gray-600" />
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="bg-blue-500 rounded-full p-2 flex-shrink-0">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm max-w-md">
                    <p className="text-gray-800">
                      Of course! I'd be happy to help you. What specific
                      question do you have?
                    </p>
                    <p className="text-xs text-gray-500 mt-2">Just now</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex space-x-3">
                  <input
                    type="text"
                    placeholder="Type your message here..."
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center">
                    <Send className="h-4 w-4 mr-2" />
                    Send
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  This is a preview of your chat interface. Click "Open Full
                  Interface" to test with real responses.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg mr-4">
                    <Mic className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">
                      {agentDisplayName}
                    </h3>
                    <p className="text-purple-100">
                      Voice Interface • {model} • Ready to Listen
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm">Ready</span>
                </div>
              </div>
            </div>

            <div className="p-8 bg-gradient-to-b from-purple-50 to-white min-h-[400px] flex flex-col items-center justify-center">
              <div className="relative mb-8">
                <button className="w-32 h-32 bg-purple-500 rounded-full flex items-center justify-center shadow-2xl hover:bg-purple-600 transition-all duration-300 hover:scale-105">
                  <Mic className="h-12 w-12 text-white" />
                </button>
                <div className="absolute inset-0 rounded-full bg-purple-500 opacity-20 animate-ping"></div>
                <div
                  className="absolute inset-2 rounded-full bg-purple-400 opacity-30 animate-ping"
                  style={{ animationDelay: '0.5s' }}
                ></div>
              </div>

              <div className="text-center mb-6">
                <h4 className="text-2xl font-semibold text-gray-800 mb-2">
                  Ready to Listen
                </h4>
                <p className="text-gray-600">
                  Click the microphone to start speaking with your agent
                </p>
              </div>

              <div className="flex items-center space-x-1 mb-8">
                {[...Array(7)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1 bg-purple-400 rounded-full animate-pulse"
                    style={{
                      height: `${Math.random() * 40 + 10}px`,
                      animationDelay: `${i * 0.1}s`,
                    }}
                  ></div>
                ))}
              </div>

              <div className="flex items-center space-x-4">
                <button className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center">
                  <Volume2 className="h-4 w-4 mr-2" />
                  Adjust Volume
                </button>
                <button className="px-6 py-3 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors flex items-center">
                  <Settings className="h-4 w-4 mr-2" />
                  Voice Settings
                </button>
              </div>

              <p className="text-xs text-gray-500 mt-6 text-center max-w-md">
                This is a preview of your voice interface. Your agent can
                understand speech and respond with natural voice synthesis.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={() => {
              if (interfaceType === 'chat') setShowChatInterface(true);
              else setShowVoiceInterface(true);
            }}
            className="flex items-center px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shadow-lg"
          >
            {interfaceType === 'chat' ? (
              <MessageSquare className="h-5 w-5 mr-2" />
            ) : (
              <Mic className="h-5 w-5 mr-2" />
            )}
            Open Full {interfaceType === 'chat' ? 'Chat' : 'Voice'} Interface
          </button>
          <button
            onClick={() => (window.location.href = '/dashboard')}
            className="flex items-center px-6 py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <LayoutDashboard className="h-5 w-5 mr-2" />
            Go to Dashboard
          </button>
          <button
            onClick={() => {
              setCurrentStep(0);
              setAgentName('');
              setAgentDescription('');
              setSelectedTemplate('');
              setInterfaceType('chat');
              setSystemPrompt('');
              setSelectedModel('gpt-4');
              setTemperature(0.7);
              setMaxTokens(2000);
              setTopP(1.0);
              setFrequencyPenalty(0.0);
              setPresencePenalty(0.0);
            }}
            className="flex items-center px-6 py-3 text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Another Agent
          </button>
        </div>
      </div>
    );
  };

  /** ── Reusable sections (MCP / RAG / OpenAPI) */

  const McpSettingsPanel = () => (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Network className="h-5 w-5 text-blue-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">
              MCP Connections
            </h3>
          </div>
          <button
            onClick={handleAddMcpConnection}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Add Connection
          </button>
        </div>

        {/* MCP Connection Form + Test Harness */}
        {showMcpForm && (
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">
              Add MCP Connection
            </h4>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Connection Name
                </label>
                <input
                  type="text"
                  value={mcpFormData.name}
                  onChange={(e) =>
                    setMcpFormData({ ...mcpFormData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Prod MCP"
                />
              </div>
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Base URL
                </label>
                <input
                  type="url"
                  value={mcpFormData.baseUrl}
                  onChange={(e) =>
                    setMcpFormData({ ...mcpFormData, baseUrl: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://mcp.example.com"
                />
              </div>
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key
                </label>
                <input
                  type="password"
                  value={mcpFormData.apiKey}
                  onChange={(e) =>
                    setMcpFormData({ ...mcpFormData, apiKey: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter API key"
                />
              </div>
            </div>

            {/* Quick test buttons */}
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <button
                onClick={handleMcpPing}
                disabled={testingConnection || !isFormComplete}
                className="px-3 py-2 bg-gray-900 text-white rounded-lg hover:bg-black disabled:opacity-50 flex items-center"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Ping /health
              </button>
              <button
                onClick={handleMcpDiscover}
                disabled={testingConnection || !isFormComplete}
                className="px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center"
              >
                <Info className="h-4 w-4 mr-2" />
                Discover Capabilities
              </button>
              <button
                onClick={handleMcpListTools}
                disabled={testingConnection || !isFormComplete}
                className="px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center"
              >
                <Wrench className="h-4 w-4 mr-2" />
                List Tools
              </button>
            </div>

            {/* Test result banner */}
            {testResult && (
              <div
                className={`mt-4 p-3 rounded-lg ${
                  testResult === 'success'
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-red-50 border border-red-200'
                }`}
              >
                <div className="flex items-center">
                  {testResult === 'success' ? (
                    <Check className="h-4 w-4 text-green-600 mr-2" />
                  ) : (
                    <X className="h-4 w-4 text-red-600 mr-2" />
                  )}
                  <span
                    className={`text-sm ${
                      testResult === 'success'
                        ? 'text-green-800'
                        : 'text-red-800'
                    }`}
                  >
                    {testResult === 'success'
                      ? 'Connection looks good!'
                      : 'Connection failed. Check URL / key.'}
                  </span>
                </div>
              </div>
            )}

            {/* Capabilities viewer */}
            {mcpCapabilities && (
              <div className="mt-4">
                <h5 className="text-sm font-medium text-gray-900 mb-2">
                  Capabilities
                </h5>
                <pre className="text-xs bg-white border rounded-lg p-3 overflow-auto max-h-40">
                  {JSON.stringify(mcpCapabilities, null, 2)}
                </pre>
              </div>
            )}

            {/* Tool tester */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <h5 className="text-sm font-medium text-gray-900">
                  Tool Call Tester
                </h5>
                <span className="text-xs text-gray-500">
                  {mcpTools.length} tools
                </span>
              </div>
              <div className="grid md:grid-cols-3 gap-3">
                <select
                  value={selectedMcpTool}
                  onChange={(e) => setSelectedMcpTool(e.target.value)}
                  className="px-3 py-2 border rounded-lg"
                >
                  <option value="" disabled>
                    {mcpTools.length ? 'Select tool' : 'No tools yet'}
                  </option>
                  {mcpTools.map((t) => (
                    <option key={t.name} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <div className="md:col-span-2">
                  <textarea
                    value={mcpToolParamsJson}
                    onChange={(e) => setMcpToolParamsJson(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border rounded-lg font-mono text-xs"
                    placeholder='{"query":"hello"}'
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={handleMcpCallTool}
                  disabled={!selectedMcpTool || testingConnection}
                  className="px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 flex items-center"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Run Tool
                </button>
                <button
                  onClick={() => setMcpToolResponse(null)}
                  className="px-3 py-2 border rounded-lg"
                >
                  Clear
                </button>
              </div>
              {mcpToolResponse && (
                <div className="mt-3">
                  <h6 className="text-sm font-medium text-gray-900 mb-1">
                    Response
                  </h6>
                  <pre className="text-xs bg-white border rounded-lg p-3 overflow-auto max-h-56">
                    {JSON.stringify(mcpToolResponse, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            {/* Logs */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <h5 className="text-sm font-medium text-gray-900">Logs</h5>
                <button
                  onClick={() => setMcpLogs([])}
                  className="text-xs underline"
                >
                  clear
                </button>
              </div>
              <pre className="text-xs bg-black text-green-200 rounded-lg p-3 overflow-auto max-h-40">
                {mcpLogs.join('\n') || '—'}
              </pre>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end space-x-3 pt-6">
              <button
                onClick={handleCancelMcpForm}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              {isFormComplete && testResult === 'success' && (
                <button
                  onClick={handleSaveConnection}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Save Connection
                </button>
              )}
            </div>
          </div>
        )}

        {/* Empty / List */}
        {!showMcpForm && mcpConnections.length === 0 && (
          <div className="text-center py-12">
            <Network className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <div className="text-sm text-gray-500 text-center">
              <p>No MCP connections configured yet.</p>
              <p>Click "Add Connection" to get started.</p>
            </div>
          </div>
        )}

        {mcpConnections.length > 0 && !showMcpForm && (
          <div className="space-y-3">
            {mcpConnections.map((connection) => (
              <div
                key={connection.id}
                className="bg-white rounded-lg border border-gray-200 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div
                      className={`h-3 w-3 rounded-full mr-3 ${
                        connection.status === 'connected'
                          ? 'bg-green-500'
                          : 'bg-gray-300'
                      }`}
                    ></div>
                    <div>
                      <h5 className="font-medium text-gray-900">
                        {connection.name}
                      </h5>
                      <p className="text-sm text-gray-500">
                        {connection.baseUrl}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        connection.status === 'connected'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {connection.status}
                    </span>
                    <button
                      onClick={() => handleDeleteConnection(connection.id)}
                      className="text-red-600 hover:text-red-700 p-1 rounded hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Permissions (เหมือนเดิม) */}
      <div className="p-6 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Zap className="h-5 w-5 text-purple-500 mr-2" />
            <h4 className="text-lg font-medium text-gray-900">Routing Rules</h4>
          </div>
          <button className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors">
            Add Rule
          </button>
        </div>
        <div className="text-center py-8">
          <div className="text-sm text-gray-500">
            No routing rules configured yet.
          </div>
        </div>
      </div>

      <div className="p-6 bg-gray-50 border-t border-gray-200">
        <h4 className="text-lg font-medium text-gray-900 mb-4">Permissions</h4>
        <div className="grid grid-cols-2 gap-4 mb-4">
          {[
            { label: 'Read data', defaultChecked: true },
            { label: 'Write data' },
            { label: 'Execute actions', defaultChecked: true },
            { label: 'Access external APIs' },
          ].map((p) => (
            <label key={p.label} className="flex items-center">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                defaultChecked={p.defaultChecked as any}
              />
              <span className="ml-2 text-sm text-gray-700">{p.label}</span>
            </label>
          ))}
        </div>
        <div className="pt-4 border-t border-gray-200">
          <label className="flex items-center">
            <input
              type="checkbox"
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              defaultChecked
            />
            <span className="ml-2 text-sm text-gray-700">Allow sub-agents</span>
          </label>
        </div>
      </div>
    </div>
  );

  const RagSettingsPanel = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        RAG Configuration
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Knowledge Base
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">
              Upload documents or connect to a knowledge base
            </p>
            <label className="mt-2 inline-block px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer">
              Upload Files
              <input
                type="file"
                multiple
                accept=".pdf,.txt,.doc,.docx,.md"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
          {uploadedFiles.length > 0 && (
            <div className="mt-4 space-y-2">
              <h4 className="text-sm font-medium text-gray-700">
                Uploaded Files:
              </h4>
              {uploadedFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center">
                    <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                      <Upload className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-500">{file.size}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteFile(file.id)}
                    className="text-red-600 hover:text-red-700 p-1 rounded hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Chunk Size: {ragChunkSize} tokens
            </label>
            <input
              type="range"
              min={200}
              max={2000}
              step={100}
              value={ragChunkSize}
              onChange={(e) => setRagChunkSize(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Small (200)</span>
              <span>Large (2000)</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Embedding Model
            </label>
            <select
              value={embeddingModel}
              onChange={(e) => setEmbeddingModel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="text-embedding-ada-002">OpenAI Ada v2</option>
              <option value="text-embedding-3-small">
                OpenAI Embedding v3 Small
              </option>
              <option value="text-embedding-3-large">
                OpenAI Embedding v3 Large
              </option>
              <option value="sentence-transformers">
                Sentence Transformers
              </option>
              <option value="cohere-embed">Cohere Embed</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search Settings
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Max Results
              </label>
              <input
                type="number"
                defaultValue={5}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Similarity Threshold
              </label>
              <input
                type="number"
                step="0.1"
                defaultValue={0.7}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h4 className="text-sm font-medium text-gray-900">
              Enable Citations
            </h4>
            <p className="text-xs text-gray-500">
              Include source references in responses
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={enableCitations}
              onChange={(e) => setEnableCitations(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:h-5 after:w-5 after:rounded-full after:transition-all peer-checked:after:translate-x-full"></div>
          </label>
        </div>
      </div>
    </div>
  );

  const OpenApiSettingsPanel = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        OpenAPI Configuration
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            API Endpoint
          </label>
          <input
            value={openapiBaseUrl}
            onChange={(e) => setOpenapiBaseUrl(e.target.value)}
            type="url"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://api.example.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            OpenAPI Schema URL
          </label>
          <input
            value={openapiSpecUrl}
            onChange={(e) => setOpenapiSpecUrl(e.target.value)}
            type="url"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://api.example.com/openapi.json"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Authentication
          </label>
          <select
            value={openapiAuthType}
            onChange={(e) => setOpenapiAuthType(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">None</option>
            <option value="api_key">API Key</option>
            <option value="bearer">Bearer Token</option>
            <option value="oauth2">OAuth 2.0</option>
          </select>
        </div>
        {openapiAuthType && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Credential
            </label>
            <input
              value={openapiApiKey}
              onChange={(e) => setOpenapiApiKey(e.target.value)}
              type="password"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter credential"
            />
          </div>
        )}
      </div>
    </div>
  );

  /** ── Template Settings (Step 3) */
  const TemplateSettingsStep = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Template Settings
        </h2>
        <p className="text-gray-600">
          Configure template-specific settings and integrations
        </p>
      </div>

      {/* MCP Agent */}
      {selectedTemplate === 'mcp' && <McpSettingsPanel />}

      {/* RAG Agent */}
      {selectedTemplate === 'rag' && <RagSettingsPanel />}

      {/* OpenAPI Agent */}
      {selectedTemplate === 'openapi' && <OpenApiSettingsPanel />}

      {/* Custom Agent: เปิดให้เลือก tool ได้ทุกตัว */}
      {selectedTemplate === 'custom' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Select Tools
            </h3>
            <div className="grid md:grid-cols-3 gap-3">
              {[
                {
                  key: 'useMcp',
                  title: 'MCP',
                  desc: 'Model Context Protocol tools',
                },
                { key: 'useRag', title: 'RAG', desc: 'Knowledge retrieval' },
                {
                  key: 'useOpenapi',
                  title: 'OpenAPI',
                  desc: 'External REST APIs',
                },
              ].map(({ key, title, desc }) => (
                <label
                  key={key}
                  className="flex items-center p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    className="mr-3"
                    checked={(customTools as any)[key]}
                    onChange={(e) =>
                      setCustomTools((t) => ({ ...t, [key]: e.target.checked }))
                    }
                  />
                  <div>
                    <div className="font-medium">{title}</div>
                    <div className="text-xs text-gray-500">{desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {customTools.useMcp && <McpSettingsPanel />}
          {customTools.useRag && <RagSettingsPanel />}
          {customTools.useOpenapi && <OpenApiSettingsPanel />}
        </div>
      )}
    </div>
  );

  /** ── Step switcher */
  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Choose Your Agent Template
              </h2>
              <p className="text-gray-600">
                Select the type of agent that best fits your use case
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {templates.map((template) => (
                <TemplateCard
                  key={template.id}
                  title={template.title}
                  description={template.description}
                  icon={template.icon}
                  badges={template.badges}
                  selected={selectedTemplate === template.id}
                  onClick={() => setSelectedTemplate(template.id)}
                />
              ))}
            </div>
          </div>
        );
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Agent Basics
              </h2>
              <p className="text-gray-600">
                Set up basic information for your agent
              </p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Agent Name
                </label>
                <input
                  type="text"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Customer Support Assistant"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={agentDescription}
                  onChange={(e) => setAgentDescription(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe what your agent does..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interface Type
                </label>
                <div className="flex space-x-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="chat"
                      checked={interfaceType === 'chat'}
                      onChange={(e) => setInterfaceType(e.target.value as any)}
                      className="mr-2"
                    />
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Chat Interface
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="voice"
                      checked={interfaceType === 'voice'}
                      onChange={(e) => setInterfaceType(e.target.value as any)}
                      className="mr-2"
                    />
                    Voice Interface
                  </label>
                </div>
              </div>
            </div>
          </div>
        );
      case 2:
        return <TemplateSettingsStep />;
      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Agent Behavior
              </h2>
              <p className="text-gray-600">
                Define how your agent should behave and respond
              </p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  System Prompt
                </label>
                <textarea
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                  placeholder="You are a helpful assistant that..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Personality Traits
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    'Professional',
                    'Friendly',
                    'Concise',
                    'Detailed',
                    'Empathetic',
                    'Technical',
                  ].map((trait) => (
                    <label key={trait} className="flex items-center">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        {trait}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Response Style
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option>Conversational</option>
                  <option>Formal</option>
                  <option>Casual</option>
                  <option>Technical</option>
                </select>
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Model Selection
              </h2>
              <p className="text-gray-600">
                Choose the AI model and configure parameters
              </p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  AI Model
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="gpt-4">GPT-4</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                  <option value="claude-3">Claude 3</option>
                  <option value="gemini-pro">Gemini Pro</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key
                </label>
                <div className="flex space-x-2">
                  <select
                    value={selectedApiKey}
                    onChange={(e) => setSelectedApiKey(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select API Key</option>
                    <option value="openai-prod">OpenAI Production</option>
                    <option value="openai-dev">OpenAI Development</option>
                  </select>
                  <button
                    onClick={() => setShowApiKeyModal(true)}
                    className="px-4 py-2 text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Temperature: {temperature}
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.1}
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Focused</span>
                    <span>Creative</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Tokens: {maxTokens}
                  </label>
                  <input
                    type="range"
                    min={100}
                    max={4000}
                    step={100}
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Short</span>
                    <span>Long</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Safety & Guardrails
              </h2>
              <p className="text-gray-600">
                Configure safety measures and content filtering
              </p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Content Filtering
                </h3>
                <div className="space-y-3">
                  {[
                    'Harmful Content',
                    'Personal Information',
                    'Inappropriate Language',
                    'Spam Detection',
                  ].map((filter) => (
                    <label
                      key={filter}
                      className="flex items-center justify-between"
                    >
                      <span className="text-sm text-gray-700">{filter}</span>
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        defaultChecked
                      />
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Rate Limiting
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Requests per minute
                    </label>
                    <input
                      type="number"
                      defaultValue={60}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tokens per hour
                    </label>
                    <input
                      type="number"
                      defaultValue={10000}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Blocked Topics
                </h3>
                <textarea
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter topics to block (one per line)"
                />
              </div>
            </div>
          </div>
        );
      case 6:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Review & Publish
              </h2>
              <p className="text-gray-600">
                Final review of your agent configuration
              </p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">
                Configuration Summary
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      Basic Information
                    </h4>
                    <div className="mt-2 space-y-1 text-sm text-gray-600">
                      <p>Name: {agentName || 'Untitled Agent'}</p>
                      <p>
                        Template: {selectedTemplate?.toUpperCase() || 'None'}
                      </p>
                      <p>Interface: {interfaceType}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">
                      Model Configuration
                    </h4>
                    <div className="mt-2 space-y-1 text-sm text-gray-600">
                      <p>Model: {selectedModel}</p>
                      <p>Temperature: {temperature}</p>
                      <p>Max Tokens: {maxTokens}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      Template Settings
                    </h4>
                    <div className="mt-2 text-sm text-gray-600">
                      {selectedTemplate === 'mcp' && (
                        <p>
                          MCP Connections: {mcpConnections.length} configured
                        </p>
                      )}
                      {selectedTemplate === 'rag' && (
                        <p>Knowledge base configured</p>
                      )}
                      {selectedTemplate === 'openapi' && (
                        <p>OpenAPI integration configured</p>
                      )}
                      {selectedTemplate === 'custom' && (
                        <>
                          <p>
                            Tools enabled:{' '}
                            {[
                              customTools.useMcp && 'MCP',
                              customTools.useRag && 'RAG',
                              customTools.useOpenapi && 'OpenAPI',
                            ]
                              .filter(Boolean)
                              .join(', ') || 'None'}
                          </p>
                          {customTools.useMcp && (
                            <p className="mt-1">
                              MCP Connections: {mcpConnections.length}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Safety</h4>
                    <div className="mt-2 text-sm text-gray-600">
                      <p>Content filtering enabled</p>
                      <p>Rate limiting configured</p>
                    </div>
                  </div>
                </div>
              </div>

              {error && (
                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              {/* ✅ เพิ่มปุ่ม Save to UAT ที่ Step 6 */}
              <div className="flex items-center justify-between mt-8">
                <button
                  onClick={handleSaveDraft}
                  disabled={isLoading}
                  className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Save as Draft
                </button>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleSaveUAT}
                    disabled={isLoading}
                    className="px-6 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors disabled:opacity-50"
                  >
                    Save to UAT
                  </button>

                  <button
                    onClick={handlePublish}
                    disabled={isLoading}
                    className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Publishing...
                      </>
                    ) : (
                      'Publish Agent'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      case 7:
        return renderChatWithAgent();
      default:
        return null;
    }
  };

  return (
    <Layout breadcrumbs={breadcrumbs} showPublishButton={currentStep === 6}>
      <Stepper currentStep={currentStep} steps={steps} />
      {renderStepContent()}

      {currentStep < 6 && (
        <div className="flex items-center justify-between mt-8">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Back
          </button>
          <button
            onClick={handleNext}
            disabled={currentStep === steps.length - 1}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}

      {/* API Key Modal */}
      {showApiKeyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Add API Key
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveApiKey();
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={apiKeyFormData.name}
                  onChange={(e) =>
                    setApiKeyFormData({
                      ...apiKeyFormData,
                      name: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Production OpenAI"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Provider
                </label>
                <select
                  value={apiKeyFormData.provider}
                  onChange={(e) =>
                    setApiKeyFormData({
                      ...apiKeyFormData,
                      provider: e.target.value as any,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="OpenAI">OpenAI</option>
                  <option value="Anthropic">Anthropic</option>
                  <option value="Google">Google</option>
                  <option value="Azure">Azure</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key
                </label>
                <input
                  type="password"
                  value={apiKeyFormData.key}
                  onChange={(e) =>
                    setApiKeyFormData({
                      ...apiKeyFormData,
                      key: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your API key"
                  required
                />
              </div>
              <div className="flex items-center justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowApiKeyModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Add API Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Chat modal */}
      {showChatInterface && (
        <ChatInterface
          agent={{
            name: agentName || 'Your AI Agent',
            description: agentDescription,
            template_type: selectedTemplate || 'rag',
            model: selectedModel,
          }}
          onClose={() => setShowChatInterface(false)}
        />
      )}
    </Layout>
  );
}
