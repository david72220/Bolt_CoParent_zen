/*
  # Add 'disconnected' status to partnerships

  ## Changes
  - Drop existing check constraint on partnerships.status
  - Add new check constraint that includes 'disconnected' status
  
  ## Valid Status Values
  After this migration, partnerships.status can be:
  - 'pending': Partnership invitation sent but not yet accepted
  - 'active': Partnership is active and both partners are connected
  - 'declined': Partnership invitation was declined
  - 'disconnected': Partnership was active but has been disconnected by one partner
*/

-- Drop the existing check constraint
ALTER TABLE partnerships 
DROP CONSTRAINT IF EXISTS partnerships_status_check;

-- Add new check constraint with 'disconnected' status
ALTER TABLE partnerships
ADD CONSTRAINT partnerships_status_check 
CHECK (status IN ('active', 'pending', 'declined', 'disconnected'));
