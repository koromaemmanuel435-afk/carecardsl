-- 1. Additional Performance Indexes
CREATE INDEX IF NOT EXISTS idx_visit_records_facility_id ON visit_records(facility_id);
CREATE INDEX IF NOT EXISTS idx_visit_services_visit_id ON visit_services(visit_id);
CREATE INDEX IF NOT EXISTS idx_patient_cards_full_name ON patient_cards(full_name);

-- 2. Views for Reporting & PyQt6 Table Display
CREATE OR REPLACE VIEW v_patient_care_summary AS
SELECT
    pc.card_id,
    pc.carecard_number,
    pc.full_name,
    pc.sex,
    pc.blood_group,
    pc.status,
    COUNT(vr.visit_id) AS total_visits,
    MAX(vr.visit_date) AS last_visit_date
FROM patient_cards pc
LEFT JOIN visit_records vr ON pc.card_id = vr.card_id
GROUP BY pc.card_id, pc.carecard_number, pc.full_name, pc.sex, pc.blood_group, pc.status;

CREATE OR REPLACE VIEW v_facility_visit_log AS
SELECT
    vr.visit_id,
    vr.visit_date,
    pc.carecard_number,
    pc.full_name AS patient_name,
    f.facility_name,
    f.district,
    hw.full_name AS health_worker,
    vr.diagnosis,
    vr.follow_up_date
FROM visit_records vr
JOIN patient_cards pc ON vr.card_id = pc.card_id
JOIN facilities f ON vr.facility_id = f.facility_id
JOIN health_workers hw ON vr.worker_id = hw.worker_id;

-- 3. Function: Count visits for a given Carecard number
CREATE OR REPLACE FUNCTION fn_get_patient_visit_count(p_carecard_number VARCHAR)
RETURNS INT
LANGUAGE plpgsql
AS $$
DECLARE
    v_count INT;
BEGIN
    SELECT COUNT(vr.visit_id)
    INTO v_count
    FROM visit_records vr
    JOIN patient_cards pc ON vr.card_id = pc.card_id
    WHERE pc.carecard_number = p_carecard_number;

    RETURN COALESCE(v_count, 0);
END;
$$;

-- 4. Stored Procedure: Register a new Carecard safely
CREATE OR REPLACE PROCEDURE sp_register_carecard(
    p_carecard_number VARCHAR,
    p_full_name VARCHAR,
    p_date_of_birth DATE,
    p_sex CHAR,
    p_phone VARCHAR,
    p_address TEXT,
    p_blood_group VARCHAR
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_date_of_birth > CURRENT_DATE THEN
        RAISE EXCEPTION 'Date of birth cannot be in the future.';
    END IF;

    INSERT INTO patient_cards (
        carecard_number, full_name, date_of_birth, sex, phone, address, blood_group, status
    ) VALUES (
        p_carecard_number, p_full_name, p_date_of_birth, p_sex, p_phone, p_address, p_blood_group, 'Active'
    );
END;
$$;

-- 5. Trigger: Prevent logging visits against a Suspended or Lost Carecard
CREATE OR REPLACE FUNCTION fn_check_active_carecard()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_status VARCHAR(20);
BEGIN
    SELECT status INTO v_status
    FROM patient_cards
    WHERE card_id = NEW.card_id;

    IF v_status IS NULL THEN
        RAISE EXCEPTION 'Carecard ID % does not exist.', NEW.card_id;
    ELSIF v_status <> 'Active' THEN
        RAISE EXCEPTION 'Cannot log visit: Carecard status is %.', v_status;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_check_active_carecard ON visit_records;
CREATE TRIGGER trg_check_active_carecard
BEFORE INSERT ON visit_records
FOR EACH ROW
EXECUTE FUNCTION fn_check_active_carecard();

-- 6. Transaction Example (COMMIT vs ROLLBACK)
-- COMMIT example: insert a visit and attach a service atomically
BEGIN;
INSERT INTO visit_records (card_id, facility_id, worker_id, visit_date, chief_complaint, diagnosis, clinical_notes)
VALUES (1, 1, 1, CURRENT_DATE, 'Follow-up check', 'Recovered', 'Symptoms resolved')
RETURNING visit_id;
-- Suppose returned visit_id is 4:
INSERT INTO visit_services (visit_id, service_id, quantity, notes)
VALUES (4, 1, 1, 'Follow-up review');
COMMIT;

-- ROLLBACK example: if a step fails (e.g., invalid quantity), undo the whole transaction
BEGIN;
INSERT INTO visit_records (card_id, facility_id, worker_id, visit_date, chief_complaint, diagnosis)
VALUES (2, 2, 3, CURRENT_DATE, 'Test rollback', 'Observation');
-- The CHECK constraint (quantity > 0) fails here, aborting the transaction block:
INSERT INTO visit_services (visit_id, service_id, quantity)
VALUES (currval('visit_records_visit_id_seq'), 1, -1);
ROLLBACK;