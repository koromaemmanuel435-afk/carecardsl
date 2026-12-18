let cards = [];
let selectedCardId = null;
let useLocalStorageMode = false;

const STORAGE_KEY = "carecard_sl_cards_v1";

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const patientList = document.getElementById("patientList");
const patientDetails = document.getElementById("patientDetails");
const toggleFormBtn = document.getElementById("toggleFormBtn");
const cancelFormBtn = document.getElementById("cancelFormBtn");
const newCardForm = document.getElementById("newCardForm");

const totalCardsCount = document.getElementById("totalCardsCount");
const activeCardsCount = document.getElementById("activeCardsCount");
const totalVisitsCount = document.getElementById("totalVisitsCount");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readLocalCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalCards(nextCards) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCards));
  cards = nextCards;
}

function normalizeAllergies(allergies) {
  if (Array.isArray(allergies)) {
    return allergies.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof allergies === "string") {
    return allergies
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function nextRecordId(items) {
  const maxId = items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
  return maxId + 1;
}

function generateUniqueCarecardId(items) {
  let maxNum = 3000;
  const existing = new Set(
    items.map((item) => String(item.carecard_number || "").toUpperCase())
  );

  for (const item of items) {
    const match = String(item.carecard_number || "").match(/^SL(\d+)$/i);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }

  let candidate;
  do {
    maxNum += 1;
    candidate = `SL${String(maxNum).padStart(6, "0")}`;
  } while (existing.has(candidate));

  return candidate;
}

function prefillCarecardId() {
  const cardInput = document.getElementById("cardNumberInput");
  if (cardInput) {
    cardInput.value = generateUniqueCarecardId(cards);
  }
}

function printPatientCard(card) {
  const allergiesText =
    card.allergies && card.allergies.length > 0
      ? card.allergies.map((a) => escapeHtml(a)).join(", ")
      : "None recorded";

  const visits = card.visits || [];
  const visitsRows =
    visits.length > 0
      ? visits
          .map((v) => {
            const clinic = escapeHtml(v.clinic || v.facility || "Clinic Visit");
            const date = escapeHtml(v.date || v.visit_date || "—");
            const clinician = escapeHtml(v.clinician || "—");
            const diagnosis = escapeHtml(v.diagnosis || "—");
            const prescription = escapeHtml(v.prescription || "—");
            const notes = escapeHtml(v.notes || "—");
            return `
              <tr>
                <td>${date}</td>
                <td>${clinic}</td>
                <td>${clinician}</td>
                <td>${diagnosis}</td>
                <td>${prescription}</td>
                <td>${notes}</td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="6">No clinic visits logged yet.</td></tr>`;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>Carecard SL — ${escapeHtml(card.full_name)} (${escapeHtml(card.carecard_number)})</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          color: #111827;
          margin: 28px;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 2px solid #0f766e;
          padding-bottom: 12px;
          margin-bottom: 18px;
        }
        .brand {
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #0f766e;
        }
        h1 {
          margin: 4px 0 0;
          font-size: 24px;
        }
        .meta-right {
          text-align: right;
          font-size: 13px;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px 20px;
          margin-bottom: 16px;
          font-size: 14px;
        }
        .allergies {
          background: #f3f4f6;
          padding: 10px 12px;
          border-radius: 6px;
          margin-bottom: 20px;
          font-size: 14px;
        }
        h2 {
          font-size: 17px;
          margin: 0 0 10px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12.5px;
        }
        th, td {
          border: 1px solid #d1d5db;
          padding: 8px;
          text-align: left;
          vertical-align: top;
        }
        th {
          background: #f9fafb;
        }
        @media print {
          body {
            margin: 14px;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="brand">Carecard SL • Digital Health Record</div>
          <h1>${escapeHtml(card.full_name)}</h1>
        </div>
        <div class="meta-right">
          <div><strong>Card #:</strong> ${escapeHtml(card.carecard_number)}</div>
          <div><strong>Status:</strong> ${escapeHtml(card.status || "Active")}</div>
        </div>
      </div>

      <div class="grid">
        <div><strong>Date of Birth:</strong> ${escapeHtml(card.date_of_birth || "—")}</div>
        <div><strong>Sex:</strong> ${escapeHtml(card.sex || "—")}</div>
        <div><strong>Blood Group:</strong> ${escapeHtml(card.blood_group || "—")}</div>
        <div><strong>Phone:</strong> ${escapeHtml(card.phone_number || "—")}</div>
        <div><strong>Emergency Contact:</strong> ${escapeHtml(card.emergency_contact || "—")}</div>
        <div><strong>Address / District:</strong> ${escapeHtml(card.address || "—")}</div>
      </div>

      <div class="allergies">
        <strong>Known Allergies:</strong> ${allergiesText}
      </div>

      <h2>Clinic Visits (${visits.length})</h2>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Clinic / Facility</th>
            <th>Clinician</th>
            <th>Diagnosis</th>
            <th>Prescription</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          ${visitsRows}
        </tbody>
      </table>
    </body>
    </html>
  `;

  const printWindow = window.open("", "_blank", "width=800,height=650");
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    setTimeout(() => {
      try {
        printWindow.focus();
        printWindow.print();
      } catch {
        window.print();
      }
    }, 150);
    return;
  }

  const originalHtml = document.body.innerHTML;
  document.body.innerHTML = html;
  window.print();
  document.body.innerHTML = originalHtml;
  render();
}

async function loadCards() {
  if (!useLocalStorageMode) {
    try {
      const res = await fetch("/api/cards");
      if (res.ok) {
        cards = await res.json();
        if (cards.length > 0 && !cards.some((c) => c.id === selectedCardId)) {
          selectedCardId = cards[0].id;
        }
        prefillCarecardId();
        render();
        return;
      }
      useLocalStorageMode = true;
    } catch {
      useLocalStorageMode = true;
    }
  }

  cards = readLocalCards();
  if (cards.length > 0 && !cards.some((c) => c.id === selectedCardId)) {
    selectedCardId = cards[0].id;
  }
  prefillCarecardId();
  render();
}

function renderStats() {
  totalCardsCount.textContent = cards.length;
  activeCardsCount.textContent = cards.filter((c) => c.status === "Active").length;
  totalVisitsCount.textContent = cards.reduce((sum, c) => sum + (c.visits?.length || 0), 0);
}

function getFilteredCards() {
  const query = (searchInput?.value || "").trim().toLowerCase();
  const status = statusFilter?.value || "ALL";

  return cards.filter((card) => {
    const matchesStatus = status === "ALL" || card.status === status;
    if (!matchesStatus) return false;
    if (!query) return true;

    const haystack = [
      card.carecard_number,
      card.full_name,
      card.blood_group,
      card.address,
      card.phone_number,
      ...(card.allergies || []),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });
}

function renderPatientList() {
  const filtered = getFilteredCards();
  if (filtered.length === 0) {
    patientList.innerHTML = `<p class="empty-state">No matching patient carecards found.</p>`;
    return;
  }

  patientList.innerHTML = filtered
    .map((card) => {
      const isSelected = card.id === selectedCardId;
      const statusClass = card.status === "Active" ? "badge-active" : "badge-inactive";
      return `
        <div class="patient-item ${isSelected ? "selected" : ""}" data-id="${card.id}">
          <div class="patient-item-top">
            <strong>${escapeHtml(card.full_name)}</strong>
            <span class="badge ${statusClass}">${escapeHtml(card.status)}</span>
          </div>
          <div class="patient-item-meta">
            <span>${escapeHtml(card.carecard_number)}</span>
            <span>•</span>
            <span>Blood: ${escapeHtml(card.blood_group)}</span>
            ${card.address ? `<span>• ${escapeHtml(card.address)}</span>` : ""}
          </div>
        </div>
      `;
    })
    .join("");

  patientList.querySelectorAll(".patient-item").forEach((el) => {
    el.addEventListener("click", () => {
      selectedCardId = Number(el.dataset.id);
      render();
    });
  });
}

function renderPatientDetails() {
  const card = cards.find((c) => c.id === selectedCardId);
  if (!card) {
    patientDetails.innerHTML = `<p class="empty-state">Select a patient carecard to view details and clinic visits.</p>`;
    return;
  }

  const allergiesHtml =
    card.allergies && card.allergies.length > 0
      ? card.allergies.map((a) => `<span class="tag">${escapeHtml(a)}</span>`).join("")
      : `<span class="muted">None recorded</span>`;

  const visits = card.visits || [];
  const visitsHtml =
    visits.length > 0
      ? visits
          .map(
            (v) => `
          <div class="visit-item">
            <div class="visit-top">
              <strong>${escapeHtml(v.clinic || v.facility || "Clinic Visit")}</strong>
              <div class="visit-actions">
                <span>${escapeHtml(v.date || v.visit_date || "")}</span>
                <button
                  type="button"
                  class="btn btn-secondary btn-sm delete-visit-btn"
                  data-visit-id="${escapeHtml(v.id)}"
                >
                  Delete
                </button>
              </div>
            </div>
            ${v.diagnosis ? `<p><strong>Diagnosis:</strong> ${escapeHtml(v.diagnosis)}</p>` : ""}
            ${v.notes ? `<p>${escapeHtml(v.notes)}</p>` : ""}
          </div>
        `
          )
          .join("")
      : `<p class="muted">No clinic visits logged yet.</p>`;

  const nextStatusLabel = card.status === "Active" ? "Set Inactive" : "Set Active";

  patientDetails.innerHTML = `
    <div class="details-header">
      <div>
        <span class="card-number-pill">${escapeHtml(card.carecard_number)}</span>
        <h2>${escapeHtml(card.full_name)}</h2>
      </div>
      <div class="details-actions">
        <button id="printCardBtn" class="btn btn-secondary" type="button">
          Print Card
        </button>
        <button id="toggleStatusBtn" class="btn btn-secondary" type="button">
          ${nextStatusLabel}
        </button>
      </div>
    </div>

    <div class="details-grid">
      <div><strong>Date of Birth:</strong> ${escapeHtml(card.date_of_birth || "—")}</div>
      <div><strong>Sex:</strong> ${escapeHtml(card.sex || "—")}</div>
      <div><strong>Blood Group:</strong> ${escapeHtml(card.blood_group || "—")}</div>
      <div><strong>Phone:</strong> ${escapeHtml(card.phone_number || "—")}</div>
      <div><strong>Emergency Contact:</strong> ${escapeHtml(card.emergency_contact || "—")}</div>
      <div><strong>Address / District:</strong> ${escapeHtml(card.address || "—")}</div>
    </div>

    <div class="allergies-box">
      <strong>Known Allergies:</strong>
      <div class="tags-row">${allergiesHtml}</div>
    </div>

    <div class="visits-section">
      <h3>Clinic Visits (${visits.length})</h3>
      <form id="addVisitForm" class="visit-form">
        <input type="text" id="visitClinicInput" placeholder="Clinic / Facility name" required />
        <input type="date" id="visitDateInput" required />
        <input type="text" id="visitDiagnosisInput" placeholder="Diagnosis / Reason" />
        <input type="text" id="visitNotesInput" placeholder="Treatment / Notes" />
        <button type="submit" class="btn btn-primary">Log Visit</button>
      </form>
      <div class="visits-list">${visitsHtml}</div>
    </div>
  `;

  document.getElementById("printCardBtn")?.addEventListener("click", () => {
    printPatientCard(card);
  });

  document.getElementById("toggleStatusBtn")?.addEventListener("click", async () => {
    if (useLocalStorageMode) {
      const updated = cards.map((item) =>
        item.id === card.id
          ? { ...item, status: item.status === "Active" ? "Inactive" : "Active" }
          : item
      );
      writeLocalCards(updated);
      render();
      return;
    }

    const res = await fetch(`/api/cards/${card.id}/toggle-status`, { method: "POST" });
    if (res.ok) {
      await loadCards();
    }
  });

  document.getElementById("addVisitForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const clinic = document.getElementById("visitClinicInput").value.trim();
    const date = document.getElementById("visitDateInput").value;
    const diagnosis = document.getElementById("visitDiagnosisInput").value.trim();
    const notes = document.getElementById("visitNotesInput").value.trim();

    if (!clinic || !date) {
      alert("Please enter both a clinic/facility name and a visit date.");
      return;
    }

    const payload = { clinic, date, diagnosis, notes };

    try {
      if (useLocalStorageMode) {
        const updated = cards.map((item) => {
          if (String(item.id) !== String(card.id)) return item;
          const existingVisits = Array.isArray(item.visits) ? item.visits : [];
          const newVisit = {
            id: nextRecordId(existingVisits),
            ...payload,
          };
          return {
            ...item,
            visits: [...existingVisits, newVisit],
          };
        });
        writeLocalCards(updated);
        render();
        return;
      }

      const res = await fetch(`/api/cards/${card.id}/visits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await loadCards();
      } else {
        alert("Could not save clinic visit.");
      }
    } catch (err) {
      alert("Error saving clinic visit: " + (err?.message || err));
    }
  });

  patientDetails.querySelectorAll(".delete-visit-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const visitId = btn.dataset.visitId;
      if (!visitId) return;
      if (!confirm("Delete this clinic visit?")) return;

      if (useLocalStorageMode) {
        const updated = cards.map((item) => {
          if (item.id !== card.id) return item;
          const remainingVisits = (item.visits || []).filter(
            (v) => String(v.id) !== String(visitId)
          );
          return {
            ...item,
            visits: remainingVisits,
          };
        });
        writeLocalCards(updated);
        render();
        return;
      }

      const res = await fetch(`/api/cards/${card.id}/visits/${visitId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Could not delete visit.");
        return;
      }
      await loadCards();
    });
  });
}

function render() {
  renderStats();
  renderPatientList();
  renderPatientDetails();
}

toggleFormBtn?.addEventListener("click", () => {
  const isOpening = newCardForm.classList.contains("hidden");
  newCardForm.classList.toggle("hidden");
  if (isOpening) {
    prefillCarecardId();
  }
});

cancelFormBtn?.addEventListener("click", () => {
  newCardForm.classList.add("hidden");
  newCardForm.reset();
  prefillCarecardId();
});

newCardForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const cardNumber =
    document.getElementById("cardNumberInput").value.trim() ||
    generateUniqueCarecardId(cards);

  const payload = {
    carecard_number: cardNumber,
    full_name: document.getElementById("fullNameInput").value.trim(),
    date_of_birth: document.getElementById("dobInput").value,
    sex: document.getElementById("sexInput").value,
    blood_group: document.getElementById("bloodGroupInput").value,
    phone_number: document.getElementById("phoneInput").value.trim(),
    emergency_contact: document.getElementById("emergencyInput").value.trim(),
    allergies: document.getElementById("allergiesInput").value.trim(),
    address: document.getElementById("addressInput").value.trim(),
  };

  if (useLocalStorageMode) {
    const newId = nextRecordId(cards);
    const newCard = {
      id: newId,
      ...payload,
      allergies: normalizeAllergies(payload.allergies),
      status: "Active",
      visits: [],
    };
    writeLocalCards([...cards, newCard]);
    selectedCardId = newId;
    newCardForm.reset();
    prefillCarecardId();
    newCardForm.classList.add("hidden");
    render();
    return;
  }

  const res = await fetch("/api/cards", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    alert(data.error || "Could not register carecard.");
    return;
  }

  selectedCardId = data.id;
  newCardForm.reset();
  prefillCarecardId();
  newCardForm.classList.add("hidden");
  await loadCards();
});

searchInput?.addEventListener("input", renderPatientList);
statusFilter?.addEventListener("change", renderPatientList);

loadCards();
