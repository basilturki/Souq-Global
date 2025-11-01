
-- Export documents and shipments
CREATE TABLE export_documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_id INTEGER NOT NULL,
  document_type TEXT NOT NULL, -- 'commercial_invoice', 'packing_list', 'certificate_origin', 'shipping_manifest', etc.
  document_data TEXT, -- JSON containing form fields
  status TEXT DEFAULT 'draft', -- 'draft', 'completed', 'submitted', 'approved'
  shipment_id INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE shipments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_id INTEGER NOT NULL,
  buyer_inquiry_id INTEGER,
  destination_country TEXT NOT NULL,
  destination_address TEXT,
  shipping_method TEXT, -- 'air', 'sea', 'land'
  logistics_partner TEXT, -- partner company name
  tracking_number TEXT,
  estimated_delivery_date TEXT,
  actual_delivery_date TEXT,
  status TEXT DEFAULT 'preparing', -- 'preparing', 'in_transit', 'customs', 'delivered'
  total_value REAL,
  currency TEXT DEFAULT 'SAR',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Training and education
CREATE TABLE training_modules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT, -- 'export_basics', 'documentation', 'regulations', 'marketing'
  content TEXT, -- JSON containing lessons, videos, quizzes
  difficulty_level TEXT DEFAULT 'beginner', -- 'beginner', 'intermediate', 'advanced'
  estimated_duration INTEGER DEFAULT 30, -- minutes
  is_published BOOLEAN DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_training_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  training_module_id INTEGER NOT NULL,
  progress_percentage INTEGER DEFAULT 0,
  is_completed BOOLEAN DEFAULT 0,
  last_accessed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Banking and finance partnerships
CREATE TABLE finance_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_id INTEGER NOT NULL,
  application_type TEXT NOT NULL, -- 'trade_finance', 'letter_of_credit', 'export_insurance'
  partner_bank TEXT,
  application_data TEXT, -- JSON containing form data
  status TEXT DEFAULT 'draft', -- 'draft', 'submitted', 'under_review', 'approved', 'rejected'
  approved_amount REAL,
  currency TEXT DEFAULT 'SAR',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- AI assistance and help
CREATE TABLE ai_consultations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  business_id INTEGER,
  consultation_type TEXT, -- 'export_guidance', 'document_help', 'market_research'
  query TEXT NOT NULL,
  ai_response TEXT,
  is_resolved BOOLEAN DEFAULT 0,
  satisfaction_rating INTEGER, -- 1-5
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
