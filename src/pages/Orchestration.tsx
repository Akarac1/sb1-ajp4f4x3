// src/pages/Orchestration.tsx
import React from 'react';
import Layout from '../components/Layout/Layout';
import { useNavigate } from 'react-router-dom';
import {
  Network,
  Plus,
  Trash2,
  Save,
  Rocket,
  Beaker,
  GitBranch,
  Search,
  Settings,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { agentService } from '../lib/supabase'; // มีในโปรเจคคุณอยู่แล้ว (ใช้ createAgent) — ใช้ listAgents ถ้ามี

type AgentLite = {
  id: string;
  name: string;
  description?: string;
  template_type?: string;
  tags?: string[];
};

type RuleBase = {
  id: string;
  type: 'keyword' | 'regex' | 'embedding' | 'llm';
  targetAgentIds: string[]; // จะส่งให้ใครบ้าง
  weight?: number; // ใช้สำหรับ score-max/fanout
  enabled: boolean;
  note?: string;
};

type KeywordRule = RuleBase & {
  type: 'keyword';
  keywords: string[];
  anyOrAll: 'any' | 'all';
};
type RegexRule = RuleBase & { type: 'regex'; pattern: string; flags?: string };
type EmbRule = RuleBase & { type: 'embedding'; minScore: number };
type LlmRule = RuleBase & {
  type: 'llm';
  routerPrompt?: string; // ใช้กับ LLM router
};

type RouteRule = KeywordRule | RegexRule | EmbRule | LlmRule;

type OrchestrationConfig = {
  id?: string;
  name: string;
  description?: string;
  strategy: 'first-match' | 'score-max' | 'fanout';
  fallbackAgentId?: string;
  agents: AgentLite[];
  rules: RouteRule[];
  status: 'draft' | 'active';
  lastUpdated: string;
};

const mockAgents: AgentLite[] = [
  {
    id: 'a1',
    name: 'Customer Support AI',
    description: 'General support & troubleshooting',
    tags: ['support'],
  },
  {
    id: 'a2',
    name: 'Billing Specialist',
    description: 'Payments, invoices, refunds',
    tags: ['billing'],
  },
  {
    id: 'a3',
    name: 'Tech RAG',
    description: 'Deep technical docs search',
    tags: ['tech', 'docs'],
  },
];

function uid(prefix = 'r'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export default function OrchestrationPage() {
  const navigate = useNavigate();
  const [availableAgents, setAvailableAgents] = React.useState<AgentLite[]>([]);
  const [loadingAgents, setLoadingAgents] = React.useState(true);

  // โหลด agents ที่เคยสร้างไว้แล้ว
  React.useEffect(() => {
    (async () => {
      try {
        // ถ้าโปรเจคคุณมี agentService.listAgents() จริง ให้ใช้บรรทัดนี้:
        // const rows = await agentService.listAgents();
        // setAvailableAgents(rows.map(r => ({ id: r.id, name: r.name, description: r.description, template_type: r.template_type })));
        // Mock fallback
        setAvailableAgents(mockAgents);
      } catch {
        setAvailableAgents(mockAgents);
      } finally {
        setLoadingAgents(false);
      }
    })();
  }, []);

  const [config, setConfig] = React.useState<OrchestrationConfig>({
    name: 'New Orchestration',
    description: '',
    strategy: 'first-match',
    fallbackAgentId: undefined,
    agents: [],
    rules: [],
    status: 'draft',
    lastUpdated: new Date().toISOString().slice(0, 10),
  });

  const [playInput, setPlayInput] = React.useState('');
  const [playResult, setPlayResult] = React.useState<{
    agentIds: string[];
    reason: string;
  } | null>(null);
  const [sortAsc, setSortAsc] = React.useState(true);

  const toggleAgent = (a: AgentLite) => {
    setConfig((c) => {
      const has = c.agents.some((x) => x.id === a.id);
      const agents = has
        ? c.agents.filter((x) => x.id !== a.id)
        : [...c.agents, a];
      const fallbackOk = agents.find((x) => x.id === c.fallbackAgentId);
      return {
        ...c,
        agents,
        fallbackAgentId: fallbackOk ? c.fallbackAgentId : undefined,
      };
    });
  };

  const addRule = (type: RouteRule['type']) => {
    const base: RuleBase = {
      id: uid(),
      type: type as any,
      enabled: true,
      targetAgentIds: [],
      weight: 1,
    };
    const rule: RouteRule =
      type === 'keyword'
        ? { ...(base as any), keywords: [], anyOrAll: 'any' }
        : type === 'regex'
        ? { ...(base as any), pattern: '', flags: 'i' }
        : type === 'embedding'
        ? { ...(base as any), minScore: 0.6 }
        : { ...(base as any), routerPrompt: DEFAULT_ROUTER_PROMPT };
    setConfig((c) => ({ ...c, rules: [...c.rules, rule] }));
  };

  const removeRule = (id: string) =>
    setConfig((c) => ({ ...c, rules: c.rules.filter((r) => r.id !== id) }));
  const updateRule = (id: string, patch: Partial<RouteRule>) =>
    setConfig((c) => ({
      ...c,
      rules: c.rules.map((r) =>
        r.id === id ? ({ ...r, ...patch } as RouteRule) : r
      ),
    }));

  const sortedRules = React.useMemo(() => {
    const arr = [...config.rules];
    return sortAsc ? arr : arr.reverse();
  }, [config.rules, sortAsc]);

  // ---- Playground routing (mock logic) ----
  const runPlayground = async () => {
    const out = await routeMessage(config, playInput);
    setPlayResult(out);
  };

  const saveDraft = async () => {
    // TODO: orchestrationService.save(config)
    setConfig((c) => ({
      ...c,
      status: 'draft',
      lastUpdated: new Date().toISOString().slice(0, 10),
    }));
    alert('Saved as draft (mock).');
  };

  const publish = async () => {
    // TODO: orchestrationService.publish(config)
    setConfig((c) => ({
      ...c,
      status: 'active',
      lastUpdated: new Date().toISOString().slice(0, 10),
    }));
    alert('Published (mock).');
  };

  return (
    <Layout breadcrumbs={[{ name: 'Dashboard' }, { name: 'Orchestration' }]}>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Multi-Agent Orchestration
          </h1>
          <p className="text-gray-600">
            Route user requests to the right agent with rules, embeddings, or an
            LLM router.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={saveDraft}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50 flex items-center"
          >
            <Save className="h-4 w-4 mr-2" /> Save Draft
          </button>
          <button
            onClick={publish}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
          >
            <Rocket className="h-4 w-4 mr-2" /> Publish
          </button>
        </div>
      </div>

      {/* Top Config */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Agents picker */}
        <div className="lg:col-span-1">
          <div className="bg-white border rounded-lg p-6">
            <div className="flex items-center mb-4">
              <Network className="h-5 w-5 text-blue-600 mr-2" />
              <h3 className="font-semibold">Agents</h3>
            </div>

            {loadingAgents ? (
              <div className="text-sm text-gray-500">Loading agents…</div>
            ) : (
              <div className="space-y-2">
                {availableAgents.map((a) => {
                  const checked = config.agents.some((x) => x.id === a.id);
                  return (
                    <label
                      key={a.id}
                      className="flex items-start gap-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAgent(a)}
                        className="mt-1"
                      />
                      <div>
                        <div className="font-medium">{a.name}</div>
                        <div className="text-xs text-gray-500">
                          {a.description || '—'}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}

            <div className="mt-4">
              <label className="text-sm text-gray-600">Fallback agent</label>
              <select
                value={config.fallbackAgentId || ''}
                onChange={(e) =>
                  setConfig((c) => ({
                    ...c,
                    fallbackAgentId: e.target.value || undefined,
                  }))
                }
                className="mt-1 w-full px-3 py-2 border rounded-lg"
              >
                <option value="">— None —</option>
                {config.agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4">
              <label className="text-sm text-gray-600">Strategy</label>
              <select
                value={config.strategy}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, strategy: e.target.value as any }))
                }
                className="mt-1 w-full px-3 py-2 border rounded-lg"
              >
                <option value="first-match">First match (rules order)</option>
                <option value="score-max">
                  Score max (keyword/embedding/llm scoring)
                </option>
                <option value="fanout">Fan-out + pick best</option>
              </select>
            </div>
          </div>
        </div>

        {/* Rules builder */}
        <div className="lg:col-span-2">
          <div className="bg-white border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <GitBranch className="h-5 w-5 text-purple-600 mr-2" />
                <h3 className="font-semibold">Routing Rules</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => addRule('keyword')}
                  className="px-3 py-1.5 border rounded-lg flex items-center text-sm"
                >
                  <Plus className="h-4 w-4 mr-1" /> Keyword
                </button>
                <button
                  onClick={() => addRule('regex')}
                  className="px-3 py-1.5 border rounded-lg text-sm"
                >
                  Regex
                </button>
                <button
                  onClick={() => addRule('embedding')}
                  className="px-3 py-1.5 border rounded-lg text-sm"
                >
                  Embedding
                </button>
                <button
                  onClick={() => addRule('llm')}
                  className="px-3 py-1.5 border rounded-lg text-sm"
                >
                  LLM Router
                </button>
                <button
                  onClick={() => setSortAsc((s) => !s)}
                  title="Toggle rule order"
                  className="px-2 py-1.5 border rounded-lg"
                >
                  {sortAsc ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {sortedRules.length === 0 ? (
              <div className="text-sm text-gray-500 p-6 border border-dashed rounded-lg">
                No rules. Add one to start.
              </div>
            ) : (
              <div className="space-y-3">
                {sortedRules.map((r, idx) => (
                  <div key={r.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium">
                        #{idx + 1} {r.type.toUpperCase()} rule
                        {!r.enabled && (
                          <span className="ml-2 text-xs text-gray-500">
                            (disabled)
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-gray-600 flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={r.enabled}
                            onChange={(e) =>
                              updateRule(r.id, { enabled: e.target.checked })
                            }
                          />
                          Enabled
                        </label>
                        <button
                          onClick={() => removeRule(r.id)}
                          className="p-1.5 rounded hover:bg-red-50 text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-3 mt-3">
                      <div className="md:col-span-2">
                        {r.type === 'keyword' && (
                          <KeywordEditor
                            rule={r as KeywordRule}
                            onChange={(patch) => updateRule(r.id, patch as any)}
                          />
                        )}
                        {r.type === 'regex' && (
                          <RegexEditor
                            rule={r as RegexRule}
                            onChange={(patch) => updateRule(r.id, patch as any)}
                          />
                        )}
                        {r.type === 'embedding' && (
                          <EmbEditor
                            rule={r as EmbRule}
                            onChange={(patch) => updateRule(r.id, patch as any)}
                          />
                        )}
                        {r.type === 'llm' && (
                          <LlmEditor
                            rule={r as LlmRule}
                            onChange={(patch) => updateRule(r.id, patch as any)}
                          />
                        )}
                      </div>

                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Targets
                        </label>
                        <select
                          multiple
                          className="w-full px-3 py-2 border rounded-lg h-28"
                          value={r.targetAgentIds}
                          onChange={(e) => {
                            const options = Array.from(
                              e.target.selectedOptions
                            ).map((o) => o.value);
                            updateRule(r.id, {
                              targetAgentIds: options,
                            } as any);
                          }}
                        >
                          {config.agents.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                        </select>

                        <label className="block text-xs text-gray-600 mt-3">
                          Weight (score/fanout)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={0.1}
                          className="w-full px-3 py-2 border rounded-lg"
                          value={r.weight ?? 1}
                          onChange={(e) =>
                            updateRule(r.id, {
                              weight: parseFloat(e.target.value),
                            } as any)
                          }
                        />
                      </div>
                    </div>

                    <input
                      placeholder="Note (optional)"
                      className="mt-3 w-full px-3 py-2 border rounded-lg text-sm"
                      value={r.note || ''}
                      onChange={(e) =>
                        updateRule(r.id, { note: e.target.value } as any)
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Playground */}
          <div className="bg-white border rounded-lg p-6 mt-8">
            <div className="flex items-center mb-3">
              <Beaker className="h-5 w-5 text-emerald-600 mr-2" />
              <h3 className="font-semibold">Playground</h3>
            </div>
            <div className="flex gap-3">
              <input
                value={playInput}
                onChange={(e) => setPlayInput(e.target.value)}
                placeholder="Type a user message to test routing…"
                className="flex-1 px-3 py-2 border rounded-lg"
              />
              <button
                onClick={runPlayground}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center"
              >
                <Search className="h-4 w-4 mr-2" /> Route
              </button>
            </div>
            {playResult && (
              <div className="mt-3 p-3 border rounded-lg bg-gray-50">
                <div className="text-sm">
                  <span className="font-medium">Selected:</span>{' '}
                  {playResult.agentIds.length
                    ? playResult.agentIds
                        .map(
                          (id) =>
                            config.agents.find((a) => a.id === id)?.name || id
                        )
                        .join(', ')
                    : '—'}
                </div>
                <div className="text-xs text-gray-600 mt-1 whitespace-pre-wrap">
                  {playResult.reason}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

/* ---------- Editors for each rule type ---------- */
function KeywordEditor({
  rule,
  onChange,
}: {
  rule: KeywordRule;
  onChange: (patch: Partial<KeywordRule>) => void;
}) {
  const [buf, setBuf] = React.useState(rule.keywords.join(', '));
  return (
    <div>
      <label className="block text-xs text-gray-600 mb-1">
        Keywords (comma-separated)
      </label>
      <input
        className="w-full px-3 py-2 border rounded-lg"
        value={buf}
        onChange={(e) => setBuf(e.target.value)}
        onBlur={() =>
          onChange({
            keywords: buf
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
          })
        }
      />
      <div className="mt-2 text-xs text-gray-600">
        Match
        <select
          className="ml-2 border rounded px-2 py-1 text-xs"
          value={rule.anyOrAll}
          onChange={(e) => onChange({ anyOrAll: e.target.value as any })}
        >
          <option value="any">any</option>
          <option value="all">all</option>
        </select>{' '}
        keyword(s)
      </div>
    </div>
  );
}

function RegexEditor({
  rule,
  onChange,
}: {
  rule: RegexRule;
  onChange: (patch: Partial<RegexRule>) => void;
}) {
  return (
    <>
      <label className="block text-xs text-gray-600 mb-1">Pattern</label>
      <input
        className="w-full px-3 py-2 border rounded-lg"
        value={rule.pattern}
        onChange={(e) => onChange({ pattern: e.target.value })}
      />
      <label className="block text-xs text-gray-600 mt-2">Flags</label>
      <input
        className="w-full px-3 py-2 border rounded-lg"
        value={rule.flags || ''}
        onChange={(e) => onChange({ flags: e.target.value })}
      />
    </>
  );
}

function EmbEditor({
  rule,
  onChange,
}: {
  rule: EmbRule;
  onChange: (patch: Partial<EmbRule>) => void;
}) {
  return (
    <>
      <div className="text-xs text-gray-600 mb-1">
        Minimum similarity score (0–1)
      </div>
      <input
        type="number"
        min={0}
        max={1}
        step={0.05}
        className="w-full px-3 py-2 border rounded-lg"
        value={rule.minScore}
        onChange={(e) => onChange({ minScore: parseFloat(e.target.value) })}
      />
      <div className="text-[11px] text-gray-500 mt-1">
        * ในตัวอย่างนี้คำนวณด้วย string-similarity (mock) — สามารถต่อ embedding
        จริงภายหลัง
      </div>
    </>
  );
}

function LlmEditor({
  rule,
  onChange,
}: {
  rule: LlmRule;
  onChange: (patch: Partial<LlmRule>) => void;
}) {
  return (
    <>
      <label className="block text-xs text-gray-600 mb-1">Router Prompt</label>
      <textarea
        rows={5}
        className="w-full px-3 py-2 border rounded-lg font-mono text-xs"
        value={rule.routerPrompt || DEFAULT_ROUTER_PROMPT}
        onChange={(e) => onChange({ routerPrompt: e.target.value })}
      />
      <div className="text-[11px] text-gray-500 mt-1">
        * ตอนนี้เป็น mock — หากต่อ LLM จริง ให้เรียกโมเดลถูก/เร็ว (เช่น
        gpt-4o-mini) แล้ว parse JSON
      </div>
    </>
  );
}

/* ---------- Router core (mock) ---------- */
const DEFAULT_ROUTER_PROMPT = `You are a router. Given a user message and a list of agents with descriptions,
choose the best agent id(s) and explain briefly. Output JSON:
{"agent_ids":["a1"], "reason":"..."}.

If unsure, return the fallback only.`;

async function routeMessage(
  cfg: OrchestrationConfig,
  input: string
): Promise<{ agentIds: string[]; reason: string }> {
  const reasons: string[] = [];
  const enabledRules = cfg.rules.filter((r) => r.enabled);

  const scoreMap = new Map<string, number>(); // agentId -> score
  const pushScore = (ids: string[], s: number, why: string) => {
    ids.forEach((id) => scoreMap.set(id, (scoreMap.get(id) || 0) + s));
    reasons.push(why + ` (+${s.toFixed(2)} to ${ids.join(',')})`);
  };

  // 1) FIRST-MATCH (short-circuit)
  if (cfg.strategy === 'first-match') {
    for (const r of enabledRules) {
      const m = evalRule(r, input, cfg);
      if (m.matched && r.targetAgentIds.length) {
        reasons.push(m.reason);
        return { agentIds: r.targetAgentIds, reason: reasons.join('\n') };
      }
    }
    return {
      agentIds: cfg.fallbackAgentId ? [cfg.fallbackAgentId] : [],
      reason: reasons.concat('No rule matched → fallback').join('\n'),
    };
  }

  // 2) SCORE-MAX / FANOUT: accumulate scores
  for (const r of enabledRules) {
    const m = evalRule(r, input, cfg);
    reasons.push(m.reason);
    if (m.matched && r.targetAgentIds.length) {
      // base score
      pushScore(
        r.targetAgentIds,
        (r.weight ?? 1) * m.score,
        `Rule ${r.type} matched`
      );
    }
  }

  if (!scoreMap.size) {
    return {
      agentIds: cfg.fallbackAgentId ? [cfg.fallbackAgentId] : [],
      reason: reasons.concat('No scores → fallback').join('\n'),
    };
  }

  if (cfg.strategy === 'score-max') {
    // pick max
    let bestId = '';
    let best = -Infinity;
    for (const [id, s] of scoreMap.entries())
      if (s > best) {
        best = s;
        bestId = id;
      }
    return {
      agentIds: [bestId],
      reason: reasons
        .concat(`Pick max score: ${best.toFixed(2)} by ${bestId}`)
        .join('\n'),
    };
  }

  // fanout → ส่งหลายตัว (ที่มีคะแนน > 0.5*max) แล้ว “เลือกผลลัพธ์ที่ดีที่สุด” (ที่นี่โมครวมให้เฉยๆ)
  const maxScore = Math.max(...Array.from(scoreMap.values()));
  const selected = Array.from(scoreMap.entries())
    .filter(([_, s]) => s >= 0.5 * maxScore)
    .map(([id]) => id);
  return {
    agentIds: selected,
    reason: reasons.concat(`Fan-out to: ${selected.join(', ')}`).join('\n'),
  };
}

/* ---- eval แต่ละ rule (mock) ---- */
function evalRule(
  rule: RouteRule,
  input: string,
  cfg: OrchestrationConfig
): { matched: boolean; score: number; reason: string } {
  const text = input.toLowerCase();
  if (rule.type === 'keyword') {
    const kw = rule.keywords.map((k) => k.toLowerCase());
    const hit = kw.filter((k) => text.includes(k));
    const matched =
      rule.anyOrAll === 'all'
        ? hit.length === kw.length && kw.length > 0
        : hit.length > 0;
    const score = hit.length
      ? Math.min(1, hit.length / Math.max(1, kw.length))
      : 0;
    return { matched, score, reason: `Keyword hit: [${hit.join(', ')}]` };
  }
  if (rule.type === 'regex') {
    try {
      const re = new RegExp(rule.pattern, rule.flags || 'i');
      const matched = re.test(input);
      return {
        matched,
        score: matched ? 1 : 0,
        reason: `Regex ${matched ? 'matched' : 'not matched'}`,
      };
    } catch {
      return { matched: false, score: 0, reason: 'Regex invalid' };
    }
  }
  if (rule.type === 'embedding') {
    // mock similarity: overlap of words (Jaccard-like)
    const score = mockSimilarity(input, cfg, rule.targetAgentIds);
    const matched = score >= (rule.minScore ?? 0.6);
    return {
      matched,
      score,
      reason: `Embedding-like score=${score.toFixed(2)} (min=${rule.minScore})`,
    };
  }
  // LLM router (mock): ถ้ามีคำว่า refund/billing → ชี้ไป billing, ถ้า doc/api → Tech RAG, อื่น ๆ support
  const guess = llmRouterMock(input, cfg);
  const matched = guess.agentIds.length > 0;
  const score = matched ? 0.8 : 0;
  return { matched, score, reason: `LLM-router guess: ${guess.reason}` };
}

function mockSimilarity(
  input: string,
  cfg: OrchestrationConfig,
  targets: string[]
): number {
  const words = new Set(input.toLowerCase().split(/\W+/).filter(Boolean));
  let best = 0;
  for (const id of targets) {
    const info = cfg.agents.find((a) => a.id === id);
    const bag = new Set(
      (info?.description || info?.name || '')
        .toLowerCase()
        .split(/\W+/)
        .filter(Boolean)
    );
    const inter = Array.from(words).filter((w) => bag.has(w)).length;
    const union = new Set([...Array.from(words), ...Array.from(bag)]).size || 1;
    best = Math.max(best, inter / union);
  }
  return best;
}

function llmRouterMock(
  input: string,
  cfg: OrchestrationConfig
): { agentIds: string[]; reason: string } {
  const t = input.toLowerCase();
  const findByName = (frag: string) =>
    cfg.agents.find((a) => a.name.toLowerCase().includes(frag))?.id;
  if (/refund|charge|invoice|billing/.test(t)) {
    const id = findByName('billing') || cfg.fallbackAgentId || '';
    return { agentIds: id ? [id] : [], reason: 'billing keywords' };
  }
  if (/api|docs?|error code|stack trace/.test(t)) {
    const id =
      cfg.agents.find((a) => /rag|doc|tech/i.test(a.name))?.id ||
      cfg.fallbackAgentId ||
      '';
    return { agentIds: id ? [id] : [], reason: 'technical/docs keywords' };
  }
  const id =
    cfg.agents.find((a) => /support/i.test(a.name))?.id ||
    cfg.fallbackAgentId ||
    '';
  return { agentIds: id ? [id] : [], reason: 'default to general support' };
}
