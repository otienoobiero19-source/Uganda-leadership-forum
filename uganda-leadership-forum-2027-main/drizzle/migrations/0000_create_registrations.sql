CREATE TABLE public.registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL CHECK (char_length(first_name) BETWEEN 2 AND 80),
  last_name text NOT NULL CHECK (char_length(last_name) BETWEEN 2 AND 80),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 255),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 30),
  country text NOT NULL CHECK (char_length(country) BETWEEN 2 AND 80),
  city text NOT NULL CHECK (char_length(city) BETWEEN 1 AND 100),
  organisation text NOT NULL CHECK (char_length(organisation) BETWEEN 1 AND 160),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX registrations_email_lower_key ON public.registrations (lower(email));
CREATE INDEX registrations_created_at_idx ON public.registrations (created_at DESC);

GRANT INSERT ON public.registrations TO anon, authenticated;
GRANT ALL ON public.registrations TO service_role;

ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can pre-register" ON public.registrations
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);