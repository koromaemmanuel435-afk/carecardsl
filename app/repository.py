from typing import List, Optional
from db import DatabaseConnection
from models import PatientCard, VisitRecord


class CarecardRepository:
    """Handles database operations for PatientCard and VisitRecord objects."""

    def __init__(self, db: DatabaseConnection | None = None) -> None:
        self.db = db or DatabaseConnection()

    def _row_to_patient_card(self, row: dict) -> PatientCard:
        return PatientCard(
            card_id=row["card_id"],
            carecard_number=row["carecard_number"],
            full_name=row["full_name"],
            date_of_birth=row["date_of_birth"],
            sex=row["sex"],
            phone_number=row.get("phone_number"),
            address=row.get("address"),
            blood_group=row.get("blood_group"),
            status=row.get("status", "Active"),
        )

    def get_all_cards(self) -> List[PatientCard]:
        """Fetches all patient cards from PostgreSQL as PatientCard objects."""
        query = """
            SELECT card_id, carecard_number, full_name, date_of_birth,
                   sex, phone_number, address, blood_group, status
            FROM patient_cards
            ORDER BY card_id;
        """
        with self.db.get_cursor() as cur:
            cur.execute(query)
            rows = cur.fetchall()
        return [self._row_to_patient_card(row) for row in rows]

    def get_card_by_number(self, carecard_number: str) -> Optional[PatientCard]:
        """Fetches a single patient card by Carecard number."""
        query = """
            SELECT card_id, carecard_number, full_name, date_of_birth,
                   sex, phone_number, address, blood_group, status
            FROM patient_cards
            WHERE carecard_number = %s;
        """
        with self.db.get_cursor() as cur:
            cur.execute(query, (carecard_number.strip().upper(),))
            row = cur.fetchone()
        return self._row_to_patient_card(row) if row else None

    def add_card(self, card: PatientCard) -> PatientCard:
        """Inserts a new PatientCard into PostgreSQL and sets its card_id."""
        query = """
            INSERT INTO patient_cards (
                carecard_number, full_name, date_of_birth, sex,
                phone_number, address, blood_group, status
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING card_id;
        """
        params = (
            card.carecard_number,
            card.full_name,
            card.date_of_birth,
            card.sex,
            card.phone_number,
            card.address,
            card.blood_group,
            card.status,
        )
        with self.db.get_cursor() as cur:
            cur.execute(query, params)
            created = cur.fetchone()
            card.card_id = created["card_id"]
        return card

    def update_card_status(self, carecard_number: str, new_status: str) -> bool:
        """Updates a Carecard's status in PostgreSQL after validating status."""
        normalized_status = new_status.strip().capitalize()
        if normalized_status not in PatientCard.VALID_STATUSES:
            raise ValueError(
                f"Invalid status '{new_status}'. Allowed: {sorted(PatientCard.VALID_STATUSES)}"
            )

        query = """
            UPDATE patient_cards
            SET status = %s
            WHERE carecard_number = %s;
        """
        with self.db.get_cursor() as cur:
            cur.execute(query, (normalized_status, carecard_number.strip().upper()))
            return cur.rowcount > 0

    def add_visit(self, visit: VisitRecord) -> VisitRecord:
        """Inserts a new VisitRecord into PostgreSQL and sets its visit_id."""
        query = """
            INSERT INTO visit_records (
                card_id, facility_id, worker_id, visit_date,
                chief_complaint, diagnosis, notes, follow_up_date
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING visit_id;
        """
        params = (
            visit.card_id,
            visit.facility_id,
            visit.worker_id,
            visit.visit_date,
            visit.chief_complaint,
            visit.diagnosis,
            visit.notes,
            visit.follow_up_date,
        )
        with self.db.get_cursor() as cur:
            cur.execute(query, params)
            created = cur.fetchone()
            visit.visit_id = created["visit_id"]
        return visit