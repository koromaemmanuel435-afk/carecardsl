-- ============================================================================
-- Carecard SL - SQL Operations & Presentation Demo Queries (DCOMP 114)
-- ============================================================================

-- 1. READ (SELECT): View all registered Carecards
SELECT card_id, carecard_number, full_name, date_of_birth, sex, blood_group, status
FROM patient_cards
ORDER BY card_id;

-- 2. READ WITH JOIN: Full clinical visit history across patients, facilities, and workers
SELECT
    vr.visit_id,
    vr.visit_date,
    pc.carecard_number,
    pc.full_name AS patient_name,
    f.facility_name,
    f.district,
    hw.full_name AS health_worker,
    vr.chief_complaint,
    vr.diagnosis,
    vr.follow_up_date
FROM visit_records vr
JOIN patient_cards pc ON vr.card_id = pc.card_id
JOIN facilities f ON vr.facility_id = f.facility_id
JOIN health_workers hw ON vr.worker_id = hw.worker_id
ORDER BY vr.visit_date DESC;

-- 3. READ WITH AGGREGATION: Total visits and services delivered per facility
SELECT
    f.facility_name,
    f.district,
    COUNT(DISTINCT vr.visit_id) AS total_visits,
    COALESCE(SUM(vs.quantity), 0) AS total_services_provided
FROM facilities f
LEFT JOIN visit_records vr ON f.facility_id = vr.facility_id
LEFT JOIN visit_services vs ON vr.visit_id = vs.visit_id
GROUP BY f.facility_id, f.facility_name, f.district
ORDER BY total_visits DESC;

-- 4. CALL STORED PROCEDURE: Register a new Carecard
CALL sp_register_carecard(
    'CC-SL-2026-0004',
    'Abdulai Mansaray',
    '1988-07-19',
    'M',
    '+232-79-334455',
    '22 Wilkinson Road, Freetown',
    'O-'
);

-- 5. QUERY VIEWS & FUNCTION: Check patient summary view and visit count function
SELECT * FROM v_patient_care_summary;
SELECT * FROM v_facility_visit_log;
SELECT fn_get_patient_visit_count('CC-SL-2026-0001') AS fatmata_visit_count;

-- 6. UPDATE: Change a Carecard status (e.g., mark Lost) and verify
UPDATE patient_cards
SET status = 'Lost'
WHERE carecard_number = 'CC-SL-2026-0004';

SELECT carecard_number, full_name, status
FROM patient_cards
WHERE carecard_number = 'CC-SL-2026-0004';

-- 7. TRIGGER TEST: Attempting to log a visit on a 'Lost' card raises an error
-- (Uncomment to demonstrate trg_check_active_carecard blocking inactive cards)
-- INSERT INTO visit_records (card_id, facility_id, worker_id, chief_complaint, diagnosis)
-- VALUES (4, 1, 1, 'Routine check', 'General checkup');

-- Restore card status back to Active
UPDATE patient_cards
SET status = 'Active'
WHERE carecard_number = 'CC-SL-2026-0004';

-- 8. DELETE: Remove test Carecard record cleanly
DELETE FROM patient_cards
WHERE carecard_number = 'CC-SL-2026-0004';