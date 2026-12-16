import json
from pathlib import Path
from typing import Any


class JsonCarecardStore:
    def __init__(self, data_file: str = "data/carecards.json") -> None:
        base_dir = Path(__file__).resolve().parent.parent
        self.file_path = base_dir / data_file
        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        if not self.file_path.exists():
            self._write_initial_data()

    def _write_initial_data(self) -> None:
        seed = [
            {
                "id": 1,
                "carecard_number": "SL-2026-001",
                "full_name": "Mohamed Bangura",
                "date_of_birth": "1998-04-12",
                "sex": "Male",
                "blood_group": "O+",
                "phone_number": "+232 76 112 233",
                "address": "Wilberforce, Freetown",
                "emergency_contact": "Mariama Bangura (+232 77 300 400)",
                "allergies": ["Penicillin"],
                "status": "Active",
                "visits": [
                    {
                        "id": 101,
                        "visit_date": "2026-11-18",
                        "facility": "Connaught Government Hospital",
                        "clinician": "Dr. S. Kamara",
                        "diagnosis": "Routine Checkup & Malaria Screen",
                        "prescription": "Paracetamol 500mg, Oral Rehydration Salts",
                        "notes": "Vitals normal; negative rapid test; advised hydration."
                    }
                ],
            },
            {
                "id": 2,
                "carecard_number": "SL-2026-002",
                "full_name": "Fatmata Sesay",
                "date_of_birth": "2001-09-23",
                "sex": "Female",
                "blood_group": "A+",
                "phone_number": "+232 78 445 566",
                "address": "Bo Town, Southern Province",
                "emergency_contact": "Alhaji Sesay (+232 76 881 122)",
                "allergies": [],
                "status": "Active",
                "visits": [
                    {
                        "id": 102,
                        "visit_date": "2026-12-02",
                        "facility": "Bo Government Hospital",
                        "clinician": "Dr. A. Conteh",
                        "diagnosis": "Seasonal Fever & Fatigue",
                        "prescription": "Multivitamins, Ibuprofen 400mg",
                        "notes": "Prescribed rest and follow-up in 5 days."
                    }
                ],
            },
        ]
        self._save(seed)

    def _load(self) -> list[dict[str, Any]]:
        return json.loads(self.file_path.read_text(encoding="utf-8"))

    def _save(self, cards: list[dict[str, Any]]) -> None:
        self.file_path.write_text(json.dumps(cards, indent=2), encoding="utf-8")

    def get_all_cards(self) -> list[dict[str, Any]]:
        return self._load()

    def create_card(self, payload: dict[str, Any]) -> dict[str, Any]:
        carecard_number = payload["carecard_number"].strip().upper()
        if not carecard_number:
            raise ValueError("Carecard number is required.")

        cards = self._load()
        if any(c["carecard_number"].strip().upper() == carecard_number for c in cards):
            raise ValueError(f"Carecard number '{carecard_number}' already exists.")

        next_id = max((c["id"] for c in cards), default=0) + 1
        allergies_raw = payload.get("allergies", "")
        allergies = (
            [a.strip() for a in allergies_raw.split(",") if a.strip()]
            if isinstance(allergies_raw, str)
            else list(allergies_raw)
        )
        new_card = {
            "id": next_id,
            "carecard_number": carecard_number,
            "full_name": payload["full_name"].strip(),
            "date_of_birth": payload["date_of_birth"],
            "sex": payload.get("sex", "Female"),
            "blood_group": payload.get("blood_group", "O+"),
            "phone_number": payload.get("phone_number", "").strip(),
            "address": payload.get("address", "").strip(),
            "emergency_contact": payload.get("emergency_contact", "").strip(),
            "allergies": allergies,
            "status": "Active",
            "visits": [],
        }
        cards.insert(0, new_card)
        self._save(cards)
        return new_card

    def toggle_status(self, card_id: int) -> dict[str, Any] | None:
        cards = self._load()
        for card in cards:
            if card["id"] == card_id:
                card["status"] = "Inactive" if card["status"] == "Active" else "Active"
                self._save(cards)
                return card
        return None

    def add_visit(self, card_id: int, visit_payload: dict[str, Any]) -> dict[str, Any] | None:
        cards = self._load()
        for card in cards:
            if card["id"] == card_id:
                next_visit_id = max((v["id"] for v in card["visits"]), default=100) + 1
                visit = {
                    "id": next_visit_id,
                    "visit_date": visit_payload["visit_date"],
                    "facility": visit_payload["facility"].strip(),
                    "clinician": visit_payload.get("clinician", "").strip() or "Duty Clinician",
                    "diagnosis": visit_payload["diagnosis"].strip(),
                    "prescription": visit_payload.get("prescription", "").strip() or "None",
                    "notes": visit_payload.get("notes", "").strip(),
                }
                card["visits"].insert(0, visit)
                self._save(cards)
                return card
        return None

    def delete_visit(self, card_id: int, visit_id: int) -> dict[str, Any] | None:
        cards = self._load()
        for card in cards:
            if card["id"] == card_id:
                visits = card.get("visits", [])
                filtered = [v for v in visits if v.get("id") != visit_id]
                if len(filtered) == len(visits):
                    raise ValueError("Visit not found.")
                card["visits"] = filtered
                self._save(cards)
                return card
        return None