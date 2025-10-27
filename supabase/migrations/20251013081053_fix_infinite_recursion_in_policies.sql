/*
  # Fix infinite recursion in RLS policies

  1. Changes
    - Drop the problematic consolidated policy
    - Create two separate, simple policies without recursion
    - One for viewing own profile (simple check)
    - One for viewing partner profile (without joining back to profiles)
  
  2. Security
    - Users can view their own profile
    - Users can view their active partner's profile
    - No circular references to avoid infinite recursion
*/

-- Drop the problematic policy that causes infinite recursion
DROP POLICY IF EXISTS "Users can view partner profile" ON profiles;

-- Simple policy for own profile (no recursion)
CREATE POLICY "Users can view own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Simple policy for partner profile (no recursion - just check partnerships)
CREATE POLICY "Users can view their active partner profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM partnerships
      WHERE partnerships.status = 'active'
      AND (
        (partnerships.parent1_id = auth.uid() AND partnerships.parent2_id = profiles.id)
        OR
        (partnerships.parent2_id = auth.uid() AND partnerships.parent1_id = profiles.id)
      )
    )
  );
