/*
  # Event Registration System Database Schema

  1. New Tables
    - `events`
      - `id` (uuid, primary key)
      - `title` (text)
      - `description` (text)
      - `event_date` (timestamptz)
      - `location` (text)
      - `capacity` (integer)
      - `registered_count` (integer, default 0)
      - `category` (text)
      - `image_url` (text)
      - `created_by` (uuid, references auth.users)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `registrations`
      - `id` (uuid, primary key)
      - `event_id` (uuid, references events)
      - `user_id` (uuid, references auth.users)
      - `status` (text, default 'registered')
      - `registered_at` (timestamptz)

    - `profiles`
      - `id` (uuid, primary key, references auth.users)
      - `full_name` (text)
      - `email` (text)
      - `role` (text, default 'student')
      - `student_id` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Admin policies for event management
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  role text DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  student_id text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  event_date timestamptz NOT NULL,
  location text NOT NULL,
  capacity integer NOT NULL CHECK (capacity > 0),
  registered_count integer DEFAULT 0 CHECK (registered_count >= 0),
  category text NOT NULL,
  image_url text,
  created_by uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Create registrations table
CREATE TABLE IF NOT EXISTS registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid REFERENCES events(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  status text DEFAULT 'registered' CHECK (status IN ('registered', 'cancelled', 'waitlist')),
  registered_at timestamptz DEFAULT now(),
  UNIQUE(event_id, user_id)
);

ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Events policies
CREATE POLICY "Anyone can view events"
  ON events
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can create events"
  ON events
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update events"
  ON events
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete events"
  ON events
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Registrations policies
CREATE POLICY "Users can view own registrations"
  ON registrations
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all registrations"
  ON registrations
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Users can create own registrations"
  ON registrations
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own registrations"
  ON registrations
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

-- Function to update registered_count
CREATE OR REPLACE FUNCTION update_event_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE events 
    SET registered_count = registered_count + 1 
    WHERE id = NEW.event_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE events 
    SET registered_count = registered_count - 1 
    WHERE id = OLD.event_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update registered_count
CREATE TRIGGER update_event_count_trigger
  AFTER INSERT OR DELETE ON registrations
  FOR EACH ROW
  EXECUTE FUNCTION update_event_count();

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Insert sample data
INSERT INTO profiles (id, full_name, email, role) VALUES 
  ('00000000-0000-0000-0000-000000000001', 'Admin User', 'admin@university.edu', 'admin')
ON CONFLICT (id) DO NOTHING;

INSERT INTO events (id, title, description, event_date, location, capacity, category, image_url, created_by) VALUES
  (
    gen_random_uuid(),
    'Tech Innovation Summit 2025',
    'Join us for an exciting day of cutting-edge technology presentations, networking, and hands-on workshops. Learn about the latest trends in AI, blockchain, and sustainable tech from industry leaders.',
    '2025-02-15 14:00:00+00',
    'Engineering Building - Hall A',
    150,
    'Technology',
    'https://images.pexels.com/photos/1181298/pexels-photo-1181298.jpeg?auto=compress&cs=tinysrgb&w=800',
    '00000000-0000-0000-0000-000000000001'
  ),
  (
    gen_random_uuid(),
    'Annual Career Fair',
    'Meet with top employers, explore internship opportunities, and learn about career paths in various industries. Bring your resume and dress professionally for this premier networking event.',
    '2025-02-20 10:00:00+00',
    'Student Center - Main Hall',
    500,
    'Career',
    'https://images.pexels.com/photos/3184460/pexels-photo-3184460.jpeg?auto=compress&cs=tinysrgb&w=800',
    '00000000-0000-0000-0000-000000000001'
  ),
  (
    gen_random_uuid(),
    'Environmental Sustainability Workshop',
    'Learn practical ways to make your lifestyle more sustainable. Topics include renewable energy, waste reduction, and eco-friendly practices for students and professionals.',
    '2025-02-25 16:00:00+00',
    'Science Building - Room 301',
    75,
    'Environment',
    'https://images.pexels.com/photos/1108572/pexels-photo-1108572.jpeg?auto=compress&cs=tinysrgb&w=800',
    '00000000-0000-0000-0000-000000000001'
  ),
  (
    gen_random_uuid(),
    'Student Leadership Conference',
    'Develop your leadership skills through interactive workshops, panel discussions, and networking opportunities with successful alumni and industry professionals.',
    '2025-03-01 09:00:00+00',
    'Business Building - Conference Room',
    100,
    'Leadership',
    'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800',
    '00000000-0000-0000-0000-000000000001'
  ),
  (
    gen_random_uuid(),
    'Coding Bootcamp Weekend',
    'Intensive coding workshop covering modern web development technologies. Perfect for beginners and those looking to enhance their programming skills. Laptops required.',
    '2025-03-08 10:00:00+00',
    'Computer Lab - Building C',
    50,
    'Technology',
    'https://images.pexels.com/photos/574071/pexels-photo-574071.jpeg?auto=compress&cs=tinysrgb&w=800',
    '00000000-0000-0000-0000-000000000001'
  ),
  (
    gen_random_uuid(),
    'Mental Health Awareness Seminar',
    'Important discussion about mental health resources, stress management techniques, and building resilience during academic life. Light refreshments will be provided.',
    '2025-03-12 15:00:00+00',
    'Health Center - Wellness Room',
    80,
    'Health',
    'https://images.pexels.com/photos/3958494/pexels-photo-3958494.jpeg?auto=compress&cs=tinysrgb&w=800',
    '00000000-0000-0000-0000-000000000001'
  )
ON CONFLICT (id) DO NOTHING;