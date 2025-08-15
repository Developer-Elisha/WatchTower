-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'viewer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create incidents table
CREATE TABLE IF NOT EXISTS incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location VARCHAR(500) NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  severity VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'detected',
  description TEXT,
  reported_by UUID REFERENCES users(id),
  estimated_vehicles INTEGER DEFAULT 0,
  estimated_injuries INTEGER DEFAULT 0,
  responding_units TEXT[],
  images TEXT[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create system_status table
CREATE TABLE IF NOT EXISTS system_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cameras_active INTEGER DEFAULT 0,
  cameras_total INTEGER DEFAULT 0,
  sensors_active INTEGER DEFAULT 0,
  sensors_total INTEGER DEFAULT 0,
  ai_confidence DECIMAL(5, 2) DEFAULT 0,
  response_time DECIMAL(5, 2) DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create emergency_contacts table
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  contact_type VARCHAR(50) NOT NULL,
  priority INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin user (password: admin123)
INSERT INTO users (email, password, name, role) VALUES 
('admin@system.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6hsxq/3/Hm', 'System Admin', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Insert default system status
INSERT INTO system_status (cameras_active, cameras_total, sensors_active, sensors_total, ai_confidence, response_time) VALUES 
(24, 30, 45, 50, 94.5, 2.3)
ON CONFLICT DO NOTHING;

-- Insert default emergency contacts
INSERT INTO emergency_contacts (name, phone, contact_type, priority) VALUES 
('Emergency Services', '911', 'police', 1),
('Fire Department', '(555) 123-4567', 'fire', 1),
('Police Department', '(555) 123-4568', 'police', 1),
('EMS Services', '(555) 123-4569', 'medical', 1),
('Highway Patrol', '(555) 345-6789', 'traffic', 2),
('DOT Emergency', '(555) 345-6790', 'traffic', 2),
('Trauma Center', '(555) 234-5678', 'medical', 2)
ON CONFLICT DO NOTHING;
