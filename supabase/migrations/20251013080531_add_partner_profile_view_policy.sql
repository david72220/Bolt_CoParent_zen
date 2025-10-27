/*
  # Add policy to view partner's profile

  1. Changes
    - Add new RLS policy on `profiles` table
    - Allow users to view their partner's profile
    - Policy checks if there's an active partnership between the user and the profile owner
  
  2. Security
    - Users can only view profiles of their active partners
    - Must be authenticated
    - Partnership must have status 'active'
*/

-- Create policy to allow viewing partner's profile
CREATE POLICY "Users can view partner profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 
      FROM partnerships
      WHERE partnerships.status = 'active'
        AND (
          (partnerships.parent1_id = auth.uid() AND partnerships.parent2_id = profiles.id)
          OR
          (partnerships.parent2_id = auth.uid() AND partnerships.parent1_id = profiles.id)
        )
    )
  );
