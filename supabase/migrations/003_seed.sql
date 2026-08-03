-- ============================================================================
--  Seed — migrated verbatim from the existing hardcoded portfolio content
--  (data/site.ts, projects.ts, skills.ts, experience.ts, testimonials.ts).
--  Nothing here is invented. Run AFTER 002_rls.sql.
--
--  Safe to re-run: every statement is idempotent.
-- ============================================================================

-- --------------------------------------------------------------------- hero
-- No primary_button_url / availability_text / show_availability: those
-- columns no longer exist (see 001_schema.sql / 006).
insert into public.hero (
  greeting, heading_line_1, heading_line_2, subtitle, description,
  primary_button_text, secondary_button_text, secondary_button_url
)
select
  'Hello, I''m', 'Parth', 'Patel', 'Full-Stack Developer & AI Enthusiast',
  'I build exceptional digital experiences that are fast, scalable, intelligent, and powered by modern technologies.',
  'View My Work', 'Download CV', '/parth-patel-cv.pdf'
where not exists (select 1 from public.hero);

-- -------------------------------------------------------------------- about
-- Only `description` exists — the heading is a fixed gradient treatment, and
-- the stat figures live in about_stats (below), not here.
insert into public.about (description)
select
  'I''m a Computer Science student and full-stack developer who loves turning ideas into reality. I specialize in building modern web applications, desktop solutions and AI-powered tools.'
where not exists (select 1 from public.about);

-- ------------------------------------------------------------- site_settings
-- No primary_email / contact_phone / location: Contact reads those from
-- social_links, not site_settings (see 001_schema.sql / 006).
insert into public.site_settings (
  site_name, site_title, site_description, keywords, favicon_url
)
select
  'Parth Patel',
  'Parth Patel — Full-Stack Developer & AI Enthusiast',
  'I build exceptional digital experiences that are fast, scalable, intelligent, and powered by modern technologies.',
  'Parth Patel, Full-Stack Developer, Next.js, React, TypeScript, AI, Portfolio',
  '/favicon.svg'
where not exists (select 1 from public.site_settings);

-- ------------------------------------------------------------- social_links
insert into public.social_links (platform, url, icon, display_order)
select v.platform, v.url, v.icon, v.display_order
from (values
  ('GitHub',   'https://github.com/',         'github',   1),
  ('LinkedIn', 'https://www.linkedin.com/',   'linkedin', 2),
  ('Twitter',  'https://x.com/',              'twitter',  3),
  ('Email',    'mailto:parthpatel.dev@gmail.com', 'mail', 4)
) as v(platform, url, icon, display_order)
where not exists (select 1 from public.social_links);

-- ----------------------------------------------------------------- projects
-- `gallery` starts empty — there are no real screenshots to seed; upload them
-- from Project Edit and they show up on /projects/[slug] immediately.
insert into public.projects (
  title, slug, short_description, description, image_url,
  technologies, category, github_url, live_url, status, platform, version,
  featured, display_order
)
select
  v.title, v.slug, v.descr, v.descr, v.image,
  v.tech::jsonb, v.category, 'https://github.com/', 'https://example.com/',
  v.status, v.platform, v.version, v.featured, v.display_order
from (values
  ('WireGen AI', 'wiregen-ai',
   'AI-powered desktop application that generates ESP32/ESP8266 code from simple instructions.',
   '/projects/wiregen-ai.svg', '["Electron","React","TypeScript"]', 'Desktop Apps',
   'Completed', 'Windows, macOS, Linux', '1.0.0', true, 1),
  ('EcoTouch ERP', 'ecotouch-erp',
   'Complete ERP solution for business management with beautiful desktop interface.',
   '/projects/ecotouch-erp.svg', '["Python","PyQt6","SQLite"]', 'Desktop Apps',
   'Completed', 'Windows, macOS, Linux', '1.0.0', true, 2),
  ('Camera Studio', 'camera-studio',
   'AI-powered camera application with background removal and photo enhancement.',
   '/projects/camera-studio.svg', '["Next.js","Tailwind","AI/ML"]', 'AI/ML',
   'Completed', 'Web Browser', '1.0.0', true, 3),
  ('Portfolio Website', 'portfolio-website',
   'My personal portfolio website built with Next.js and Tailwind CSS.',
   '/projects/portfolio-website.svg', '["Next.js","Tailwind","TypeScript"]', 'Web Apps',
   'Completed', 'Web Browser', '1.0.0', false, 4)
) as v(title, slug, descr, image, tech, category, status, platform, version, featured, display_order)
where not exists (select 1 from public.projects);

-- ------------------------------------------------------------------- skills
-- No category / proficiency: the public grid is a flat list of name + icon,
-- with no grouping headers or proficiency bar ever rendered (see 006).
-- `icon` is seeded to the skill's own name, which is what TechIcon looks up
-- to find its bundled logo.
insert into public.skills (name, icon, display_order)
select v.name, v.name, v.display_order
from (values
  ('Next.js',1),('React',2),('TypeScript',3),('Tailwind CSS',4),('JavaScript',5),
  ('HTML5',6),('CSS3',7),('Node.js',8),('Python',9),('Express.js',10),
  ('REST APIs',11),('GraphQL',12),('Socket.io',13),('MongoDB',14),('PostgreSQL',15),
  ('Firebase',16),('Supabase',17),('AWS',18),('Docker',19),('Git',20),
  ('GitHub',21),('VS Code',22),('Figma',23),('Postman',24),('Linux',25)
) as v(name, display_order)
where not exists (select 1 from public.skills);

-- --------------------------------------------------------------- experience
-- The source data has only a period string ("2024 – Present"), so start_date
-- is set to 1 Jan of that year and end_date left null where ongoing.
insert into public.experience (
  role, company_name, description, start_date, end_date, is_current, display_order
)
select v.role, v.company, v.descr, v.start_date::date, v.end_date::date,
       v.is_current, v.display_order
from (values
  ('Full-Stack Developer (Freelance)', 'Freelance',
   'Working on multiple projects including web applications, desktop tools and AI-powered solutions for clients worldwide.',
   '2024-01-01', null, true, 1),
  ('Web Developer Intern', 'Startup',
   'Worked at a startup where I built responsive websites and learned modern development practices.',
   '2023-01-01', '2024-01-01', false, 2),
  ('AI/ML Enthusiast', 'Self-directed',
   'Explored machine learning, computer vision and built AI-powered applications and tools.',
   '2023-01-01', '2023-12-31', false, 3),
  ('Learning & Building', 'Self-directed',
   'Started my journey in programming and built various projects to sharpen my skills.',
   '2021-01-01', '2022-12-31', false, 4)
) as v(role, company, descr, start_date, end_date, is_current, display_order)
where not exists (select 1 from public.experience);

-- -------------------------------------------------------------- testimonials
-- ⚠️ These are the SAMPLE quotes already in the codebase, carried over with
-- is_placeholder = true so the UI keeps labelling them as sample content.
-- Set is_placeholder = false only once you have permission to publish a real
-- quote — the public site renders a "Sample" badge while it is true.
insert into public.testimonials (
  client_name, client_role, company_name, client_image,
  testimonial, rating, is_placeholder, display_order
)
select v.name, v.role, v.company, v.image, v.quote, v.rating, true, v.display_order
from (values
  ('Kishan Shah','Founder','TechStart','/avatars/avatar-1.svg',
   'Parth is an exceptional developer who delivers high-quality work on time. His problem-solving skills and attention to detail are outstanding.',5,1),
  ('Priya Patel','CEO','Business Solutions','/avatars/avatar-2.svg',
   'Working with Parth was a great experience. He understood requirements perfectly and built a fantastic solution for our business.',5,2),
  ('Meet Joshi','CTO','InnovateHub','/avatars/avatar-3.svg',
   'Parth''s technical skills are impressive. He is dedicated, hardworking and always ready to learn new technologies.',5,3)
) as v(name, role, company, image, quote, rating, display_order)
where not exists (select 1 from public.testimonials);
