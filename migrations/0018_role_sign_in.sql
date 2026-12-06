-- Admin roles, as decided on 2026-12-07: sign in by picking a role, then typing that role's password.
-- Developer (ADMIN_PASSWORD secret) keeps everything, including the Roles page.
-- The four old club roles are replaced; anyone signed in with one of them is signed out.
DELETE FROM admin_roles WHERE key IN ('convenor', 'co-convenor', 'team-lead', 'coordinator');

INSERT OR IGNORE INTO admin_roles (key, name, permissions, sort) VALUES
('core-team', 'Core team', '["alerts","content","events","projects","team","gallery","blog","partners","attendance","quizzes","signups","media"]', 2),
('photos-events', 'Photos & events', '["alerts","events","gallery","media","attendance","quizzes"]', 3),
('blogging', 'Blogging', '["blog","media"]', 4);
