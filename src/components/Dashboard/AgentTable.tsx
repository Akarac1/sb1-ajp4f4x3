import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Pencil, Trash2, X, Send } from 'lucide-react';

type AgentRow = {
  id: string;
  name: string;
  description: string;
  status: 'Active' | 'Draft';
  model: string;
  template: 'RAG' | 'MCP' | 'OpenAPI' | 'Custom';
  created: string; // e.g., '1/15/2024'
};

const defaultAgents: AgentRow[] = [
  {
    id: 'cust-support-ai',
    name: 'Customer Support AI',
    description: 'Handles customer inquiries and support tickets',
    status: 'Active',
    model: 'GPT-4',
    template: 'RAG',
    created: '1/15/2024',
  },
  {
    id: 'sales-assistant',
    name: 'Sales Assistant',
    description: 'Helps with sales inquiries and lead qualification',
    status: 'Active',
    model: 'Claude-3',
    template: 'MCP',
    created: '1/14/2024',
  },
  {
    id: 'docs-helper',
    name: 'Documentation Helper',
    description: 'Answers questions about product documentation',
    status: 'Draft',
    model: 'GPT-4',
    template: 'RAG',
    created: '1/12/2024',
  },
];

export default function AgentTable() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<AgentRow[]>(defaultAgents);
  const [chatAgent, setChatAgent] = useState<AgentRow | null>(null);
  const [deleteAgent, setDeleteAgent] = useState<AgentRow | null>(null);
  const [confirmText, setConfirmText] = useState('');

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">Your Agents</h3>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Agent
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Model
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Template
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Created
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {rows.map((a) => (
              <tr key={a.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{a.name}</div>
                  <div className="text-sm text-gray-500">{a.description}</div>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      a.status === 'Active'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-700">{a.model}</td>
                <td className="px-6 py-4 text-gray-700">{a.template}</td>
                <td className="px-6 py-4 text-gray-700">{a.created}</td>
                <td className="px-6 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setChatAgent(a)}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                      title="Chat with Agent"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span className="hidden sm:inline">Chat with Agent</span>
                    </button>
                    <button
                      onClick={() =>
                        navigate('/modify-agent', { state: { agentId: a.id } })
                      }
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>
                    <button
                      onClick={() => {
                        setDeleteAgent(a);
                        setConfirmText('');
                      }}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-red-300 text-red-700 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-10 text-center text-gray-500"
                >
                  No agents found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Chat Modal */}
      {chatAgent && (
        <ChatModal agent={chatAgent} onClose={() => setChatAgent(null)} />
      )}

      {/* Delete Confirm Modal */}
      {deleteAgent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setDeleteAgent(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-lg font-semibold text-gray-900">
                Delete Agent
              </h4>
              <button
                onClick={() => setDeleteAgent(null)}
                className="p-1 rounded hover:bg-gray-100"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            <p className="text-sm text-gray-600">
              พิมพ์ <span className="font-semibold">Delete Agent</span>{' '}
              เพื่อยืนยันการลบ
              <span className="block mt-1 text-gray-500">
                ({deleteAgent.name})
              </span>
            </p>
            <input
              autoFocus
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="mt-3 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="พิมพ์ว่า Delete Agent"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setDeleteAgent(null)}
                className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                disabled={confirmText !== 'Delete Agent'}
                onClick={() => {
                  setRows((prev) =>
                    prev.filter((r) => r.id !== deleteAgent.id)
                  );
                  setDeleteAgent(null);
                }}
                className={`px-4 py-2 rounded-lg text-white ${
                  confirmText === 'Delete Agent'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-red-300 cursor-not-allowed'
                }`}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------- Chat Modal ---------------------- */

type ChatModalProps = {
  agent: AgentRow;
  onClose: () => void;
};

type ChatMsg = { role: 'user' | 'assistant'; content: string };

function ChatModal({ agent, onClose }: ChatModalProps) {
  const [msgs, setMsgs] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      content: `Hi! You're chatting with ${agent.name} (${agent.model}).`,
    },
  ]);
  const [input, setInput] = useState('');

  const send = () => {
    const text = input.trim();
    if (!text) return;
    setMsgs((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');
    // mock reply
    setTimeout(() => {
      setMsgs((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Demo reply from ${agent.name}: I received “${text}”.`,
        },
      ]);
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl h-[70vh] flex flex-col">
        <div className="px-5 py-3 border-b border-gray-200 flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Chat with Agent</div>
            <div className="text-base font-semibold text-gray-900">
              {agent.name}
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {msgs.map((m, i) => (
            <div
              key={i}
              className={`max-w-[85%] ${
                m.role === 'user' ? 'ml-auto text-right' : ''
              }`}
            >
              <div
                className={`inline-block px-3 py-2 rounded-2xl text-sm ${
                  m.role === 'user'
                    ? 'bg-red-600 text-white rounded-br-sm'
                    : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-200">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') send();
              }}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Type a message to test this agent…"
            />
            <button
              onClick={send}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
