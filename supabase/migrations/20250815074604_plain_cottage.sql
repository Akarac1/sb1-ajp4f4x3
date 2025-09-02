/*
  # Create agents table and related tables

  1. New Tables
    - `agents`
      - `id` (uuid, primary key)
      - `name` (text, required)
      - `description` (text)
      - `template_type` (text, required)
      - `model` (text, required)
      - `interface_type` (text, required)
      - `system_prompt` (text)
      - `temperature` (numeric)
      - `max_tokens` (integer)
      - `top_p` (numeric)
      - `frequency_penalty` (numeric)
      - `presence_penalty` (numeric)
      - `guardrails` (jsonb)
      - `mcp_config` (jsonb)
      - `openapi_config` (jsonb)
      - `rag_config` (jsonb)
      - `status` (text, default 'draft')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
      - `user_id` (uuid, foreign key to auth.users)

  2. Security
    - Enable RLS on `agents` table
    - Add policies for authenticated users to manage their own agents
*/

CREATE TABLE IF NOT EXISTS agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  template_type text NOT NULL CHECK (template_type IN ('rag', 'mcp', 'openapi')),
  model text NOT NULL,
  interface_type text NOT NULL CHECK (interface_type IN ('chat', 'voice')),
  system_prompt text,
  temperature numeric DEFAULT 0.7 CHECK (temperature >= 0 AND temperature <= 2),
  max_tokens integer DEFAULT 1000 CHECK (max_tokens > 0),
  top_p numeric DEFAULT 1.0 CHECK (top_p >= 0 AND top_p <= 1),
  frequency_penalty numeric DEFAULT 0.0 CHECK (frequency_penalty >= -2 AND frequency_penalty <= 2),
  presence_penalty numeric DEFAULT 0.0 CHECK (presence_penalty >= -2 AND presence_penalty <= 2),
  guardrails jsonb DEFAULT '{}',
  mcp_config jsonb DEFAULT '{}',
  openapi_config jsonb DEFAULT '{}',
  rag_config jsonb DEFAULT '{}',
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Enable RLS
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own agents"
  ON agents
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own agents"
  ON agents
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own agents"
  ON agents
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own agents"
  ON agents
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_agents_updated_at
  BEFORE UPDATE ON agents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_agents_user_id ON agents(user_id);
CREATE INDEX IF NOT EXISTS idx_agents_status ON agents(status);
CREATE INDEX IF NOT EXISTS idx_agents_template_type ON agents(template_type);
CREATE INDEX IF NOT EXISTS idx_agents_created_at ON agents(created_at DESC);