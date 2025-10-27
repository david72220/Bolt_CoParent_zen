/*
  # Add delete policy for invitations

  1. Changes
    - Add DELETE policy to allow users to delete their own sent invitations
  
  2. Security
    - Users can only delete invitations they created (sender_id matches their profile)
    - Ensures users cannot delete invitations sent by others
*/

CREATE POLICY "Users can delete their own sent invitations"
  ON invitations FOR DELETE
  TO authenticated
  USING (sender_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email'));
