-- FIX: Infinite Recursion in Supabase RLS Policies
-- Execute this SQL in your Supabase Dashboard > SQL Editor to fix the "infinite recursion" error.

-- 1. Create a secure function to check admin status without triggering RLS loops
-- This function runs as "security definer", meaning it bypasses RLS policies to check the table directly.
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = auth.uid()
    AND is_admin = true
  );
END;
$$;

-- 2. Drop the problematic recursive policies (if they exist with these names)
-- You might need to adjust the policy names to match exactly what you have in Supabase.
-- Common names are dropped below:
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON profiles;

-- 3. Create the simplified policies
-- Policy A: Users can see their own profile
CREATE POLICY "Users can see own profile" 
ON profiles 
FOR SELECT 
USING ( auth.uid() = id );

-- Policy B: Admins can see ALL profiles (using the secure function to avoid recursion)
CREATE POLICY "Admins can see all profiles" 
ON profiles 
FOR SELECT 
USING ( is_admin() );

-- Policy C: Users can update their own profile
CREATE POLICY "Users can update own profile" 
ON profiles 
FOR UPDATE 
USING ( auth.uid() = id );

-- Policy D: Users can insert their own profile
CREATE POLICY "Users can insert own profile" 
ON profiles 
FOR INSERT 
WITH CHECK ( auth.uid() = id );
