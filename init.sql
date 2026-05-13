CREATE EXTENSION IF NOT EXISTS postgis;
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    reputation_score DECIMAL(3,2) DEFAULT 3.00,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'available',
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    grid_cell_id VARCHAR(20),
    verification_hash VARCHAR(64),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE needs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(50) NOT NULL,
    urgency VARCHAR(20) DEFAULT 'medium',
    status VARCHAR(20) DEFAULT 'open',
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    grid_cell_id VARCHAR(20),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    need_id UUID REFERENCES needs(id) ON DELETE CASCADE,
    resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
    match_score DECIMAL(5,4) NOT NULL,
    distance_meters INT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    ai_rationale TEXT,
    UNIQUE(need_id, resource_id)
);
CREATE INDEX idx_resources_location ON resources USING GIST(location);
CREATE INDEX idx_needs_location ON needs USING GIST(location);
