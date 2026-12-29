-- seed_auth.sql
-- Sets the password hashes for the three demo users.
-- Passwords: Amina = password1, Ben = password2, Chloe = password3
UPDATE users SET password_hash = '$2b$12$qs46KCsnyv8KgU5DDL1EzulbMwKR4ZnRFruIh.tKWkr4bCvXkGAjS' WHERE email = 'amina@example.com';
UPDATE users SET password_hash = '$2b$12$RxwBZtMHqcLJnraXHlc2L.0npW0GO0gSG6Cb80h09uBcURI/LclZK' WHERE email = 'ben@example.com';
UPDATE users SET password_hash = '$2b$12$14b6h7cnu8dk3rXOK/mj6Oes.do.XizdbPlnfpeZ6o6eCKKqqVVSS' WHERE email = 'chloe@example.com';
