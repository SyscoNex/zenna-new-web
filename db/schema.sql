CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_description text,
  description text,
  origin text DEFAULT 'Sri Lanka',
  packaging text,
  moq text,
  shelf_life text,
  storage text,
  hs_code text,
  featured_image_path text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE products ADD COLUMN IF NOT EXISTS category text;

UPDATE products
SET category = CASE
  WHEN slug IN ('king-coconut', 'mature-coconut') THEN 'Coconuts'
  WHEN slug IN ('pineapple', 'papaya') THEN 'Fresh fruit'
  WHEN slug = 'tapioca' THEN 'Roots & tubers'
  WHEN slug IN ('ceylon-cinnamon', 'black-pepper') THEN 'Ceylon spices'
  ELSE 'Other products'
END
WHERE category IS NULL;

ALTER TABLE products
  ALTER COLUMN category SET DEFAULT 'Other products',
  ALTER COLUMN category SET NOT NULL;

CREATE TABLE IF NOT EXISTS product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_path text NOT NULL,
  alt_text text,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS product_images_product_order ON product_images (product_id, sort_order);

CREATE TABLE IF NOT EXISTS blogs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  excerpt text,
  content text NOT NULL,
  featured_image_path text,
  category text NOT NULL DEFAULT 'Trade notes',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  is_active boolean NOT NULL DEFAULT true,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE blogs ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Trade notes';

CREATE TABLE IF NOT EXISTS inquiries (
  id uuid PRIMARY KEY,
  source text NOT NULL CHECK (source IN ('contact', 'chat')),
  topic text NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  company text,
  details jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  sending_at timestamptz,
  mail_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS request_limits (
  key text PRIMARY KEY,
  starts_at timestamptz NOT NULL DEFAULT now(),
  hits integer NOT NULL DEFAULT 1
);
