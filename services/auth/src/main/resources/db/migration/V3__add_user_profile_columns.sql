-- Profil client pour l'onboarding securise (Zero-Trust : role toujours force a USER cote serveur).
ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name VARCHAR(80);
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name  VARCHAR(80);
ALTER TABLE users ADD COLUMN IF NOT EXISTS email      VARCHAR(120);
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone      VARCHAR(40);
