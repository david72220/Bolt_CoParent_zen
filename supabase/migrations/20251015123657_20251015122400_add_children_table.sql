/*
  # Add Children Management

  ## Purpose
  Allow co-parents to manage a shared list of children instead of typing names manually.

  ## New Tables

  ### `children`
  Shared list of children for a partnership
  - `id` (uuid, primary key) - Child identifier
  - `partnership_id` (uuid, foreign key) - Associated partnership
  - `name` (text) - Child's first name
  - `birth_date` (date, nullable) - Child's date of birth (optional)
  - `created_at` (timestamptz) - Record creation timestamp
  - `created_by` (uuid, foreign key) - Parent who added the child

  ## Security
  - Enable RLS on `children` table
  - Partners in the partnership can view all children
  - Both partners can add children
  - Both partners can update and delete children
*/

-- Create children table
CREATE TABLE IF NOT EXISTS children (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partnership_id uuid NOT NULL REFERENCES partnerships(id) ON DELETE CASCADE,
  name text NOT NULL,
  birth_date date,
  created_at timestamptz DEFAULT now(),
  created_by uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE
);

-- Enable RLS
ALTER TABLE children ENABLE ROW LEVEL SECURITY;

-- Partners can view all children in their partnership
CREATE POLICY "Partners can view children"
  ON children FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM partnerships
      WHERE partnerships.id = children.partnership_id
      AND (partnerships.parent1_id = auth.uid() OR partnerships.parent2_id = auth.uid())
      AND partnerships.status = 'active'
    )
  );

-- Partners can add children to their partnership
CREATE POLICY "Partners can add children"
  ON children FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM partnerships
      WHERE partnerships.id = children.partnership_id
      AND (partnerships.parent1_id = auth.uid() OR partnerships.parent2_id = auth.uid())
      AND partnerships.status = 'active'
    )
  );

-- Partners can update children in their partnership
CREATE POLICY "Partners can update children"
  ON children FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM partnerships
      WHERE partnerships.id = children.partnership_id
      AND (partnerships.parent1_id = auth.uid() OR partnerships.parent2_id = auth.uid())
      AND partnerships.status = 'active'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM partnerships
      WHERE partnerships.id = children.partnership_id
      AND (partnerships.parent1_id = auth.uid() OR partnerships.parent2_id = auth.uid())
      AND partnerships.status = 'active'
    )
  );

-- Partners can delete children from their partnership
CREATE POLICY "Partners can delete children"
  ON children FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM partnerships
      WHERE partnerships.id = children.partnership_id
      AND (partnerships.parent1_id = auth.uid() OR partnerships.parent2_id = auth.uid())
      AND partnerships.status = 'active'
    )
  );

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_children_partnership_id ON children(partnership_id);
