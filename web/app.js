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

  // Fallback if pop-ups are blocked by the browser
  const originalHtml = document.body.innerHTML;
  document.body.innerHTML = html;
  window.print();
  document.body.innerHTML = originalHtml;
  render();
}
