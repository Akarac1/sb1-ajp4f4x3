// src/pages/PromptManagement.tsx
import React, { useMemo, useState } from 'react';
import Layout from '../components/Layout/Layout';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Plus,
  Edit,
  Archive,
  Copy,
  History,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Trash2,
} from 'lucide-react';

type PromptItem = {
  id: number;
  name: string;
  agents: string[];
  model: string;
  version: string; // e.g. "1.2.3" (current active)
  lastUpdated: string;
  status: 'Active' | 'Draft' | 'Archived';
  owner: string;
  tags?: string[];
  versions?: PromptVersion[]; // history (id: "v1.2.3")
  content?: PromptContent; // current content
};

type PromptVersion = {
  id: string; // "v1.2.3"
  date: string;
  author: string;
  notes?: string;
  content: PromptContent;
};

type PromptContent = {
  // เหลือใช้จริงแค่ system แต่คง type อื่นไว้เพื่อ backward compat
  system: string;
  tools?: string;
  guardrails?: string;
  examples?: string;
};

const nowISO = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

const DEFAULT_CONTENT: PromptContent = {
  system: `You are a helpful customer support assistant for TechCorp, a software company. Your role is to:
1) Provide accurate and helpful information
2) Guide troubleshooting
3) Escalate complex issues to human agents
4) Maintain a professional and empathetic tone

Guidelines:
- Greet warmly
- Listen carefully
- Provide clear, step-by-step instructions
- Ask clarifying questions
- Confirm resolution before ending`,
  tools: `Available tools:
- Knowledge base search
- Ticket creation system
- User account lookup
- Product documentation access`,
  guardrails: `Guardrails:
- Never share PII
- Do not make legal/medical claims
- Escalate billing issues
- Refuse unsafe requests politely`,
  examples: `User: "I can't log in."
Assistant: "I'm here to help! Could you tell me if you see an error message? If not, let's try resetting your password at ..."\n---\nUser: "I was charged twice."
Assistant: "I'm sorry about that. I can help check your account. To proceed, please confirm your last 4 digits of phone number... (then escalate)"`,
};

const promptsSeed: PromptItem[] = [
  {
    id: 1,
    name: 'Customer Support System Prompt',
    agents: ['Customer Support AI'],
    model: 'GPT-4',
    version: '1.2.3',
    lastUpdated: '2024-01-15',
    status: 'Active',
    owner: 'Sarah Chen',
    tags: ['support', 'prod'],
    versions: [
      {
        id: 'v1.2.3',
        date: '2024-01-15',
        author: 'Sarah Chen',
        notes: 'Tone tweaks + updated guardrails',
        content: DEFAULT_CONTENT,
      },
      {
        id: 'v1.2.2',
        date: '2023-12-10',
        author: 'Sarah Chen',
        notes: 'Add greeting guideline',
        content: {
          ...DEFAULT_CONTENT,
          system: DEFAULT_CONTENT.system + '\n- Always thank users.',
        },
      },
      {
        id: 'v1.1.0',
        date: '2023-10-02',
        author: 'Mike Johnson',
        notes: 'Initial production version',
        content: DEFAULT_CONTENT,
      },
    ],
    content: DEFAULT_CONTENT,
  },
  {
    id: 2,
    name: 'Sales Qualification Prompt',
    agents: ['Sales Assistant', 'Lead Scorer'],
    model: 'Claude-3',
    version: '2.1.0',
    lastUpdated: '2024-01-14',
    status: 'Active',
    owner: 'Mike Johnson',
    tags: ['sales', 'lead', 'prod'],
    versions: [
      {
        id: 'v2.1.0',
        date: '2024-01-14',
        author: 'Mike Johnson',
        notes: 'SPICED framework, shorter responses',
        content: {
          ...DEFAULT_CONTENT,
          system:
            'You are a Sales Assistant using the SPICED framework. Keep responses under 120 words. Ask for next steps and schedule follow-ups.',
        },
      },
      {
        id: 'v2.0.0',
        date: '2023-11-25',
        author: 'Mike Johnson',
        notes: 'Switch to SPICED from BANT',
        content: {
          ...DEFAULT_CONTENT,
          system: 'Use SPICED for qualification.',
        },
      },
    ],
    content: {
      ...DEFAULT_CONTENT,
      system:
        'You are a Sales Assistant using the SPICED framework. Keep responses under 120 words. Ask for next steps and schedule follow-ups.',
    },
  },
  {
    id: 3,
    name: 'Documentation Helper Prompt',
    agents: ['Documentation Helper'],
    model: 'GPT-4',
    version: '1.0.5',
    lastUpdated: '2024-01-12',
    status: 'Draft',
    owner: 'Lisa Wong',
    tags: ['docs', 'staging'],
    versions: [
      {
        id: 'v1.0.5',
        date: '2024-01-12',
        author: 'Lisa Wong',
        notes: 'Add citation format rule',
        content: {
          ...DEFAULT_CONTENT,
          system:
            'Retrieve authoritative snippets with citations. Prefer concise bullet points. Cite as [Source].',
        },
      },
    ],
    content: {
      ...DEFAULT_CONTENT,
      system:
        'Retrieve authoritative snippets with citations. Prefer concise bullet points. Cite as [Source].',
    },
  },
];

export default function PromptManagement() {
  const [prompts, setPrompts] = useState<PromptItem[]>(promptsSeed);
  const [selectedPrompt, setSelectedPrompt] = useState<PromptItem>(
    promptsSeed[0]
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'All' | 'Active' | 'Draft' | 'Archived'
  >('All');
  const [modelFilter, setModelFilter] = useState<'All' | 'GPT-4' | 'Claude-3'>(
    'All'
  );
  const [ownerFilter, setOwnerFilter] = useState<
    'All' | 'Sarah Chen' | 'Mike Johnson' | 'Lisa Wong'
  >('All');
  const [sortKey, setSortKey] = useState<'updated' | 'name' | 'status'>(
    'updated'
  );
  const [sortAsc, setSortAsc] = useState(false);
  const navigate = useNavigate();

  // ❌ ลบทาบทั้งหมด เหลือเฉพาะ System Prompt
  const [contentDraft, setContentDraft] = useState<PromptContent>(
    selectedPrompt.content || DEFAULT_CONTENT
  );

  // Version control UI
  const [showHistory, setShowHistory] = useState(false);
  const [selectedVersionId, setSelectedVersionId] = useState<string>(
    selectedPrompt.versions?.[0]?.id || `v${selectedPrompt.version}`
  );
  const [compareFrom, setCompareFrom] = useState<string | null>(null);
  const [compareTo, setCompareTo] = useState<string | null>(null);
  const [showCompare, setShowCompare] = useState(false);

  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    msg: string;
  } | null>(null);

  const breadcrumbs = [{ name: 'Dashboard' }, { name: 'Prompt Management' }];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Draft':
        return 'bg-yellow-100 text-yellow-800';
      case 'Archived':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const owners = useMemo(
    () => Array.from(new Set(prompts.map((p) => p.owner))),
    [prompts]
  );
  const models = useMemo(
    () => Array.from(new Set(prompts.map((p) => p.model))),
    [prompts]
  );

  // Filters
  const filteredPrompts = prompts
    .filter((p) => {
      const s = searchTerm.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(s) ||
        p.agents.some((a) => a.toLowerCase().includes(s)) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(s));
      const statusOK =
        statusFilter === 'All' ? true : p.status === statusFilter;
      const modelOK = modelFilter === 'All' ? true : p.model === modelFilter;
      const ownerOK = ownerFilter === 'All' ? true : p.owner === ownerFilter;
      return matchesSearch && statusOK && modelOK && ownerOK;
    })
    .sort((a, b) => {
      if (sortKey === 'updated') {
        const da = new Date(a.lastUpdated).getTime();
        const db = new Date(b.lastUpdated).getTime();
        return sortAsc ? da - db : db - da;
      }
      if (sortKey === 'name') {
        return sortAsc
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }
      if (sortKey === 'status') {
        return sortAsc
          ? a.status.localeCompare(b.status)
          : b.status.localeCompare(a.status);
      }
      return 0;
    });

  // sync editor when change selection
  React.useEffect(() => {
    setContentDraft(selectedPrompt.content || DEFAULT_CONTENT);
    setSelectedVersionId(
      selectedPrompt.versions?.[0]?.id || `v${selectedPrompt.version}`
    );
  }, [selectedPrompt]);

  // Simple token estimate (mock) — ดูจาก system อย่างเดียว
  const tokenEstimate = useMemo(() => {
    const txt = contentDraft.system || '';
    return Math.ceil(txt.length / 4); // ประมาณการหยาบ ๆ
  }, [contentDraft.system]);

  const applyLinterFixes = () => {
    // เพิ่ม refusal policy เข้าไปท้าย system ถ้ายังไม่มี
    if (!/Refusal Policy:/i.test(contentDraft.system)) {
      setContentDraft((prev) => ({
        ...prev,
        system:
          prev.system +
          `

Refusal Policy:
- If the request is unsafe or violates policy, politely refuse and suggest a safer alternative.`,
      }));
      showToast('success', 'Applied suggested fixes.');
    } else {
      showToast('success', 'No additional fixes needed.');
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(contentDraft.system);
      showToast('success', 'System prompt copied.');
    } catch {
      showToast('error', 'Copy failed.');
    }
  };

  // Save current draft butไม่ deploy (สถานะเป็น Draft ถ้าไม่ archived)
  const saveDraft = () => {
    const updated = prompts.map((p) =>
      p.id === selectedPrompt.id
        ? {
            ...p,
            content: contentDraft,
            lastUpdated: nowISO().slice(0, 10),
            status: p.status === 'Archived' ? 'Archived' : 'Draft',
          }
        : p
    );
    setPrompts(updated);
    setSelectedPrompt({
      ...selectedPrompt,
      content: contentDraft,
      status: 'Draft',
      lastUpdated: nowISO().slice(0, 10),
    });
    showToast('success', 'Saved as draft.');
  };

  // บันทึกลง "เวอร์ชันปัจจุบัน" โดยไม่สร้างเวอร์ชันใหม่
  const updateCurrentVersion = () => {
    const currentVid = withV(selectedPrompt.version);
    const updatedVersions =
      selectedPrompt.versions?.map((v) =>
        v.id === currentVid
          ? { ...v, content: contentDraft, date: nowISO().slice(0, 10) }
          : v
      ) || [];
    const updated = prompts.map((p) =>
      p.id === selectedPrompt.id
        ? {
            ...p,
            versions: updatedVersions,
            content: contentDraft,
            lastUpdated: nowISO().slice(0, 10),
            status: 'Active',
          }
        : p
    );
    setPrompts(updated);
    setSelectedPrompt({
      ...selectedPrompt,
      versions: updatedVersions,
      content: contentDraft,
      lastUpdated: nowISO().slice(0, 10),
      status: 'Active',
    });
    showToast('success', 'Updated current active version.');
  };

  // สร้างเวอร์ชันใหม่จาก draft และตั้งเป็น Active
  const saveAndDeploy = () => {
    const newVersionId = bumpPatch(selectedPrompt.version);
    const newVersion: PromptVersion = {
      id: `v${newVersionId}`,
      date: nowISO().slice(0, 10),
      author: selectedPrompt.owner,
      notes: 'Auto-created from Save & Deploy',
      content: contentDraft,
    };
    const updated = prompts.map((p) =>
      p.id === selectedPrompt.id
        ? {
            ...p,
            content: contentDraft,
            version: newVersionId,
            lastUpdated: nowISO().slice(0, 10),
            status: 'Active',
            versions: [newVersion, ...(p.versions || [])],
          }
        : p
    );
    setPrompts(updated);
    setSelectedPrompt({
      ...selectedPrompt,
      content: contentDraft,
      version: newVersionId,
      status: 'Active',
      lastUpdated: nowISO().slice(0, 10),
      versions: [newVersion, ...(selectedPrompt.versions || [])],
    });
    setSelectedVersionId(`v${newVersionId}`);
    showToast('success', 'Deployed new version.');
  };

  // เพิ่มเวอร์ชันใหม่ (ไม่บังคับ deploy)
  const addVersionFromDraft = () => {
    const newVersionId = bumpPatch(selectedPrompt.version);
    const newVersion: PromptVersion = {
      id: `v${newVersionId}`,
      date: nowISO().slice(0, 10),
      author: selectedPrompt.owner,
      notes: 'Created from Draft (not active)',
      content: contentDraft,
    };
    const updatedList = [newVersion, ...(selectedPrompt.versions || [])];
    const updatedPrompts = prompts.map((p) =>
      p.id === selectedPrompt.id ? { ...p, versions: updatedList } : p
    );
    setPrompts(updatedPrompts);
    setSelectedPrompt({ ...selectedPrompt, versions: updatedList });
    setSelectedVersionId(newVersion.id);
    showToast('success', `Added version ${newVersion.id}.`);
  };

  // ลบเวอร์ชันที่เลือก (ยกเว้น active)
  const deleteSelectedVersion = () => {
    const activeVid = withV(selectedPrompt.version);
    if (selectedVersionId === activeVid) {
      showToast('error', 'Cannot delete the active version.');
      return;
    }
    const filtered = (selectedPrompt.versions || []).filter(
      (v) => v.id !== selectedVersionId
    );
    const updatedPrompts = prompts.map((p) =>
      p.id === selectedPrompt.id ? { ...p, versions: filtered } : p
    );
    setPrompts(updatedPrompts);
    setSelectedPrompt({ ...selectedPrompt, versions: filtered });
    setSelectedVersionId(filtered[0]?.id || activeVid);
    showToast('success', `Deleted ${selectedVersionId}.`);
  };

  // โหลดเวอร์ชันที่เลือกเข้า editor (ไม่ deploy)
  const loadSelectedVersionToEditor = () => {
    const content =
      (selectedPrompt.versions || []).find((v) => v.id === selectedVersionId)
        ?.content ||
      selectedPrompt.content ||
      DEFAULT_CONTENT;
    setContentDraft(content);
    showToast('success', `Loaded ${selectedVersionId} to editor.`);
  };

  // ทำเวอร์ชันที่เลือกเป็น Active
  const setSelectedVersionActive = () => {
    const v = (selectedPrompt.versions || []).find(
      (vv) => vv.id === selectedVersionId
    );
    if (!v) return;
    const plain = stripV(v.id);
    const updatedPrompts = prompts.map((p) =>
      p.id === selectedPrompt.id
        ? {
            ...p,
            version: plain,
            content: v.content,
            status: 'Active',
            lastUpdated: nowISO().slice(0, 10),
          }
        : p
    );
    setPrompts(updatedPrompts);
    setSelectedPrompt({
      ...selectedPrompt,
      version: plain,
      content: v.content,
      status: 'Active',
      lastUpdated: nowISO().slice(0, 10),
    });
    setContentDraft(v.content);
    showToast('success', `Activated ${v.id}.`);
  };

  const duplicatePrompt = () => {
    const nextId = Math.max(...prompts.map((p) => p.id)) + 1;
    const dupe: PromptItem = {
      ...selectedPrompt,
      id: nextId,
      name: selectedPrompt.name + ' (Copy)',
      status: 'Draft',
      lastUpdated: nowISO().slice(0, 10),
      version: '0.1.0',
      versions: [
        {
          id: 'v0.1.0',
          date: nowISO().slice(0, 10),
          author: selectedPrompt.owner,
          notes: 'Initial copy',
          content: contentDraft,
        },
        ...(selectedPrompt.versions || []),
      ],
    };
    const updated = [dupe, ...prompts];
    setPrompts(updated);
    setSelectedPrompt(dupe);
    showToast('success', 'Duplicated.');
  };

  const archivePrompt = () => {
    const updated = prompts.map((p) =>
      p.id === selectedPrompt.id ? { ...p, status: 'Archived' } : p
    );
    setPrompts(updated);
    setSelectedPrompt({ ...selectedPrompt, status: 'Archived' });
    showToast('success', 'Archived.');
  };

  const deletePrompt = (id: number) => {
    const left = prompts.filter((p) => p.id !== id);
    setPrompts(left);
    if (selectedPrompt.id === id && left.length) setSelectedPrompt(left[0]);
    showToast('success', 'Deleted.');
  };

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 2200);
  };

  const openHistory = () => setShowHistory(true);

  const openCompare = () => {
    if (!compareFrom || !compareTo || compareFrom === compareTo) {
      showToast('error', 'Choose two different versions to compare.');
      return;
    }
    setShowCompare(true);
  };

  const getVersionContent = (vid: string) =>
    (selectedPrompt.versions || []).find((v) => v.id === vid)?.content ||
    DEFAULT_CONTENT;

  const renderDiff = (a: string, b: string) => {
    const aLines = a.split('\n');
    const bLines = b.split('\n');
    const max = Math.max(aLines.length, bLines.length);
    const rows = [];
    for (let i = 0; i < max; i++) {
      const left = aLines[i] ?? '';
      const right = bLines[i] ?? '';
      const changed = left !== right;
      rows.push(
        <tr key={i} className={changed ? 'bg-red-50' : ''}>
          <td className="px-3 py-1 whitespace-pre-wrap border-r text-xs">
            {left}
          </td>
          <td className="px-3 py-1 whitespace-pre-wrap text-xs">{right}</td>
        </tr>
      );
    }
    return (
      <table className="w-full border text-left">
        <thead>
          <tr className="bg-gray-100 text-xs">
            <th className="px-3 py-2 border-r">From</th>
            <th className="px-3 py-2">To</th>
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    );
  };

  const statusPill = (s: PromptItem['status']) => (
    <span
      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
        s
      )}`}
    >
      {s}
    </span>
  );

  return (
    <Layout breadcrumbs={breadcrumbs}>
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 rounded-lg px-4 py-2 shadow ${
            toast.type === 'success'
              ? 'bg-green-600 text-white'
              : 'bg-red-600 text-white'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Prompt Management
          </h1>
          <p className="text-gray-600">
            Manage, version, and optimize prompts across all agents
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const nextId = Math.max(...prompts.map((p) => p.id)) + 1;
              const fresh: PromptItem = {
                id: nextId,
                name: 'New Prompt',
                agents: [],
                model: 'GPT-4',
                version: '0.1.0',
                lastUpdated: nowISO().slice(0, 10),
                status: 'Draft',
                owner: owners[0] || 'Owner',
                tags: ['new'],
                versions: [
                  {
                    id: 'v0.1.0',
                    date: nowISO().slice(0, 10),
                    author: owners[0] || 'Owner',
                    notes: 'Initial',
                    content: DEFAULT_CONTENT,
                  },
                ],
                content: DEFAULT_CONTENT,
              };
              setPrompts([fresh, ...prompts]);
              setSelectedPrompt(fresh);
            }}
            className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Prompt
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Prompt List & Filters */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            {/* Search and Filters */}
            <div className="p-6 border-b border-gray-200">
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search name, agent, tag..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Draft">Draft</option>
                  <option value="Archived">Archived</option>
                </select>
                <select
                  value={modelFilter}
                  onChange={(e) => setModelFilter(e.target.value as any)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="All">All Models</option>
                  {models.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  value={ownerFilter}
                  onChange={(e) => setOwnerFilter(e.target.value as any)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="All">All Owners</option>
                  {owners.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>

                <div className="flex items-center justify-between px-3 py-2 text-sm border border-gray-300 rounded-lg">
                  <span className="text-gray-700">Sort</span>
                  <div className="flex items-center gap-2">
                    <select
                      value={sortKey}
                      onChange={(e) => setSortKey(e.target.value as any)}
                      className="text-gray-700 bg-transparent"
                    >
                      <option value="updated">Last Updated</option>
                      <option value="name">Name</option>
                      <option value="status">Status</option>
                    </select>
                    <button
                      onClick={() => setSortAsc((s) => !s)}
                      className="p-1 rounded hover:bg-gray-100"
                      title="Toggle order"
                    >
                      {sortAsc ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center text-xs text-gray-500">
                <Filter className="h-3.5 w-3.5 mr-1" />
                {filteredPrompts.length} results
              </div>
            </div>

            {/* Prompt List */}
            <div className="divide-y divide-gray-200 max-h-[28rem] overflow-y-auto">
              {filteredPrompts.map((prompt) => (
                <div
                  key={prompt.id}
                  onClick={() => setSelectedPrompt(prompt)}
                  className={`p-4 cursor-pointer hover:bg-gray-50 ${
                    selectedPrompt.id === prompt.id
                      ? 'bg-blue-50 border-r-2 border-blue-500'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {prompt.name}
                    </h3>
                    {statusPill(prompt.status)}
                  </div>

                  <div className="text-xs text-gray-500 mb-2">
                    {prompt.agents.length ? (
                      prompt.agents.join(', ')
                    ) : (
                      <span className="italic">No agents</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{prompt.model}</span>
                    <span>v{prompt.version}</span>
                  </div>

                  {/* Tags */}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {(prompt.tags || []).map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 text-[10px] bg-gray-100 rounded-full text-gray-600"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>

                  {/* Row actions */}
                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPrompt(prompt);
                        duplicatePrompt();
                      }}
                      className="px-2 py-1 border rounded hover:bg-gray-50"
                    >
                      Duplicate
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePrompt(prompt.id);
                      }}
                      className="px-2 py-1 border rounded hover:bg-red-50 text-red-600 flex items-center"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Prompt Editor + Version Controls */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            {/* Editor Header */}
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {selectedPrompt.name}
                  </h2>
                  <p className="text-sm text-gray-500">
                    Version {selectedPrompt.version} • Last updated{' '}
                    {selectedPrompt.lastUpdated} • Owner{' '}
                    <span className="font-medium text-gray-700">
                      {selectedPrompt.owner}
                    </span>
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={openHistory}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                    title="Version History"
                  >
                    <History className="h-4 w-4" />
                  </button>
                  <button
                    onClick={copyToClipboard}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                    title="Copy System Prompt"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => showToast('success', 'Edit inline below.')}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* 🔧 Version Control Bar */}
            <div className="px-6 pt-4">
              <div className="grid md:grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">Versions:</label>
                  <select
                    value={selectedVersionId}
                    onChange={(e) => setSelectedVersionId(e.target.value)}
                    className="px-3 py-2 border rounded-lg text-sm"
                  >
                    {(selectedPrompt.versions || []).map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.id}{' '}
                        {withV(selectedPrompt.version) === v.id
                          ? '(active)'
                          : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={loadSelectedVersionToEditor}
                    className="px-3 py-2 border rounded-lg text-sm hover:bg-gray-50"
                    title="Load to editor"
                  >
                    Load
                  </button>
                </div>

                <div className="flex flex-wrap md:justify-end gap-2">
                  <button
                    onClick={addVersionFromDraft}
                    className="px-3 py-2 text-sm border rounded-lg hover:bg-gray-50"
                    title="Add new version from current draft (not active)"
                  >
                    + Add Version
                  </button>
                  <button
                    onClick={setSelectedVersionActive}
                    className="px-3 py-2 text-sm border rounded-lg hover:bg-gray-50"
                    title="Set selected version active"
                  >
                    Set Active
                  </button>
                  <button
                    onClick={deleteSelectedVersion}
                    className="px-3 py-2 text-sm border rounded-lg hover:bg-red-50 text-red-600"
                    title="Delete selected version"
                  >
                    Delete Version
                  </button>
                </div>
              </div>
            </div>

            {/* Prompt Content (System only) */}
            <div className="p-6">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    System Prompt
                  </label>
                  <textarea
                    rows={14}
                    value={contentDraft.system}
                    onChange={(e) =>
                      setContentDraft((prev) => ({
                        ...prev,
                        system: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                  />
                </div>

                {/* Prompt Analysis / Linter */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-yellow-800 mb-2">
                    Prompt Linter Results
                  </h3>
                  <div className="text-sm text-yellow-700 space-y-1">
                    <p>
                      ✅ Token estimate:{' '}
                      <span className="font-medium">{tokenEstimate}</span>{' '}
                      tokens
                    </p>
                    <p>✅ Clear role definition</p>
                    <p>
                      ⚠️ Consider adding 1–2 concrete examples for tricky user
                      intents
                    </p>
                    <p>⚠️ Add explicit refusal policy for unsafe requests</p>
                  </div>
                  <button
                    onClick={applyLinterFixes}
                    className="mt-2 text-sm text-yellow-800 hover:text-yellow-900 underline"
                  >
                    Apply suggested fixes
                  </button>
                </div>
              </div>
            </div>

            {/* Metadata */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Associated Agents:</span>
                  <div className="mt-1">
                    {selectedPrompt.agents.length ? (
                      selectedPrompt.agents.map((agent, index) => (
                        <span key={agent} className="text-gray-900">
                          {agent}
                          {index < selectedPrompt.agents.length - 1 && ', '}
                        </span>
                      ))
                    ) : (
                      <span className="italic text-gray-500">None</span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-gray-500">Model:</span>
                  <div className="mt-1 text-gray-900">
                    {selectedPrompt.model}
                  </div>
                </div>

                <div>
                  <span className="text-gray-500">Status:</span>
                  <div className="mt-1">
                    {statusPill(selectedPrompt.status)}
                  </div>
                </div>

                <div>
                  <span className="text-gray-500">Evaluations:</span>
                  <div className="mt-1">
                    <button
                      onClick={() => {
                        const agent =
                          selectedPrompt.agents[0] || 'Customer Support AI';
                        navigate(
                          `/evaluation?tab=conversation&agent=${encodeURIComponent(
                            agent
                          )}`
                        );
                      }}
                      className="text-blue-600 hover:text-blue-700 flex items-center"
                    >
                      Open Evaluations
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <button
                onClick={archivePrompt}
                className="flex items-center px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Archive className="h-4 w-4 mr-2" />
                Archive
              </button>

              <div className="flex items-center space-x-3">
                <button
                  onClick={duplicatePrompt}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Duplicate
                </button>
                <button
                  onClick={saveDraft}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Save as Draft
                </button>
                <button
                  onClick={updateCurrentVersion}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Update Current Version
                </button>
                <button
                  onClick={saveAndDeploy}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Save & Deploy (New Version)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Version History Modal */}
      {showHistory && (
        <Modal title="Version History" onClose={() => setShowHistory(false)}>
          <div className="space-y-3">
            {(selectedPrompt.versions || []).map((v) => {
              const isActive = withV(selectedPrompt.version) === v.id;
              return (
                <div key={v.id} className="rounded border p-3">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">
                      {v.id}{' '}
                      {isActive && (
                        <span className="text-xs text-green-600">(active)</span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">
                      {v.date} • {v.author}
                    </div>
                  </div>
                  <div className="text-sm text-gray-700 mt-1">
                    {v.notes || '-'}
                  </div>

                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <button
                      onClick={() => setCompareFrom(v.id)}
                      className={`px-2 py-1 border rounded ${
                        compareFrom === v.id
                          ? 'bg-blue-50 border-blue-300'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      Pick as From
                    </button>
                    <button
                      onClick={() => setCompareTo(v.id)}
                      className={`px-2 py-1 border rounded ${
                        compareTo === v.id
                          ? 'bg-green-50 border-green-300'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      Pick as To
                    </button>
                    <button
                      onClick={() => {
                        setSelectedVersionId(v.id);
                        loadSelectedVersionToEditor();
                      }}
                      className="px-2 py-1 border rounded hover:bg-gray-50"
                    >
                      Load to Editor
                    </button>
                    <button
                      onClick={() => {
                        setSelectedVersionId(v.id);
                        setSelectedVersionActive();
                      }}
                      disabled={isActive}
                      className={`px-2 py-1 border rounded ${
                        isActive
                          ? 'opacity-50 cursor-not-allowed'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      Set Active
                    </button>
                    <button
                      onClick={() => {
                        setSelectedVersionId(v.id);
                        deleteSelectedVersion();
                      }}
                      disabled={isActive}
                      className={`px-2 py-1 border rounded text-red-600 ${
                        isActive
                          ? 'opacity-50 cursor-not-allowed'
                          : 'hover:bg-red-50'
                      }`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="text-xs text-gray-500">
              Choose two different versions to compare
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setCompareFrom(null);
                  setCompareTo(null);
                }}
                className="px-3 py-2 text-sm border rounded hover:bg-gray-50"
              >
                Clear
              </button>
              <button
                onClick={openCompare}
                className="px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Compare
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Compare Modal (System only) */}
      {showCompare && compareFrom && compareTo && (
        <Modal
          title={`Compare ${compareFrom} → ${compareTo}`}
          onClose={() => setShowCompare(false)}
          wide
        >
          <div className="space-y-6">
            <h4 className="text-sm font-semibold text-gray-800">System</h4>
            {renderDiff(
              getVersionContent(compareFrom).system,
              getVersionContent(compareTo).system
            )}
          </div>
        </Modal>
      )}
    </Layout>
  );
}

/* ----------------- Small UI helpers ----------------- */
function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        className={`relative bg-white rounded-xl shadow-xl border border-gray-200 ${
          wide ? 'w-[95%] max-w-5xl' : 'w-[95%] max-w-2xl'
        }`}
      >
        <div className="px-5 py-3 border-b flex items-center justify-between">
          <div className="text-base font-semibold text-gray-900">{title}</div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded"
          >
            ✕
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function bumpPatch(v: string) {
  // expects like "1.2.3"
  const parts = v.split('.').map((x) => parseInt(x, 10));
  if (parts.length !== 3 || parts.some(isNaN)) return v;
  parts[2] += 1;
  return parts.join('.');
}
function withV(v: string) {
  return v.startsWith('v') ? v : `v${v}`;
}
function stripV(v: string) {
  return v.startsWith('v') ? v.slice(1) : v;
}
