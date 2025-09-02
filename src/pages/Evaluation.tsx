// src/pages/Evaluation.tsx
import React, { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout/Layout';
import {
  Play,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Users,
  Target,
  Upload,
  Download,
  Trash2,
  Notebook,
  Layers,
  Loader2,
  BarChart2,
  PieChart,
  X,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

type PromptVersion = {
  id: string;
  label: string;
  prompt: string;
  createdAt: string;
};
type AgentPromptConfig = {
  currentVersionId: string;
  versions: PromptVersion[];
};

type DatasetItem = {
  id: string;
  name: string;
  description?: string;
  format: 'json' | 'csv' | 'yaml' | 'jsonl';
  size: number; // bytes
  recordsEstimate: number;
  uploadedAt: string; // ISO
  fileName: string;
};

const evaluationTabs = [
  { id: 'conversation', name: 'Multi-turn Conversation', icon: Users },
  { id: 'single', name: 'Single-turn Eval', icon: Target },
  { id: 'dataset', name: 'Dataset Management', icon: FileText },
];

const testResults = [
  {
    id: 1,
    name: 'Customer Support Accuracy',
    type: 'Multi-turn',
    status: 'Passed',
    score: '94.2%',
    date: '2024-01-15',
    agent: 'Customer Support AI',
  },
  {
    id: 2,
    name: 'Sales Lead Qualification',
    type: 'Single-turn',
    status: 'Failed',
    score: '78.1%',
    date: '2024-01-15',
    agent: 'Sales Assistant',
  },
  {
    id: 3,
    name: 'Documentation Retrieval',
    type: 'RAG Test',
    status: 'Passed',
    score: '91.7%',
    date: '2024-01-14',
    agent: 'Documentation Helper',
  },
  {
    id: 4,
    name: 'Guardrail Compliance',
    type: 'Safety Test',
    status: 'Passed',
    score: '98.9%',
    date: '2024-01-14',
    agent: 'All Agents',
  },
];

const sampleYamlFiles = [
  { name: 'multi-turn-conversation.yaml', type: 'Multi-turn Conversation' },
  { name: 'single-turn-evaluation.yaml', type: 'Single-turn Evaluation' },
];

/** Mock: แหล่งข้อมูล Prompt เวอร์ชันของแต่ละ Agent */
const AGENT_PROMPTS: Record<string, AgentPromptConfig> = {
  'Customer Support AI': {
    currentVersionId: 'cs-v3',
    versions: [
      {
        id: 'cs-v1',
        label: 'v1 · 2024-06-01',
        createdAt: '2024-06-01',
        prompt:
          'You are Customer Support AI. Answer with empathy. Collect order number when relevant. Escalate billing disputes.',
      },
      {
        id: 'cs-v2',
        label: 'v2 · 2024-08-10',
        createdAt: '2024-08-10',
        prompt:
          'You are Customer Support AI. Use step-by-step troubleshooting. Offer links to help articles. Ask one question per turn.',
      },
      {
        id: 'cs-v3',
        label: 'v3 · 2024-12-20 (Current)',
        createdAt: '2024-12-20',
        prompt:
          'You are Customer Support AI. Prioritize safety/guardrails. Verify account ownership before sensitive actions. Summarize resolution.',
      },
    ],
  },
  'Sales Assistant': {
    currentVersionId: 'sa-v2',
    versions: [
      {
        id: 'sa-v1',
        label: 'v1 · 2024-05-03',
        createdAt: '2024-05-03',
        prompt:
          'You are Sales Assistant. Qualify leads with BANT. Keep responses under 120 words.',
      },
      {
        id: 'sa-v2',
        label: 'v2 · 2024-10-14 (Current)',
        createdAt: '2024-10-14',
        prompt:
          'You are Sales Assistant. Use SPICED framework. Always suggest next step and schedule follow-up.',
      },
    ],
  },
  'Documentation Helper': {
    currentVersionId: 'doc-v1',
    versions: [
      {
        id: 'doc-v1',
        label: 'v1 · 2024-07-22 (Current)',
        createdAt: '2024-07-22',
        prompt:
          'You are Documentation Helper. Retrieve authoritative snippets with citations. Prefer concise bullet points.',
      },
    ],
  },
};

/** รายชื่อโมเดลสำหรับการ Eval */
const EVAL_MODELS = [
  'gpt-4.1-mini',
  'gpt-4o',
  'gpt-4.1',
  'gpt-5.1',
  'o3-mini',
  'o4-mini',
];

const DATASET_STORE_KEY = 'evaluation.datasets.v1';

export default function Evaluation() {
  const [activeTab, setActiveTab] = useState<
    'conversation' | 'single' | 'dataset'
  >('conversation');
  const [isRunningTest, setIsRunningTest] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [currentReport, setCurrentReport] = useState<any>(null);

  /** Multi-turn */
  const [multiTurnConfig, setMultiTurnConfig] = useState({
    agent: 'Customer Support AI',
    promptVersionId: AGENT_PROMPTS['Customer Support AI'].currentVersionId,
    promptText:
      AGENT_PROMPTS['Customer Support AI'].versions.find(
        (v) => v.id === AGENT_PROMPTS['Customer Support AI'].currentVersionId
      )?.prompt || '',
    evalModel: EVAL_MODELS[0],
    testAccuracy: true,
    testRelevance: true,
    testTone: false,
    yamlFile: null as File | null,
  });

  /** Single-turn */
  const [singleTurnConfig, setSingleTurnConfig] = useState({
    agent: 'Sales Assistant',
    promptVersionId: AGENT_PROMPTS['Sales Assistant'].currentVersionId,
    promptText:
      AGENT_PROMPTS['Sales Assistant'].versions.find(
        (v) => v.id === AGENT_PROMPTS['Sales Assistant'].currentVersionId
      )?.prompt || '',
    evalModel: EVAL_MODELS[0],
    testType: 'accuracy',
    batchSize: 10,
    timeout: 30,
    yamlFile: null as File | null,
  });

  /** Dataset form + list */
  const [datasetConfig, setDatasetConfig] = useState({
    datasetName: '',
    description: '',
    format: 'json',
    size: 0,
    uploadedFile: null as File | null,
  });
  const [datasets, setDatasets] = useState<DatasetItem[]>([]);
  const [datasetSearch, setDatasetSearch] = useState('');

  // โหลด/บันทึก datasets ใน localStorage (mock persistence)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DATASET_STORE_KEY);
      if (raw) {
        setDatasets(JSON.parse(raw));
      } else {
        // seed เล็กน้อย (ครั้งแรก)
        const seed: DatasetItem[] = [
          {
            id: crypto.randomUUID(),
            name: 'Customer Support Training Dataset',
            description: 'Sample conversations for training support agent',
            format: 'json',
            size: 15360,
            recordsEstimate: 150,
            uploadedAt: new Date().toISOString(),
            fileName: 'customer_support_training.json',
          },
        ];
        setDatasets(seed);
        localStorage.setItem(DATASET_STORE_KEY, JSON.stringify(seed));
      }
    } catch {
      // ignore
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(DATASET_STORE_KEY, JSON.stringify(datasets));
    } catch {
      // ignore
    }
  }, [datasets]);

  const breadcrumbs = useMemo(
    () => [{ name: 'Dashboard' }, { name: 'Evaluation' }],
    []
  );

  /** ---------- Helpers ---------- */
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Passed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'Failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Passed':
        return 'bg-green-100 text-green-800';
      case 'Failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const handleFileUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    configType: 'multiTurn' | 'singleTurn'
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (configType === 'multiTurn') {
      setMultiTurnConfig((prev) => ({ ...prev, yamlFile: file }));
    } else {
      setSingleTurnConfig((prev) => ({ ...prev, yamlFile: file }));
    }
  };

  const downloadSampleYaml = (fileName: string) => {
    let content = '';
    if (fileName === 'multi-turn-conversation.yaml') {
      content = `# Multi-turn Conversation Evaluation Template
name: "Customer Support Multi-turn Test"
description: "Evaluate multi-turn conversation capabilities"
# Scenarios and turns can be defined in file. UI will not override with scenario/turns anymore.

scenarios:
  - name: "Product Return Request"
    turns:
      - user: "I want to return a product I bought last week"
        expected_intent: "return_request"
        expected_entities: ["product", "timeframe"]
      - user: "It's a laptop, order number ABC123"
        expected_intent: "provide_details"
        expected_entities: ["product_type", "order_number"]
      - user: "Yes, I have the receipt"
        expected_intent: "confirm_receipt"
        expected_response_type: "return_instructions"

evaluation_criteria:
  - accuracy: 0.8
  - relevance: 0.9
  - tone: "professional"
  - response_time: 2000 # ms
`;
    } else if (fileName === 'single-turn-evaluation.yaml') {
      content = `# Single-turn Evaluation Template
name: "Single Turn Accuracy Test"
description: "Evaluate single-turn response accuracy"

test_cases:
  - input: "What are your business hours?"
    expected_output: "Our business hours are Monday to Friday, 9 AM to 6 PM"
    evaluation_type: "exact_match"

  - input: "How do I reset my password?"
    expected_output: "password reset instructions"
    evaluation_type: "semantic_similarity"
    threshold: 0.8
`;
    }

    const blob = new Blob([content], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadSampleDataset = (format: string) => {
    let content = '';
    let fileName = '';
    let mimeType = '';

    switch (format) {
      case 'json':
        fileName = 'sample-dataset.json';
        mimeType = 'application/json';
        content = JSON.stringify(
          {
            dataset_info: {
              name: 'Customer Support Training Dataset',
              description:
                'Sample conversations for training customer support agents',
              version: '1.0',
              created_date: '2024-01-15',
            },
            conversations: [
              {
                id: 'conv_001',
                user_input: 'I need help with my order',
                agent_response:
                  "I'd be happy to help you with your order. Could you please provide your order number?",
                intent: 'order_inquiry',
                entities: ['order'],
                sentiment: 'neutral',
                satisfaction_score: 4.5,
              },
            ],
          },
          null,
          2
        );
        break;
      case 'csv':
        fileName = 'sample-dataset.csv';
        mimeType = 'text/csv';
        content =
          'id,user_input,agent_response,intent,entities,sentiment,satisfaction_score\n' +
          'conv_001,"I need help with my order","I\'d be happy to help you with your order. Could you please provide your order number?",order_inquiry,"order",neutral,4.5';
        break;
      case 'yaml':
        fileName = 'sample-dataset.yaml';
        mimeType = 'text/yaml';
        content = `dataset_info:
  name: "Customer Support Training Dataset"
  description: "Sample conversations for training customer support agents"
  version: "1.0"
  created_date: "2024-01-15"
conversations:
  - id: "conv_001"
    user_input: "I need help with my order"
    agent_response: "I'd be happy to help you with your order. Could you please provide your order number?"
    intent: "order_inquiry"
    entities: ["order"]
    sentiment: "neutral"
    satisfaction_score: 4.5
`;
        break;
      case 'jsonl':
        fileName = 'sample-dataset.jsonl';
        mimeType = 'application/jsonl';
        content =
          '{"id":"conv_001","user_input":"I need help with my order","agent_response":"I\'d be happy to help you with your order. Could you please provide your order number?","intent":"order_inquiry","entities":["order"],"sentiment":"neutral","satisfaction_score":4.5}\n';
        break;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDatasetUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }
    const allowed = ['.json', '.csv', '.yaml', '.yml', '.jsonl'];
    const ext = '.' + (file.name.split('.').pop() || '').toLowerCase();
    if (!allowed.includes(ext)) {
      alert('Please upload a valid file type: JSON, CSV, YAML, or JSONL');
      return;
    }
    setDatasetConfig((prev) => ({
      ...prev,
      uploadedFile: file,
      size: file.size,
      format:
        ext === '.json'
          ? 'json'
          : ext === '.csv'
          ? 'csv'
          : ext === '.jsonl'
          ? 'jsonl'
          : 'yaml',
    }));
  };

  const saveDataset = () => {
    if (!datasetConfig.uploadedFile || !datasetConfig.datasetName) return;
    const f = datasetConfig.uploadedFile;
    const item: DatasetItem = {
      id: crypto.randomUUID(),
      name: datasetConfig.datasetName,
      description: datasetConfig.description,
      format: datasetConfig.format as DatasetItem['format'],
      size: f.size,
      recordsEstimate: Math.max(1, Math.floor(f.size / 100)),
      uploadedAt: new Date().toISOString(),
      fileName: f.name,
    };
    setDatasets((prev) => [item, ...prev]);
    // reset form
    setDatasetConfig({
      datasetName: '',
      description: '',
      format: 'json',
      size: 0,
      uploadedFile: null,
    });
    alert('Dataset saved.');
  };

  const deleteDataset = (id: string) => {
    const tgt = datasets.find((d) => d.id === id);
    const ok = window.confirm(`ลบ dataset "${tgt?.name}" ?`);
    if (!ok) return;
    setDatasets((prev) => prev.filter((d) => d.id !== id));
  };

  const handleRunTest = (testType: string) => {
    setIsRunningTest(true);
    setShowReport(false);
    setTimeout(() => {
      const report = generateMockReport(testType);
      setCurrentReport(report);
      setShowReport(true);
      setIsRunningTest(false);
    }, 1200);
  };

  const generateMockReport = (testType: string) => {
    const baseReport = {
      testType,
      timestamp: new Date().toISOString(),
      duration: Math.floor(Math.random() * 300) + 60,
      totalTests: Math.floor(Math.random() * 50) + 20,
      passedTests: 0,
      failedTests: 0,
      accuracy: 0,
      averageLatency: Math.floor(Math.random() * 200) + 100,
      details: [] as any[],
    };

    baseReport.passedTests = Math.floor(
      baseReport.totalTests * (0.7 + Math.random() * 0.25)
    );
    baseReport.failedTests = baseReport.totalTests - baseReport.passedTests;
    baseReport.accuracy =
      Math.round((baseReport.passedTests / baseReport.totalTests) * 100 * 100) /
      100;

    switch (testType) {
      case 'Multi-turn Conversation':
        baseReport.details = [
          { metric: 'Intent Recognition', score: 94.2, status: 'Pass' },
          { metric: 'Context Retention', score: 87.5, status: 'Pass' },
          { metric: 'Response Relevance', score: 91.8, status: 'Pass' },
          { metric: 'Conversation Flow', score: 89.3, status: 'Pass' },
          { metric: 'Error Handling', score: 76.4, status: 'Warning' },
        ];
        break;
      case 'Single-turn Evaluation':
        baseReport.details = [
          { metric: 'Accuracy Score', score: 92.1, status: 'Pass' },
          { metric: 'Response Time', score: 95.7, status: 'Pass' },
          { metric: 'Semantic Similarity', score: 88.9, status: 'Pass' },
          { metric: 'Keyword Matching', score: 84.2, status: 'Pass' },
          { metric: 'Sentiment Analysis', score: 90.5, status: 'Pass' },
        ];
        break;
      default:
        baseReport.details = [
          {
            metric: 'Overall Score',
            score: baseReport.accuracy,
            status: 'Pass',
            unit: '%',
          },
        ];
    }
    return baseReport;
  };

  const downloadExcelReport = () => {
    if (!currentReport) return;
    const wb = XLSX.utils.book_new();
    const mins = Math.floor(currentReport.duration / 60);
    const secs = currentReport.duration % 60;

    const summaryData: any[] = [
      ['Test Report Summary', ''],
      ['Test Type', currentReport.testType],
      ['Date & Time', new Date(currentReport.timestamp).toLocaleString()],
      ['Duration', `${mins}m ${secs}s`],
      ['Total Tests', currentReport.totalTests],
      ['Passed Tests', currentReport.passedTests],
      ['Failed Tests', currentReport.failedTests],
      ['Overall Accuracy', `${currentReport.accuracy}%`],
      ['Average Latency', `${currentReport.averageLatency}ms`],
      [''],
      ['Detailed Metrics', ''],
      ['Metric', 'Score', 'Status', 'Unit'],
    ];
    currentReport.details.forEach((d: any) =>
      summaryData.push([d.metric, d.score, d.status, d.unit || '%'])
    );
    const sheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, sheet, 'Summary');
    const fileName = `evaluation-report-${currentReport.testType
      .toLowerCase()
      .replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const downloadPDFReport = () => {
    if (!currentReport) return;
    const doc = new jsPDF();
    const mins = Math.floor(currentReport.duration / 60);
    const secs = currentReport.duration % 60;

    doc.setFontSize(20);
    doc.text('Evaluation Report', 20, 20);
    doc.setFontSize(12);
    doc.text(`Test Type: ${currentReport.testType}`, 20, 35);
    doc.text(
      `Date: ${new Date(currentReport.timestamp).toLocaleString()}`,
      20,
      45
    );
    doc.text(`Duration: ${mins}m ${secs}s`, 20, 55);

    const summaryRows = [
      ['Metric', 'Value'],
      ['Total Tests', String(currentReport.totalTests)],
      ['Passed Tests', String(currentReport.passedTests)],
      ['Failed Tests', String(currentReport.failedTests)],
      ['Overall Accuracy', `${currentReport.accuracy}%`],
      ['Average Latency', `${currentReport.averageLatency}ms`],
    ];
    (doc as any).autoTable({
      head: [summaryRows[0]],
      body: summaryRows.slice(1),
      startY: 70,
      theme: 'grid',
    });

    const details = currentReport.details.map((d: any) => [
      d.metric,
      `${d.score}${d.unit || '%'}`,
      d.status,
    ]);
    // @ts-ignore
    const lastY = (doc as any).lastAutoTable?.finalY || 90;
    (doc as any).autoTable({
      head: [['Metric', 'Score', 'Status']],
      body: details,
      startY: lastY + 20,
      theme: 'grid',
    });

    const fileName = `evaluation-report-${currentReport.testType
      .toLowerCase()
      .replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  };

  /** เมื่อเปลี่ยน Agent/Prompt/Model */
  const onChangeMultiAgent = (agentName: string) => {
    const cfg = AGENT_PROMPTS[agentName];
    const versionId = cfg.currentVersionId;
    const pv = cfg.versions.find((v) => v.id === versionId)!;
    setMultiTurnConfig((prev) => ({
      ...prev,
      agent: agentName,
      promptVersionId: versionId,
      promptText: pv.prompt,
    }));
  };
  const onChangeMultiPromptVersion = (versionId: string) => {
    const pv = AGENT_PROMPTS[multiTurnConfig.agent].versions.find(
      (v) => v.id === versionId
    )!;
    setMultiTurnConfig((prev) => ({
      ...prev,
      promptVersionId: versionId,
      promptText: pv.prompt,
    }));
  };
  const onChangeSingleAgent = (agentName: string) => {
    const cfg = AGENT_PROMPTS[agentName];
    const versionId = cfg.currentVersionId;
    const pv = cfg.versions.find((v) => v.id === versionId)!;
    setSingleTurnConfig((prev) => ({
      ...prev,
      agent: agentName,
      promptVersionId: versionId,
      promptText: pv.prompt,
    }));
  };
  const onChangeSinglePromptVersion = (versionId: string) => {
    const pv = AGENT_PROMPTS[singleTurnConfig.agent].versions.find(
      (v) => v.id === versionId
    )!;
    setSingleTurnConfig((prev) => ({
      ...prev,
      promptVersionId: versionId,
      promptText: pv.prompt,
    }));
  };

  const filteredDatasets = datasets.filter((d) => {
    const q = datasetSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      (d.description || '').toLowerCase().includes(q) ||
      d.format.toLowerCase().includes(q)
    );
  });

  /** ---------- UI ---------- */
  return (
    <Layout breadcrumbs={breadcrumbs}>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Evaluation Suite
            </h1>
            <p className="text-gray-600">
              Test and validate agent performance across multiple dimensions
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Last Test</p>
              <p className="text-lg font-semibold text-gray-900">
                Jan 15, 2024
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Overall Pass Rate</p>
              <p className="text-lg font-semibold text-green-600">91.2%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Global running banner */}
      {isRunningTest && (
        <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 flex items-center">
          <Loader2 className="h-5 w-5 mr-3 animate-spin text-blue-600" />
          <div>
            <p className="text-sm font-medium text-blue-900">
              Running evaluation…
            </p>
            <p className="text-xs text-blue-700">
              Generating mock report based on selected configuration
            </p>
          </div>
        </div>
      )}

      {/* Evaluation Tabs */}
      <div className="mb-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {evaluationTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Multi-turn Conversation */}
          {activeTab === 'conversation' && (
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Multi-turn Conversation Evaluation
                </h3>
              </div>
              <div className="p-6 space-y-6">
                {/* Step 1: YAML */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-900 mb-3">
                    Step 1: Upload Test Configuration
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() =>
                          downloadSampleYaml('multi-turn-conversation.yaml')
                        }
                        className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download Sample YAML
                      </button>
                      <span className="text-sm text-blue-700">
                        Download template to customize your test scenarios
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <label className="flex items-center px-3 py-2 bg-white border border-blue-300 rounded-lg hover:bg-blue-50 cursor-pointer text-sm">
                        <Upload className="h-4 w-4 mr-2 text-blue-600" />
                        <span className="text-blue-600">Upload YAML File</span>
                        <input
                          type="file"
                          accept=".yaml,.yml"
                          onChange={(e) => handleFileUpload(e, 'multiTurn')}
                          className="hidden"
                        />
                      </label>
                      {multiTurnConfig.yamlFile && (
                        <span className="text-sm text-green-600">
                          ✓ {multiTurnConfig.yamlFile.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Step 2: เลือก Agent + Prompt Version + Model */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-3">
                    Step 2: Configure Eval Target
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Agent
                      </label>
                      <select
                        value={multiTurnConfig.agent}
                        onChange={(e) => onChangeMultiAgent(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {Object.keys(AGENT_PROMPTS).map((a) => (
                          <option key={a}>{a}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Prompt Version
                      </label>
                      <select
                        value={multiTurnConfig.promptVersionId}
                        onChange={(e) =>
                          onChangeMultiPromptVersion(e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {AGENT_PROMPTS[multiTurnConfig.agent].versions.map(
                          (v) => (
                            <option key={v.id} value={v.id}>
                              {v.label}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <Notebook className="h-4 w-4 mr-2 text-gray-500" />
                        Current Prompt (read-only)
                      </label>
                      <textarea
                        readOnly
                        value={multiTurnConfig.promptText}
                        rows={5}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <Layers className="h-4 w-4 mr-2 text-gray-500" />
                        Eval Model
                      </label>
                      <select
                        value={multiTurnConfig.evalModel}
                        onChange={(e) =>
                          setMultiTurnConfig((prev) => ({
                            ...prev,
                            evalModel: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {EVAL_MODELS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Evaluation Criteria
                      </label>
                      <div className="flex items-center space-x-6">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={multiTurnConfig.testAccuracy}
                            onChange={(e) =>
                              setMultiTurnConfig((prev) => ({
                                ...prev,
                                testAccuracy: e.target.checked,
                              }))
                            }
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            Test accuracy
                          </span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={multiTurnConfig.testRelevance}
                            onChange={(e) =>
                              setMultiTurnConfig((prev) => ({
                                ...prev,
                                testRelevance: e.target.checked,
                              }))
                            }
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            Test relevance
                          </span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={multiTurnConfig.testTone}
                            onChange={(e) =>
                              setMultiTurnConfig((prev) => ({
                                ...prev,
                                testTone: e.target.checked,
                              }))
                            }
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            Test tone
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleRunTest('Multi-turn Conversation')}
                  className="w-full flex items-center justify-center px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  disabled={isRunningTest}
                >
                  {isRunningTest ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Play className="h-4 w-4 mr-2" />
                  )}
                  Start Multi-turn Test
                </button>
              </div>
            </div>
          )}

          {/* Single-turn Evaluation */}
          {activeTab === 'single' && (
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Single-turn Evaluation
                </h3>
              </div>
              <div className="p-6 space-y-6">
                {/* Step 1: YAML */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-green-900 mb-3">
                    Step 1: Upload Test Cases
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() =>
                          downloadSampleYaml('single-turn-evaluation.yaml')
                        }
                        className="flex items-center px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download Sample YAML
                      </button>
                      <span className="text-sm text-green-700">
                        Download template for single-turn test cases
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      <label className="flex items-center px-3 py-2 bg-white border border-green-300 rounded-lg hover:bg-green-50 cursor-pointer text-sm">
                        <Upload className="h-4 w-4 mr-2 text-green-600" />
                        <span className="text-green-600">Upload YAML File</span>
                        <input
                          type="file"
                          accept=".yaml,.yml"
                          onChange={(e) => handleFileUpload(e, 'singleTurn')}
                          className="hidden"
                        />
                      </label>
                      {singleTurnConfig.yamlFile && (
                        <span className="text-sm text-green-600">
                          ✓ {singleTurnConfig.yamlFile.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Step 2: เลือก Agent + Prompt Version + Model */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-3">
                    Step 2: Configure Eval Target
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Agent
                      </label>
                      <select
                        value={singleTurnConfig.agent}
                        onChange={(e) => onChangeSingleAgent(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {Object.keys(AGENT_PROMPTS).map((a) => (
                          <option key={a}>{a}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Prompt Version
                      </label>
                      <select
                        value={singleTurnConfig.promptVersionId}
                        onChange={(e) =>
                          onChangeSinglePromptVersion(e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {AGENT_PROMPTS[singleTurnConfig.agent].versions.map(
                          (v) => (
                            <option key={v.id} value={v.id}>
                              {v.label}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <Notebook className="h-4 w-4 mr-2 text-gray-500" />
                        Current Prompt (read-only)
                      </label>
                      <textarea
                        readOnly
                        value={singleTurnConfig.promptText}
                        rows={5}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <Layers className="h-4 w-4 mr-2 text-gray-500" />
                        Eval Model
                      </label>
                      <select
                        value={singleTurnConfig.evalModel}
                        onChange={(e) =>
                          setSingleTurnConfig((prev) => ({
                            ...prev,
                            evalModel: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {EVAL_MODELS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Test Type
                      </label>
                      <select
                        value={singleTurnConfig.testType}
                        onChange={(e) =>
                          setSingleTurnConfig((prev) => ({
                            ...prev,
                            testType: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="accuracy">Accuracy Test</option>
                        <option value="semantic">Semantic Similarity</option>
                        <option value="keyword">Keyword Matching</option>
                        <option value="sentiment">Sentiment Analysis</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Batch Size
                      </label>
                      <input
                        type="number"
                        value={singleTurnConfig.batchSize}
                        onChange={(e) =>
                          setSingleTurnConfig((prev) => ({
                            ...prev,
                            batchSize: parseInt(e.target.value) || 0,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Timeout (seconds)
                      </label>
                      <input
                        type="number"
                        value={singleTurnConfig.timeout}
                        onChange={(e) =>
                          setSingleTurnConfig((prev) => ({
                            ...prev,
                            timeout: parseInt(e.target.value) || 0,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleRunTest('Single-turn Evaluation')}
                  className="w-full flex items-center justify-center px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                  disabled={isRunningTest}
                >
                  {isRunningTest ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Play className="h-4 w-4 mr-2" />
                  )}
                  Start Single-turn Test
                </button>
              </div>
            </div>
          )}

          {/* Dataset Management */}
          {activeTab === 'dataset' && (
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Dataset Management
                </h3>
              </div>

              <div className="p-6 space-y-8">
                {/* Existing datasets */}
                <section>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900">
                        Existing Datasets
                      </h4>
                      <p className="text-xs text-gray-500">
                        {filteredDatasets.length} dataset
                        {filteredDatasets.length !== 1 ? 's' : ''} found
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        value={datasetSearch}
                        onChange={(e) => setDatasetSearch(e.target.value)}
                        placeholder="Search dataset name, format, description…"
                        className="w-full sm:w-72 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-gray-200 rounded-lg">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 text-left">
                          <th className="px-4 py-3 font-medium text-gray-700">
                            Name
                          </th>
                          <th className="px-4 py-3 font-medium text-gray-700">
                            Format
                          </th>
                          <th className="px-4 py-3 font-medium text-gray-700">
                            Size
                          </th>
                          <th className="px-4 py-3 font-medium text-gray-700">
                            Est. Records
                          </th>
                          <th className="px-4 py-3 font-medium text-gray-700">
                            Uploaded
                          </th>
                          <th className="px-4 py-3 font-medium text-gray-700">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredDatasets.length === 0 && (
                          <tr>
                            <td
                              className="px-4 py-6 text-center text-gray-500"
                              colSpan={6}
                            >
                              No datasets found.
                            </td>
                          </tr>
                        )}
                        {filteredDatasets.map((d) => (
                          <tr key={d.id} className="border-t">
                            <td className="px-4 py-3">
                              <div className="font-medium text-gray-900">
                                {d.name}
                              </div>
                              {d.description && (
                                <div className="text-xs text-gray-500">
                                  {d.description}
                                </div>
                              )}
                              <div className="text-xs text-gray-400">
                                {d.fileName}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  d.format === 'json'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : d.format === 'csv'
                                    ? 'bg-blue-100 text-blue-800'
                                    : d.format === 'yaml'
                                    ? 'bg-indigo-100 text-indigo-800'
                                    : 'bg-purple-100 text-purple-800'
                                }`}
                              >
                                {d.format.toUpperCase()}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {(d.size / 1024).toFixed(2)} KB
                            </td>
                            <td className="px-4 py-3">~{d.recordsEstimate}</td>
                            <td className="px-4 py-3">
                              {new Date(d.uploadedAt).toLocaleString()}
                            </td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => deleteDataset(d.id)}
                                className="inline-flex items-center px-2.5 py-1.5 rounded-md text-xs font-medium text-red-600 hover:bg-red-50"
                                title="Delete dataset"
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Download templates */}
                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-indigo-900 mb-3">
                    Step 1: Download Sample Dataset Templates
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <button
                      onClick={() => downloadSampleDataset('json')}
                      className="flex items-center justify-center px-3 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 text-sm"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      JSON Sample
                    </button>
                    <button
                      onClick={() => downloadSampleDataset('csv')}
                      className="flex items-center justify-center px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      CSV Sample
                    </button>
                    <button
                      onClick={() => downloadSampleDataset('yaml')}
                      className="flex items-center justify-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      YAML Sample
                    </button>
                    <button
                      onClick={() => downloadSampleDataset('jsonl')}
                      className="flex items-center justify-center px-3 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 text-sm"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      JSONL Sample
                    </button>
                  </div>
                  <p className="text-sm text-indigo-700 mt-3">
                    Download sample files to understand the expected format for
                    each file type
                  </p>
                </div>

                {/* Form */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Step 2: Dataset Name
                    </label>
                    <input
                      type="text"
                      value={datasetConfig.datasetName}
                      onChange={(e) =>
                        setDatasetConfig((prev) => ({
                          ...prev,
                          datasetName: e.target.value,
                        }))
                      }
                      placeholder="e.g., Customer Support Training Data"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Expected Format
                    </label>
                    <select
                      value={datasetConfig.format}
                      onChange={(e) =>
                        setDatasetConfig((prev) => ({
                          ...prev,
                          format: e.target.value as any,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="json">JSON</option>
                      <option value="csv">CSV</option>
                      <option value="yaml">YAML</option>
                      <option value="jsonl">JSONL</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={datasetConfig.description}
                    onChange={(e) =>
                      setDatasetConfig((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    rows={3}
                    placeholder="Describe the dataset content and purpose..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Step 3: Upload Your Dataset
                  </label>
                  <div
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                      datasetConfig.uploadedFile
                        ? 'border-green-300 bg-green-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {datasetConfig.uploadedFile ? (
                      <div className="space-y-3">
                        <CheckCircle className="h-8 w-8 text-green-500 mx-auto" />
                        <div>
                          <p className="text-sm font-medium text-green-800">
                            {datasetConfig.uploadedFile.name}
                          </p>
                          <p className="text-xs text-green-600">
                            Size:{' '}
                            {(datasetConfig.uploadedFile.size / 1024).toFixed(
                              2
                            )}{' '}
                            KB
                          </p>
                        </div>
                        <div className="flex items-center justify-center space-x-3">
                          <button
                            onClick={() =>
                              setDatasetConfig((prev) => ({
                                ...prev,
                                uploadedFile: null,
                              }))
                            }
                            className="text-sm text-red-600 hover:text-red-800"
                          >
                            Remove File
                          </button>
                          <label
                            htmlFor="dataset-upload"
                            className="text-sm text-blue-600 hover:text-blue-800 cursor-pointer"
                          >
                            Choose Different File
                          </label>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600 mb-2">
                          Drag and drop your dataset file here, or click to
                          browse
                        </p>
                        <p className="text-xs text-gray-500 mb-4">
                          Supported formats: JSON, CSV, YAML, JSONL (Max size:
                          10MB)
                        </p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept=".json,.csv,.yaml,.yml,.jsonl"
                      className="hidden"
                      id="dataset-upload"
                      onChange={handleDatasetUpload}
                    />
                    {!datasetConfig.uploadedFile && (
                      <label
                        htmlFor="dataset-upload"
                        className="inline-flex items-center px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 cursor-pointer"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Choose File
                      </label>
                    )}
                  </div>
                </div>

                {/* File Analysis Section */}
                {datasetConfig.uploadedFile && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-blue-900 mb-3">
                      File Analysis
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-blue-700 font-medium">
                          File Type:
                        </span>
                        <div className="text-blue-900">
                          {datasetConfig.uploadedFile.name
                            .split('.')
                            .pop()
                            ?.toUpperCase()}
                        </div>
                      </div>
                      <div>
                        <span className="text-blue-700 font-medium">
                          File Size:
                        </span>
                        <div className="text-blue-900">
                          {(datasetConfig.uploadedFile.size / 1024).toFixed(2)}{' '}
                          KB
                        </div>
                      </div>
                      <div>
                        <span className="text-blue-700 font-medium">
                          Status:
                        </span>
                        <div className="text-green-600 font-medium">
                          ✓ Ready to Save
                        </div>
                      </div>
                      <div>
                        <span className="text-blue-700 font-medium">
                          Estimated Records:
                        </span>
                        <div className="text-blue-900">
                          ~{Math.floor(datasetConfig.uploadedFile.size / 100)}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  onClick={saveDataset}
                  disabled={
                    !datasetConfig.uploadedFile ||
                    !datasetConfig.datasetName ||
                    isRunningTest
                  }
                  className={`w-full flex items-center justify-center px-4 py-3 rounded-lg transition-colors ${
                    datasetConfig.uploadedFile && datasetConfig.datasetName
                      ? 'bg-indigo-500 text-white hover:bg-indigo-600'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  {datasetConfig.uploadedFile && datasetConfig.datasetName
                    ? 'Save Dataset'
                    : 'Upload & Enter Name to Continue'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar (เอา Quick Actions ออกแล้ว) */}
        <div className="space-y-8">
          {/* Sample YAML Files */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Sample Templates
              </h3>
            </div>
            <div className="p-6 space-y-3">
              {sampleYamlFiles.map((file) => (
                <div
                  key={file.name}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {file.type}
                    </p>
                    <p className="text-xs text-gray-500">{file.name}</p>
                  </div>
                  <button
                    onClick={() => downloadSampleYaml(file.name)}
                    className="flex items-center px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Download
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Test Results */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Recent Results
              </h3>
            </div>
            <div className="divide-y divide-gray-200">
              {testResults.map((result) => (
                <div key={result.id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      {getStatusIcon(result.status)}
                      <span className="ml-2 text-sm font-medium text-gray-900">
                        {result.name}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                        result.status
                      )}`}
                    >
                      {result.status}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500 mb-1">
                    {result.agent}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">{result.type}</span>
                    <div className="text-right">
                      <div className="font-semibold text-gray-900">
                        {result.score}
                      </div>
                      <div className="text-gray-500">{result.date}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* -------- Report Modal -------- */}
      {showReport && currentReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowReport(false)}
          />
          <div className="relative w-[95%] max-w-4xl bg-white rounded-2xl shadow-xl border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center">
                <BarChart2 className="h-5 w-5 mr-2 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">
                  Evaluation Report
                </h3>
              </div>
              <button
                onClick={() => setShowReport(false)}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <SummaryTile label="Test Type" value={currentReport.testType} />
                <SummaryTile
                  label="Date & Time"
                  value={new Date(currentReport.timestamp).toLocaleString()}
                />
                <SummaryTile
                  label="Duration"
                  value={`${Math.floor(currentReport.duration / 60)}m ${
                    currentReport.duration % 60
                  }s`}
                />
                <SummaryTile
                  label="Avg. Latency"
                  value={`${currentReport.averageLatency} ms`}
                />
                <SummaryTile
                  label="Total Tests"
                  value={currentReport.totalTests}
                />
                <SummaryTile label="Passed" value={currentReport.passedTests} />
                <SummaryTile label="Failed" value={currentReport.failedTests} />
                <SummaryTile
                  label="Accuracy"
                  value={`${currentReport.accuracy}%`}
                  highlight
                />
              </div>

              {/* Mini “chart-like” bars (pure CSS) */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <div className="flex items-center mb-3">
                  <PieChart className="h-4 w-4 mr-2 text-gray-500" />
                  <p className="text-sm font-medium text-gray-700">
                    Pass / Fail Overview
                  </p>
                </div>
                <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
                  <div
                    className="h-3 bg-green-500"
                    style={{
                      width: `${
                        (currentReport.passedTests / currentReport.totalTests) *
                        100
                      }%`,
                    }}
                  />
                </div>
                <div className="mt-2 flex justify-between text-xs text-gray-600">
                  <span>Passed: {currentReport.passedTests}</span>
                  <span>Failed: {currentReport.failedTests}</span>
                </div>
              </div>

              {/* Details table */}
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left bg-gray-50 border-y">
                      <th className="px-4 py-2 font-medium text-gray-700">
                        Metric
                      </th>
                      <th className="px-4 py-2 font-medium text-gray-700">
                        Score
                      </th>
                      <th className="px-4 py-2 font-medium text-gray-700">
                        Status
                      </th>
                      <th className="px-4 py-2 font-medium text-gray-700">
                        Unit
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentReport.details.map((d: any, idx: number) => (
                      <tr key={idx} className="border-b last:border-0">
                        <td className="px-4 py-2 text-gray-900">{d.metric}</td>
                        <td className="px-4 py-2">{d.score}</td>
                        <td className="px-4 py-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              d.status === 'Pass'
                                ? 'bg-green-100 text-green-800'
                                : d.status === 'Warning'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {d.status}
                          </span>
                        </td>
                        <td className="px-4 py-2">{d.unit || '%'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="text-xs text-gray-500">
                  * This is a mock report generated for UI preview purposes.
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={downloadExcelReport}
                    className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Excel
                  </button>
                  <button
                    onClick={downloadPDFReport}
                    className="inline-flex items-center px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-black"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Export PDF
                  </button>
                  <button
                    onClick={() => setShowReport(false)}
                    className="inline-flex items-center px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

/** ------- Small sub-component ------- */
function SummaryTile({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        highlight ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
      }`}
    >
      <div className="text-xs text-gray-500">{label}</div>
      <div
        className={`mt-1 text-lg font-semibold ${
          highlight ? 'text-green-700' : 'text-gray-900'
        }`}
      >
        {value}
      </div>
    </div>
  );
}
