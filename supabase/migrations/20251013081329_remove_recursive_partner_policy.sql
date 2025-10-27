/*
  # Remove recursive partner profile policy

  1. Changes
    - Remove the policy that causes infinite recursion
    - Users can only view their own profile via RLS
    - Partner profile access will be handled at the application level
  
  2. Security
    - Users can view their own profile
    - Application code will fetch partner data separately using service role
*/

-- Drop the problematic recursive policy
DROP POLICY IF EXISTS "Users can view their active partner profile" ON profiles;
