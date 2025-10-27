/*
  # CoParent Zen Database Schema

  ## Overview
  This migration creates the complete database schema for the CoParent Zen application,
  including user management, partnership connections, invitations, and shared data.

  ## New Tables

  ### `profiles`
  User profile information linked to Supabase Auth
  - `id` (uuid, primary key) - Links to auth.users
  - `email` (text, unique) - User email address
  - `name` (text) - User display name
  - `language` (text) - Preferred language code
  - `is_premium` (boolean) - Premium subscription status
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `partnerships`
  Connections between two co-parents
  - `id` (uuid, primary key) - Partnership identifier
  - `parent1_id` (uuid, foreign key) - First parent user ID
  - `parent2_id` (uuid, foreign key) - Second parent user ID
  - `status` (text) - Connection status: 'active', 'pending', 'declined'
  - `created_at` (timestamptz) - Partnership creation date
  - `updated_at` (timestamptz) - Last update timestamp

  ### `invitations`
  Temporary invitation links for connecting co-parents
  - `id` (uuid, primary key) - Invitation identifier
  - `sender_id` (uuid, foreign key) - User who sent the invitation
  - `recipient_email` (text) - Email of the invited co-parent
  - `token` (text, unique) - Unique invitation token for the link
  - `status` (text) - Invitation status: 'pending', 'accepted', 'expired'
  - `expires_at` (timestamptz) - Expiration date (7 days from creation)
  - `created_at` (timestamptz) - Invitation creation date

  ### `calendar_events`
  Shared calendar events for custody scheduling
  - `id` (uuid, primary key) - Event identifier
  - `partnership_id` (uuid, foreign key) - Associated partnership
  - `title` (text) - Event title
  - `description` (text, nullable) - Event description
  - `event_date` (date) - Date of the event
  - `event_time` (time) - Time of the event
  - `parent_id` (uuid, foreign key) - Responsible parent
  - `child_name` (text) - Child's name
  - `status` (text) - Event status: 'confirmed', 'pending', 'declined'
  - `created_by` (uuid, foreign key) - User who created the event
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `expenses`
  Shared expenses between co-parents
  - `id` (uuid, primary key) - Expense identifier
  - `partnership_id` (uuid, foreign key) - Associated partnership
  - `title` (text) - Expense description
  - `amount` (decimal) - Expense amount
  - `category` (text) - Expense category
  - `expense_date` (date) - Date of the expense
  - `paid_by` (uuid, foreign key) - Parent who paid
  - `child_name` (text) - Child's name
  - `status` (text) - Status: 'approved', 'pending', 'declined'
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `messages`
  Messages between co-parents (original and AI-reformulated)
  - `id` (uuid, primary key) - Message identifier
  - `partnership_id` (uuid, foreign key) - Associated partnership
  - `sender_id` (uuid, foreign key) - Message sender
  - `original_text` (text) - Original message text
  - `reformulated_text` (text, nullable) - AI-reformulated version
  - `sent` (boolean) - Whether the message was sent
  - `created_at` (timestamptz) - Creation timestamp

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Users can only access data related to their partnerships
  - Invitations can be viewed by sender and used by recipient
  - All authenticated users can create profiles and invitations
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text,
  language text DEFAULT 'en',
  is_premium boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create partnerships table
CREATE TABLE IF NOT EXISTS partnerships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent1_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  parent2_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  status text DEFAULT 'active' CHECK (status IN ('active', 'pending', 'declined')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT different_parents CHECK (parent1_id != parent2_id),
  CONSTRAINT unique_partnership UNIQUE (parent1_id, parent2_id)
);

-- Create invitations table
CREATE TABLE IF NOT EXISTS invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  recipient_email text NOT NULL,
  token text UNIQUE NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  created_at timestamptz DEFAULT now()
);

-- Create calendar_events table
CREATE TABLE IF NOT EXISTS calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partnership_id uuid REFERENCES partnerships(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  event_date date NOT NULL,
  event_time time NOT NULL,
  parent_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  child_name text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('confirmed', 'pending', 'declined')),
  created_by uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create expenses table
CREATE TABLE IF NOT EXISTS expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partnership_id uuid REFERENCES partnerships(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  amount decimal(10, 2) NOT NULL,
  category text NOT NULL,
  expense_date date NOT NULL,
  paid_by uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  child_name text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('approved', 'pending', 'declined')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partnership_id uuid REFERENCES partnerships(id) ON DELETE CASCADE NOT NULL,
  sender_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  original_text text NOT NULL,
  reformulated_text text,
  sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE partnerships ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email'));

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email'))
  WITH CHECK (id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email'));

CREATE POLICY "Anyone can create a profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Partnerships policies
CREATE POLICY "Users can view own partnerships"
  ON partnerships FOR SELECT
  TO authenticated
  USING (
    parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
  );

CREATE POLICY "Users can create partnerships"
  ON partnerships FOR INSERT
  TO authenticated
  WITH CHECK (
    parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
  );

CREATE POLICY "Users can update own partnerships"
  ON partnerships FOR UPDATE
  TO authenticated
  USING (
    parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
  )
  WITH CHECK (
    parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
  );

-- Invitations policies
CREATE POLICY "Users can view own sent invitations"
  ON invitations FOR SELECT
  TO authenticated
  USING (sender_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email'));

CREATE POLICY "Users can view invitations sent to their email"
  ON invitations FOR SELECT
  TO authenticated
  USING (recipient_email = auth.jwt()->>'email');

CREATE POLICY "Users can create invitations"
  ON invitations FOR INSERT
  TO authenticated
  WITH CHECK (sender_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email'));

CREATE POLICY "Users can update invitations they received"
  ON invitations FOR UPDATE
  TO authenticated
  USING (recipient_email = auth.jwt()->>'email')
  WITH CHECK (recipient_email = auth.jwt()->>'email');

-- Calendar events policies
CREATE POLICY "Partners can view shared calendar events"
  ON calendar_events FOR SELECT
  TO authenticated
  USING (
    partnership_id IN (
      SELECT id FROM partnerships
      WHERE parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
      OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    )
  );

CREATE POLICY "Partners can create calendar events"
  ON calendar_events FOR INSERT
  TO authenticated
  WITH CHECK (
    partnership_id IN (
      SELECT id FROM partnerships
      WHERE parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
      OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    )
  );

CREATE POLICY "Partners can update calendar events"
  ON calendar_events FOR UPDATE
  TO authenticated
  USING (
    partnership_id IN (
      SELECT id FROM partnerships
      WHERE parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
      OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    )
  )
  WITH CHECK (
    partnership_id IN (
      SELECT id FROM partnerships
      WHERE parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
      OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    )
  );

-- Expenses policies
CREATE POLICY "Partners can view shared expenses"
  ON expenses FOR SELECT
  TO authenticated
  USING (
    partnership_id IN (
      SELECT id FROM partnerships
      WHERE parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
      OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    )
  );

CREATE POLICY "Partners can create expenses"
  ON expenses FOR INSERT
  TO authenticated
  WITH CHECK (
    partnership_id IN (
      SELECT id FROM partnerships
      WHERE parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
      OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    )
  );

CREATE POLICY "Partners can update expenses"
  ON expenses FOR UPDATE
  TO authenticated
  USING (
    partnership_id IN (
      SELECT id FROM partnerships
      WHERE parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
      OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    )
  )
  WITH CHECK (
    partnership_id IN (
      SELECT id FROM partnerships
      WHERE parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
      OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    )
  );

-- Messages policies
CREATE POLICY "Partners can view shared messages"
  ON messages FOR SELECT
  TO authenticated
  USING (
    partnership_id IN (
      SELECT id FROM partnerships
      WHERE parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
      OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    )
  );

CREATE POLICY "Partners can create messages"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (
    partnership_id IN (
      SELECT id FROM partnerships
      WHERE parent1_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
      OR parent2_id = (SELECT id FROM profiles WHERE email = auth.jwt()->>'email')
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_partnerships_parent1 ON partnerships(parent1_id);
CREATE INDEX IF NOT EXISTS idx_partnerships_parent2 ON partnerships(parent2_id);
CREATE INDEX IF NOT EXISTS idx_invitations_token ON invitations(token);
CREATE INDEX IF NOT EXISTS idx_invitations_recipient_email ON invitations(recipient_email);
CREATE INDEX IF NOT EXISTS idx_calendar_events_partnership ON calendar_events(partnership_id);
CREATE INDEX IF NOT EXISTS idx_expenses_partnership ON expenses(partnership_id);
CREATE INDEX IF NOT EXISTS idx_messages_partnership ON messages(partnership_id);
