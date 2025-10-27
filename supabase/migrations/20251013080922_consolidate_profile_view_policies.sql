/*
  # Consolidate profile view policies

  1. Changes
    - Remove duplicate "Users can view own profile" policy
    - Keep only the comprehensive "Users can view partner profile" policy
    - This policy already includes viewing own profile (id = auth.uid())
  
  2. Security
    - No change in security level
    - Users can view their own profile and their active partner's profile
*/

-- Drop the old redundant policy
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
