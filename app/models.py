from dataclasses import dataclass, field
from datetime import date, datetime
from typing import Optional


@dataclass
class Person:
    """Base class representing a person in the Carecard SL system."""
    full_name: str
    sex: str

    def __post_init__(self) -> None:
        self.full_name = self.full_name.strip()
        self.sex = self.sex.strip().upper()

        if not self.full_name:
            raise ValueError("Full name cannot be empty.")
        if self.sex not in {"M", "F", "OTHER"}:
            raise ValueError("Sex must be 'M', 'F', or 'Other'.")


@dataclass
class PatientCard(Person):
    """Represents a patient's Carecard with validation and status controls."""
    carecard_number: str
    date_of_birth: date
    phone_number: Optional[str] = None
    address: Optional[str] = None
    blood_group: Optional[str] = None
    status: str = "Active"
    card_id: Optional[int] = None

    VALID_STATUSES = {"Active", "Inactive", "Lost", "Replaced"}
    VALID_BLOOD_GROUPS = {"A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"}

    def __post_init__(self) -> None:
        super().__post_init__()
        self.carecard_number = self.carecard_number.strip().upper()
        self.status = self.status.strip().capitalize()

        if not self.carecard_number:
            raise ValueError("Carecard number cannot be empty.")
        if self.date_of_birth > date.today():
            raise ValueError("Date of birth cannot be in the future.")
        if self.status not in self.VALID_STATUSES:
            raise ValueError(f"Invalid status '{self.status}'. Allowed: {sorted(self.VALID_STATUSES)}")
        if self.blood_group:
            cleaned_bg = self.blood_group.strip().upper()
            if cleaned_bg not in self.VALID_BLOOD_GROUPS:
                raise ValueError(f"Invalid blood group '{self.blood_group}'.")
            self.blood_group = cleaned_bg

    def is_active(self) -> bool:
        return self.status == "Active"

    def mark_lost(self) -> None:
        self.status = "Lost"

    def activate(self) -> None:
        self.status = "Active"


@dataclass
class HealthWorker:
    """Represents a clinic or hospital health worker."""
    full_name: str
    role: str
    staff_code: str
    facility_id: int
    is_active: bool = True
    worker_id: Optional[int] = None

    def __post_init__(self) -> None:
        self.full_name = self.full_name.strip()
        self.role = self.role.strip()
        self.staff_code = self.staff_code.strip().upper()

        if not self.full_name:
            raise ValueError("Health worker name cannot be empty.")
        if not self.role:
            raise ValueError("Health worker role cannot be empty.")
        if not self.staff_code:
            raise ValueError("Staff code cannot be empty.")
        if self.facility_id <= 0:
            raise ValueError("Facility ID must be a positive number.")


@dataclass
class VisitRecord:
    """Represents a clinical or vaccination visit linked to a Carecard."""
    card_id: int
    facility_id: int
    worker_id: int
    chief_complaint: str
    diagnosis: str
    visit_date: datetime = field(default_factory=datetime.now)
    notes: Optional[str] = None
    follow_up_date: Optional[date] = None
    visit_id: Optional[int] = None

    def __post_init__(self) -> None:
        self.chief_complaint = self.chief_complaint.strip()
        self.diagnosis = self.diagnosis.strip()

        if self.card_id <= 0 or self.facility_id <= 0 or self.worker_id <= 0:
            raise ValueError("card_id, facility_id, and worker_id must all be positive numbers.")
        if not self.chief_complaint:
            raise ValueError("Chief complaint cannot be empty.")
        if not self.diagnosis:
            raise ValueError("Diagnosis cannot be empty.")
        if self.follow_up_date and self.follow_up_date < self.visit_date.date():
            raise ValueError("Follow-up date cannot be earlier than the visit date.")