INSERT INTO facilities (facility_name, facility_type, district, address) VALUES
('Brookfields Community Health Centre', 'PHU', 'Western Area Urban', 'Brookfields Main Road, Freetown'),
('Connaught Government Hospital', 'District Hospital', 'Western Area Urban', 'Percival Street, Freetown'),
('Bo Government Hospital', 'District Hospital', 'Bo', 'Bo-Kenema Highway, Bo');

INSERT INTO health_workers (facility_id, full_name, role, staff_code, is_active) VALUES
(1, 'Mariama Kamara', 'Community Health Officer', 'HW-SL-001', TRUE),
(1, 'Ibrahim Sesay', 'Vaccination Nurse', 'HW-SL-002', TRUE),
(2, 'Dr. Samuel Bangura', 'Medical Officer', 'HW-SL-003', TRUE),
(3, 'Aminata Koroma', 'Records & Triage Nurse', 'HW-SL-004', TRUE);

INSERT INTO patient_cards (carecard_number, full_name, date_of_birth, sex, phone, address, blood_group, status) VALUES
('CC-SL-2026-0001', 'Fatmata Conteh', '1996-04-12', 'F', '+232-76-112233', '45 Berry Street, Freetown', 'O+', 'Active'),
('CC-SL-2026-0002', 'Mohamed Kallon', '1991-09-28', 'M', '+232-77-445566', '12 Leicester Road, Freetown', 'A+', 'Active'),
('CC-SL-2026-0003', 'Hawa Turay', '2024-02-15', 'F', '+232-78-998877', '8 Brookfields, Freetown', 'B+', 'Active');

INSERT INTO service_items (code, name, category, unit_cost) VALUES
('CONS-GEN', 'General Outpatient Consultation', 'Consultation', 0.00),
('VAC-PENTA', 'Pentavalent Vaccine Dose', 'Vaccination', 0.00),
('LAB-MAL', 'Malaria Rapid Diagnostic Test (RDT)', 'Lab', 0.00),
('MED-ORS', 'Oral Rehydration Salts & Zinc Pack', 'Medication', 0.00);

INSERT INTO visit_records (card_id, facility_id, worker_id, visit_date, chief_complaint, diagnosis, clinical_notes, follow_up_date) VALUES
(1, 1, 1, '2026-10-05', 'Fever and body aches for 3 days', 'Uncomplicated Malaria', 'RDT positive; prescribed treatment and rest', '2026-10-12'),
(2, 2, 3, '2026-10-18', 'Persistent cough and mild chest discomfort', 'Acute Upper Respiratory Tract Infection', 'Advised hydration and return if fever develops', NULL),
(3, 1, 2, '2026-10-22', 'Routine infant immunization schedule', 'Routine Immunization', 'Administered scheduled dose without adverse reaction', '2026-11-19');

INSERT INTO visit_services (visit_id, service_id, quantity, notes) VALUES
(1, 1, 1, 'Initial triage consultation'),
(1, 3, 1, 'Positive RDT confirmed'),
(2, 1, 1, 'Outpatient checkup'),
(3, 2, 1, 'Left thigh administered');