CREATE TABLE IF NOT EXISTS facilities (
    facility_id SERIAL PRIMARY KEY,
    facility_name VARCHAR(120) NOT NULL,
    facility_type VARCHAR(50) NOT NULL CHECK (facility_type IN ('PHU', 'Clinic', 'District Hospital', 'Referral Hospital')),
    district VARCHAR(80) NOT NULL,
    address TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS health_workers (
    worker_id SERIAL PRIMARY KEY,
    facility_id INT NOT NULL REFERENCES facilities(facility_id) ON DELETE RESTRICT,
    full_name VARCHAR(120) NOT NULL,
    role VARCHAR(60) NOT NULL,
    staff_code VARCHAR(30) NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS patient_cards (
    card_id SERIAL PRIMARY KEY,
    carecard_number VARCHAR(30) NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    date_of_birth DATE NOT NULL,
    sex CHAR(1) NOT NULL CHECK (sex IN ('M', 'F')),
    phone VARCHAR(25),
    address TEXT,
    blood_group VARCHAR(5) CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Suspended', 'Lost')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS service_items (
    service_id SERIAL PRIMARY KEY,
    code VARCHAR(25) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    category VARCHAR(40) NOT NULL CHECK (category IN ('Consultation', 'Vaccination', 'Lab', 'Medication')),
    unit_cost NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (unit_cost >= 0)
);

CREATE TABLE IF NOT EXISTS visit_records (
    visit_id SERIAL PRIMARY KEY,
    card_id INT NOT NULL REFERENCES patient_cards(card_id) ON DELETE CASCADE,
    facility_id INT NOT NULL REFERENCES facilities(facility_id) ON DELETE RESTRICT,
    worker_id INT NOT NULL REFERENCES health_workers(worker_id) ON DELETE RESTRICT,
    visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
    chief_complaint TEXT NOT NULL,
    diagnosis VARCHAR(200) NOT NULL,
    clinical_notes TEXT,
    follow_up_date DATE,
    CHECK (follow_up_date IS NULL OR follow_up_date >= visit_date)
);

CREATE TABLE IF NOT EXISTS visit_services (
    visit_service_id SERIAL PRIMARY KEY,
    visit_id INT NOT NULL REFERENCES visit_records(visit_id) ON DELETE CASCADE,
    service_id INT NOT NULL REFERENCES service_items(service_id) ON DELETE RESTRICT,
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    notes TEXT,
    UNIQUE (visit_id, service_id)
);

CREATE INDEX IF NOT EXISTS idx_patient_cards_number ON patient_cards(carecard_number);
CREATE INDEX IF NOT EXISTS idx_visit_records_card_id ON visit_records(card_id);
CREATE INDEX IF NOT EXISTS idx_visit_records_date ON visit_records(visit_date);