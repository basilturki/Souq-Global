
-- Add role field to track admin users (we'll use email-based admin system for simplicity)
ALTER TABLE businesses ADD COLUMN admin_notes TEXT;

-- Create investors table
CREATE TABLE investors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  company_name TEXT,
  investment_focus TEXT, -- 'export_businesses', 'technology', 'manufacturing', 'agriculture'
  minimum_investment_amount REAL,
  maximum_investment_amount REAL,
  currency TEXT DEFAULT 'SAR',
  preferred_regions TEXT, -- JSON array of preferred regions
  contact_email TEXT NOT NULL,
  phone TEXT,
  website TEXT,
  linkedin_url TEXT,
  bio TEXT,
  is_verified BOOLEAN DEFAULT 0,
  total_investments_made INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create investment opportunities table
CREATE TABLE investment_opportunities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  investment_type TEXT, -- 'equity', 'loan', 'partnership'
  funding_goal REAL NOT NULL,
  minimum_investment REAL,
  currency TEXT DEFAULT 'SAR',
  expected_roi REAL, -- expected return on investment percentage
  investment_term_months INTEGER, -- duration of investment
  use_of_funds TEXT, -- how the money will be used
  business_plan_url TEXT,
  financial_documents_url TEXT,
  status TEXT DEFAULT 'open', -- 'open', 'funded', 'closed'
  current_funding REAL DEFAULT 0,
  investor_count INTEGER DEFAULT 0,
  deadline_date TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create investments table (tracks actual investments made)
CREATE TABLE investments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  investor_id INTEGER NOT NULL,
  opportunity_id INTEGER NOT NULL,
  amount REAL NOT NULL,
  currency TEXT DEFAULT 'SAR',
  investment_date TEXT,
  status TEXT DEFAULT 'pending', -- 'pending', 'confirmed', 'completed'
  contract_url TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create admin_users table for role-based access
CREATE TABLE admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  role TEXT DEFAULT 'admin', -- 'admin', 'super_admin'
  permissions TEXT, -- JSON array of permissions
  is_active BOOLEAN DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create product categories table for better organization
CREATE TABLE product_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  parent_category_id INTEGER,
  icon_name TEXT,
  is_active BOOLEAN DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add more fields to products for enhanced features
ALTER TABLE products ADD COLUMN tags TEXT; -- JSON array of tags
ALTER TABLE products ADD COLUMN specifications TEXT; -- JSON object with product specs
ALTER TABLE products ADD COLUMN certifications TEXT; -- JSON array of certifications
ALTER TABLE products ADD COLUMN export_markets TEXT; -- JSON array of target export markets
ALTER TABLE products ADD COLUMN lead_time_days INTEGER DEFAULT 30;
ALTER TABLE products ADD COLUMN warranty_months INTEGER;
ALTER TABLE products ADD COLUMN is_featured BOOLEAN DEFAULT 0;
ALTER TABLE products ADD COLUMN view_count INTEGER DEFAULT 0;
ALTER TABLE products ADD COLUMN inquiry_count INTEGER DEFAULT 0;

-- Insert default admin user (using a common admin email pattern)
INSERT INTO admin_users (email, role, permissions) VALUES 
('admin@souq-global.com', 'super_admin', '["manage_users", "manage_businesses", "manage_products", "manage_investors", "view_analytics", "system_settings"]');

-- Insert sample product categories
INSERT INTO product_categories (name, description, icon_name, sort_order) VALUES
('Agriculture & Food', 'Agricultural products, food items, and beverages', 'Wheat', 1),
('Textiles & Clothing', 'Fabrics, clothing, and textile products', 'Shirt', 2),
('Chemicals & Petrochemicals', 'Chemical products and petrochemical derivatives', 'FlaskConical', 3),
('Handicrafts & Arts', 'Traditional crafts and artistic products', 'Palette', 4),
('Electronics & Technology', 'Electronic devices and tech products', 'Laptop', 5),
('Construction Materials', 'Building materials and construction supplies', 'Building2', 6),
('Machinery & Equipment', 'Industrial machinery and equipment', 'Settings', 7),
('Healthcare & Pharmaceuticals', 'Medical devices and pharmaceutical products', 'Heart', 8);
