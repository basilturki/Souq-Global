
-- Remove added columns from products
ALTER TABLE products DROP COLUMN tags;
ALTER TABLE products DROP COLUMN specifications;
ALTER TABLE products DROP COLUMN certifications;
ALTER TABLE products DROP COLUMN export_markets;
ALTER TABLE products DROP COLUMN lead_time_days;
ALTER TABLE products DROP COLUMN warranty_months;
ALTER TABLE products DROP COLUMN is_featured;
ALTER TABLE products DROP COLUMN view_count;
ALTER TABLE products DROP COLUMN inquiry_count;

-- Drop tables in reverse order
DROP TABLE product_categories;
DROP TABLE admin_users;
DROP TABLE investments;
DROP TABLE investment_opportunities;
DROP TABLE investors;

-- Remove admin_notes from businesses
ALTER TABLE businesses DROP COLUMN admin_notes;
