/*
  # Fix partner profile view policy

  1. Changes
    - Drop the existing partner profile view policy that causes 500 errors
    - Recreate it with better optimization
  
  2. Security
    - Maintains same security level
    - Users can only view their own profile and their active partner's profile
*/

-- Drop the problematic policy
DROP POLICY IF EXISTS "Users can view partner profile" ON profiles;

-- Recreate with better structure
CREATE POLICY "Users can view partner profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid() 
    OR 
    id IN (
      SELECT CASE 
        WHEN parent1_id = auth.uid() THEN parent2_id
        WHEN parent2_id = auth.uid() THEN parent1_id
      END
      FROM partnerships
      WHERE status = 'active'
        AND (parent1_id = auth.uid() OR parent2_id = auth.uid())
    )
  );
