/*
  # Add Prompt Profiles Columns to Profiles Table

  1. New Columns
    - `title` (text) - Profile title for the prompt template
    - `description` (text) - Brief description of the profile
    - `section1` (text) - What AI should return
    - `section2` (text) - Rules for the AI
    - `section3` (text) - Other instructions for the AI
    - `is_selected` (boolean) - Whether this profile is currently selected
    - `updated_at` (timestamp) - Track when profile was last modified

  2. Changes
    - Add columns to existing Profiles table
    - Set default values for new columns
    - Add updated_at trigger for automatic timestamp updates

  3. Security
    - Existing RLS policies will apply to new columns
*/

-- Add new columns to the Profiles table
DO $$
BEGIN
  -- Add title column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'Profiles' AND column_name = 'title'
  ) THEN
    ALTER TABLE "Profiles" ADD COLUMN title text DEFAULT '';
  END IF;

  -- Add description column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'Profiles' AND column_name = 'description'
  ) THEN
    ALTER TABLE "Profiles" ADD COLUMN description text DEFAULT '';
  END IF;

  -- Add section1 column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'Profiles' AND column_name = 'section1'
  ) THEN
    ALTER TABLE "Profiles" ADD COLUMN section1 text DEFAULT '';
  END IF;

  -- Add section2 column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'Profiles' AND column_name = 'section2'
  ) THEN
    ALTER TABLE "Profiles" ADD COLUMN section2 text DEFAULT '';
  END IF;

  -- Add section3 column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'Profiles' AND column_name = 'section3'
  ) THEN
    ALTER TABLE "Profiles" ADD COLUMN section3 text DEFAULT '';
  END IF;

  -- Add is_selected column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'Profiles' AND column_name = 'is_selected'
  ) THEN
    ALTER TABLE "Profiles" ADD COLUMN is_selected boolean DEFAULT false;
  END IF;

  -- Add updated_at column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'Profiles' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE "Profiles" ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Create or replace function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON "Profiles";
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON "Profiles"
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();