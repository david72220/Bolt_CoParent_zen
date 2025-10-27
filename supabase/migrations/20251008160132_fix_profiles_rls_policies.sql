/*
  # Fix Profiles RLS Policies - Remove Infinite Recursion

  ## Changes
  This migration fixes the infinite recursion issue in the profiles table RLS policies.
  
  ## Problem
  The previous policies used `auth.jwt()->>'email'` which caused a recursive lookup
  on the profiles table, creating an infinite loop.
  
  ## Solution
  Use `auth.uid()` directly instead, which returns the authenticated user's ID
  without requiring a database lookup.
  
  ## Updated Policies
  - Users can view own profile (using auth.uid())
  - Users can update own profile (using auth.uid())
  - Anyone can create a profile (for initial signup)
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Anyone can create a profile" ON profiles;

-- Create corrected policies using auth.uid() directly
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());
