-- Pre-fills the About page's leadership tags with the names that were
-- hard-coded in frontend/components/AboutTeamSection.tsx, so switching to the
-- dashboard loses nothing. Admins edit them in /admin/team from here on.
WITH g AS (
  INSERT INTO "team_groups" ("kind", "label", "color", "sort_order") VALUES
    ('executive', 'Chairperson', 'pink', 1),
    ('executive', 'Vice Chair, Engagement', 'purple', 2),
    ('executive', 'Vice Chair, Communications', 'teal', 3),
    ('team', 'Operations', 'peri', 1),
    ('team', 'Quality Control', 'purple', 2),
    ('team', 'Training', 'orange', 3),
    ('team', 'Sponsorship', 'purple', 4),
    ('team', 'External Relations', 'teal', 5),
    ('team', 'Design', 'pink', 6),
    ('team', 'Content', 'pink', 7),
    ('team', 'Marketing', 'teal', 8),
    ('team', 'Logistics', 'yellow', 9),
    ('team', 'Web Development', 'yellow', 10)
  RETURNING "id", "label"
)
INSERT INTO "team_members" ("group_id", "name", "role", "sort_order")
SELECT g."id", m."name", m."role", m."sort_order"
FROM g
JOIN (VALUES
  ('Chairperson', 'Augusta Obi', NULL, 1),
  ('Vice Chair, Engagement', 'Ramat Alabi', NULL, 1),
  ('Vice Chair, Communications', 'Tahir Sofiat', NULL, 1),
  ('Operations', 'Victory Abiodun-Omoniyi', 'Lead', 1),
  ('Operations', 'Testimony Adeniyi', 'Deputy', 2),
  ('Quality Control', 'Munachi Ezeani', 'Lead', 1),
  ('Quality Control', 'Oloko Khadijat Busayo', 'Deputy', 2),
  ('Training', 'Naomi Bright-Oridami', 'Lead', 1),
  ('Training', 'Akpojotor Franca Oghenetejiri', 'Deputy', 2),
  ('Sponsorship', 'Eboseremen Olivia', 'Lead', 1),
  ('External Relations', 'Moyofade Okeowo', 'Lead', 1),
  ('External Relations', 'Zainab Adebayo', 'Deputy', 2),
  ('Design', 'Ayo-Vaughan Omotola', 'Lead', 1),
  ('Design', 'Ibukun Olayode', 'Deputy', 2),
  ('Content', 'Obayemi Darasimi Jessie', 'Lead', 1),
  ('Content', 'Mercy Emmanuel Ugheoke', 'Deputy', 2),
  ('Marketing', 'Chisom Grace Nwosu', 'Lead', 1),
  ('Marketing', 'Oluwaloseyi Farinde', 'Deputy', 2),
  ('Logistics', 'Akintibu Bisola', 'Lead', 1),
  ('Logistics', 'Oluwalola Esther', 'Deputy', 2),
  ('Web Development', 'Peace (Ella) Udotong', 'Lead', 1),
  ('Web Development', 'Katrina Emegbagha', 'Deputy', 2)
) AS m("label", "name", "role", "sort_order") ON m."label" = g."label";
