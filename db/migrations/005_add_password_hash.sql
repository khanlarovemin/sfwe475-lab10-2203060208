-- 005_add_password_hash.sql
-- Passwords are never stored. This column holds a bcrypt hash.
ALTER TABLE users ADD COLUMN password_hash TEXT;
