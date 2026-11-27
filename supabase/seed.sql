-- Static lookup data: categories and city locations.
-- Demo vendors/activities are seeded separately via `npm run seed:supabase`
-- (scripts/seed-supabase.mjs), which reuses the exact same TypeScript
-- fixtures the local dev data provider uses — see src/lib/data/seed/.

insert into categories (key, label, emoji, sort_order) values
  ('sport', 'Sport', '⚽', 1),
  ('stem', 'STEM', '🧪', 2),
  ('art', 'Art', '🎨', 3),
  ('music', 'Music', '🎵', 4),
  ('cooking', 'Cooking', '🧑‍🍳', 5),
  ('adventure', 'Adventure', '🧭', 6),
  ('nature', 'Nature', '🌳', 7),
  ('camps', 'Camps', '🏕', 8),
  ('indoor-play', 'Indoor Play', '🧸', 9),
  ('museums', 'Museums', '🏛', 10),
  ('libraries', 'Libraries', '📚', 11),
  ('events', 'Events', '🎉', 12),
  ('education', 'Education', '✏️', 13),
  ('creative', 'Creative', '✨', 14),
  ('animals', 'Animals', '🐾', 15)
on conflict (key) do nothing;

insert into locations (city, city_slug, state, country, lat, lng) values
  ('Sydney', 'sydney', 'NSW', 'Australia', -33.8688, 151.2093),
  ('Melbourne', 'melbourne', 'VIC', 'Australia', -37.8136, 144.9631),
  ('Brisbane', 'brisbane', 'QLD', 'Australia', -27.4698, 153.0251)
on conflict (city_slug) do nothing;
