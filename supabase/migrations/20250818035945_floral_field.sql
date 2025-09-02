/*
  # Add INSERT policy for agents table

  1. Security
    - Add policy for authenticated users to insert their own agents
    - Ensures users can only create agents with their own user_id
*/

-- Add INSERT policy for agents table
CREATE POLICY "Users can insert their own agents"
  ON agents
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);