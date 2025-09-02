// Mock data for demo purposes
export interface Agent {
  id: string;
  name: string;
  description?: string;
  template_type: 'rag' | 'mcp' | 'openapi';
  model: string;
  interface_type: 'chat' | 'voice';
  system_prompt?: string;
  temperature: number;
  max_tokens: number;
  top_p: number;
  frequency_penalty: number;
  presence_penalty: number;
  guardrails: Record<string, any>;
  mcp_config: Record<string, any>;
  openapi_config: Record<string, any>;
  rag_config: Record<string, any>;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface CreateAgentData {
  name: string;
  description?: string;
  template_type: 'rag' | 'mcp' | 'openapi';
  model: string;
  interface_type: 'chat' | 'voice';
  system_prompt?: string;
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  guardrails?: Record<string, any>;
  mcp_config?: Record<string, any>;
  openapi_config?: Record<string, any>;
  rag_config?: Record<string, any>;
  status?: 'draft' | 'active' | 'archived';
}

// Mock data storage
let mockAgents: Agent[] = [
  {
    id: '1',
    name: 'Customer Support AI',
    description: 'Handles customer inquiries and support tickets',
    template_type: 'rag',
    model: 'GPT-4',
    interface_type: 'chat',
    system_prompt: 'You are a helpful customer support assistant.',
    temperature: 0.7,
    max_tokens: 1000,
    top_p: 1.0,
    frequency_penalty: 0.0,
    presence_penalty: 0.0,
    guardrails: {},
    mcp_config: {},
    openapi_config: {},
    rag_config: { knowledgeBase: 'support-docs' },
    status: 'active',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z',
    user_id: 'demo-user'
  },
  {
    id: '2',
    name: 'Sales Assistant',
    description: 'Helps with sales inquiries and lead qualification',
    template_type: 'mcp',
    model: 'Claude-3',
    interface_type: 'chat',
    system_prompt: 'You are a sales assistant that helps qualify leads.',
    temperature: 0.8,
    max_tokens: 1500,
    top_p: 0.9,
    frequency_penalty: 0.1,
    presence_penalty: 0.1,
    guardrails: {},
    mcp_config: { servers: ['crm-server'] },
    openapi_config: {},
    rag_config: {},
    status: 'active',
    created_at: '2024-01-14T15:30:00Z',
    updated_at: '2024-01-14T15:30:00Z',
    user_id: 'demo-user'
  },
  {
    id: '3',
    name: 'Documentation Helper',
    description: 'Answers questions about product documentation',
    template_type: 'rag',
    model: 'GPT-4',
    interface_type: 'chat',
    system_prompt: 'You help users find information in documentation.',
    temperature: 0.5,
    max_tokens: 800,
    top_p: 1.0,
    frequency_penalty: 0.0,
    presence_penalty: 0.0,
    guardrails: {},
    mcp_config: {},
    openapi_config: {},
    rag_config: { knowledgeBase: 'product-docs' },
    status: 'draft',
    created_at: '2024-01-12T09:15:00Z',
    updated_at: '2024-01-12T09:15:00Z',
    user_id: 'demo-user'
  }
];

// Mock user for demo
const mockUser = {
  id: 'demo-user',
  email: 'demo@example.com'
};

// Mock Supabase client
export const supabase = {
  auth: {
    getUser: async () => ({
      data: { user: mockUser },
      error: null
    })
  }
};

// Agent service functions with mock data
export const agentService = {
  // Create a new agent
  async createAgent(data: CreateAgentData): Promise<Agent> {
    const newAgent: Agent = {
      id: Date.now().toString(),
      ...data,
      temperature: data.temperature ?? 0.7,
      max_tokens: data.max_tokens ?? 1000,
      top_p: data.top_p ?? 1.0,
      frequency_penalty: data.frequency_penalty ?? 0.0,
      presence_penalty: data.presence_penalty ?? 0.0,
      guardrails: data.guardrails ?? {},
      mcp_config: data.mcp_config ?? {},
      openapi_config: data.openapi_config ?? {},
      rag_config: data.rag_config ?? {},
      status: data.status ?? 'draft',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user_id: mockUser.id
    };

    mockAgents.push(newAgent);
    return newAgent;
  },

  // Get all agents for the current user
  async getAgents(): Promise<Agent[]> {
    return mockAgents.filter(agent => agent.user_id === mockUser.id);
  },

  // Get a specific agent by ID
  async getAgent(id: string): Promise<Agent> {
    const agent = mockAgents.find(a => a.id === id && a.user_id === mockUser.id);
    if (!agent) {
      throw new Error('Agent not found');
    }
    return agent;
  },

  // Update an agent
  async updateAgent(id: string, data: Partial<CreateAgentData>): Promise<Agent> {
    const agentIndex = mockAgents.findIndex(a => a.id === id && a.user_id === mockUser.id);
    if (agentIndex === -1) {
      throw new Error('Agent not found');
    }

    mockAgents[agentIndex] = {
      ...mockAgents[agentIndex],
      ...data,
      updated_at: new Date().toISOString()
    };

    return mockAgents[agentIndex];
  },

  // Delete an agent
  async deleteAgent(id: string): Promise<void> {
    const agentIndex = mockAgents.findIndex(a => a.id === id && a.user_id === mockUser.id);
    if (agentIndex === -1) {
      throw new Error('Agent not found');
    }
    mockAgents.splice(agentIndex, 1);
  },

  // Publish an agent (change status to active)
  async publishAgent(id: string): Promise<Agent> {
    return this.updateAgent(id, { status: 'active' });
  },

  // Archive an agent
  async archiveAgent(id: string): Promise<Agent> {
    return this.updateAgent(id, { status: 'archived' });
  }
};