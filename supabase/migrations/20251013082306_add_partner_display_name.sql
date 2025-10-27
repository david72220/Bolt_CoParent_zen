/*
  # Add partner display name field

  1. Changes
    - Add partner_display_name column to profiles table
    - This allows users to customize how they see their partner's name in the app
  
  2. Notes
    - This is a personal preference field
    - Does not affect the partner's actual profile name
    - Can be different for each user viewing their partner
*/

-- Add partner_display_name column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'partner_display_name'
  ) THEN
    ALTER TABLE profiles ADD COLUMN partner_display_name text;
  END IF;
END $$;
