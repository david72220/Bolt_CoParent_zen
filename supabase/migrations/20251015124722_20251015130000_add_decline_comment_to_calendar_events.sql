/*
  # Add Decline Comment to Calendar Events

  ## Purpose
  Allow parents to provide a comment when declining an event, with AI reformulation
  for benevolent communication.

  ## Changes
  1. New Columns
    - `decline_comment` (text, nullable) - Original comment when event is declined
    - `decline_comment_reformulated` (text, nullable) - AI-reformulated benevolent version

  ## Notes
  - These columns are only filled when status is 'declined'
  - The reformulated version is shown to the other parent
  - Similar to the message reformulation system
*/

-- Add decline comment columns to calendar_events
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'calendar_events' AND column_name = 'decline_comment'
  ) THEN
    ALTER TABLE calendar_events ADD COLUMN decline_comment text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'calendar_events' AND column_name = 'decline_comment_reformulated'
  ) THEN
    ALTER TABLE calendar_events ADD COLUMN decline_comment_reformulated text;
  END IF;
END $$;
