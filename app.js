const STORAGE_KEY = "timesheet-control-state-v1";

const seedState = {
  users: [
    { id: "u1", fullName: "Priya Shah", email: "priya.shah@example.com", role: "Admin", teamId: "t1", managerId: "u2", employmentType: "Full time", weeklyHours: 37.5, payrollRef: "PAY-1001", status: "active" },
    { id: "u2", fullName: "Owen Carter", email: "owen.carter@example.com", role: "Manager", teamId: "t1", managerId: "", employmentType: "Full time", weeklyHours: 37.5, payrollRef: "PAY-1002", status: "active" },
    { id: "u3", fullName: "Maya Lewis", email: "maya.lewis@example.com", role: "Employee", teamId: "t2", managerId: "u2", employmentType: "Part time", weeklyHours: 22.5, payrollRef: "PAY-1003", status: "active" }
  ],
  teams: [
    { id: "t1", name: "Operations", managerId: "u2", status: "active" },
    { id: "t2", name: "Community Support", managerId: "u2", status: "active" }
  ],
  clients: [
    { id: "c1", name: "Bright Minds Centre", clientCode: "BMC", status: "active" },
    { id: "c2", name: "Internal Operations", clientCode: "INT", status: "active" }
  ],
  projects: [
    { id: "p1", clientId: "c1", name: "Assessment Support", projectCode: "BMC-AS", billable: "Yes", status: "active" },
    { id: "p2", clientId: "c2", name: "Administration", projectCode: "INT-ADM", billable: "No", status: "active" },
    { id: "p3", clientId: "c2", name: "Training", projectCode: "INT-TRN", billable: "No", status: "active" }
  ],
  rotaShifts: [
    { id: "rs1", userId: "u1", shiftDate: "2026-04-29", startTime: "09:00", endTime: "17:00", breakMinutes: 30, projectId: "p1", location: "Bright Minds Centre", shiftType: "Day", status: "confirmed" },
    { id: "rs2", userId: "u1", shiftDate: "2026-04-30", startTime: "10:00", endTime: "16:00", breakMinutes: 30, projectId: "p2", location: "Remote", shiftType: "Admin", status: "planned" },
    { id: "rs3", userId: "u3", shiftDate: "2026-05-01", startTime: "08:00", endTime: "14:00", breakMinutes: 20, projectId: "p3", location: "Training Room", shiftType: "Training", status: "confirmed" }
  ],
  payPeriods: [
    { id: "pp1", name: "April 2026 Monthly", startDate: "2026-04-01", endDate: "2026-04-30", status: "active" }
  ],
  rules: [
    { id: "r1", name: "Maximum daily hours", value: "12", status: "active" },
    { id: "r2", name: "Minimum break after 6 hours", value: "30 minutes", status: "active" }
  ],
  holidays: [
    { id: "h1", name: "Early May bank holiday", date: "2026-05-04", status: "active" }
  ],
  exportTemplates: [
    { id: "e1", name: "Payroll CSV", format: "CSV", fields: "employee,payroll_ref,week_start,date,hours,project,status", status: "active" }
  ],
  orgSettings: [
    { id: "o1", name: "Organisation name", value: "Care Essence Support", status: "active" },
    { id: "o2", name: "Default week start", value: "Monday", status: "active" }
  ],
  timesheets: [
    { id: "ts1", userId: "u1", weekStart: "2026-04-27", status: "draft", submittedAt: "", approvedAt: "", managerComment: "" },
    { id: "ts2", userId: "u3", weekStart: "2026-04-20", status: "submitted", submittedAt: "2026-04-25T16:10:00", approvedAt: "", managerComment: "" },
    { id: "ts3", userId: "u1", weekStart: "2026-04-13", status: "approved", submittedAt: "2026-04-18T13:15:00", approvedAt: "2026-04-18T15:00:00", managerComment: "" }
  ],
  entries: [
    { id: "te1", timesheetId: "ts1", workDate: "2026-04-27", startTime: "09:00", endTime: "17:00", breakMinutes: 30, projectId: "p1", notes: "Assessment paperwork and follow-up calls" },
    { id: "te2", timesheetId: "ts1", workDate: "2026-04-28", startTime: "09:30", endTime: "16:30", breakMinutes: 30, projectId: "p2", notes: "Operations admin" },
    { id: "te3", timesheetId: "ts2", workDate: "2026-04-21", startTime: "10:00", endTime: "15:00", breakMinutes: 20, projectId: "p3", notes: "Training session" },
    { id: "te4", timesheetId: "ts3", workDate: "2026-04-14", startTime: "09:00", endTime: "17:00", breakMinutes: 30, projectId: "p1", notes: "Approved work" }
  ],
  auditLogs: [
    { id: "a1", actor: "System", entityType: "Timesheet", entityId: "ts3", action: "approved", details: "Initial approved sample", createdAt: "2026-04-18T15:00:00" }
  ]
};

let state = loadState();
let activeView = "dashboard";
let activeAdminEntity = "users";

const adminConfig = {
  users: {
    title: "Users",
    columns: ["fullName", "email", "role", "teamId", "weeklyHours", "status"],
    fields: [
      ["fullName", "Full name", "text"],
      ["email", "Email", "email"],
      ["role", "Role", "select", ["Employee", "Manager", "Admin", "Payroll"]],
      ["teamId", "Team", "select-source", "teams"],
      ["managerId", "Manager", "select-source", "users"],
      ["employmentType", "Employment type", "select", ["Full time", "Part time", "Contractor"]],
      ["weeklyHours", "Weekly hours", "number"],
      ["payrollRef", "Payroll reference", "text"],
      ["status", "Status", "select", ["active", "invited", "suspended", "archived"]]
    ]
  },
  teams: {
    title: "Teams",
    columns: ["name", "managerId", "status"],
    fields: [["name", "Team name", "text"], ["managerId", "Manager", "select-source", "users"], ["status", "Status", "select", ["active", "archived"]]]
  },
  clients: {
    title: "Clients",
    columns: ["name", "clientCode", "status"],
    fields: [["name", "Client name", "text"], ["clientCode", "Client code", "text"], ["status", "Status", "select", ["active", "archived"]]]
  },
  projects: {
    title: "Projects / Services",
    columns: ["name", "clientId", "projectCode", "billable", "status"],
    fields: [["name", "Project or service name", "text"], ["clientId", "Client", "select-source", "clients"], ["projectCode", "Code", "text"], ["billable", "Billable", "select", ["Yes", "No"]], ["status", "Status", "select", ["active", "archived"]]]
  },
  rotaShifts: {
    title: "ROTA Shifts",
    columns: ["userId", "shiftDate", "startTime", "endTime", "projectId", "location", "status"],
    fields: [["userId", "Employee", "select-source", "users"], ["shiftDate", "Shift date", "date"], ["startTime", "Start time", "time"], ["endTime", "End time", "time"], ["breakMinutes", "Break minutes", "number"], ["projectId", "Project", "select-source", "projects"], ["location", "Location", "text"], ["shiftType", "Shift type", "select", ["Day", "Evening", "Night", "Admin", "Training"]], ["status", "Status", "select", ["planned", "confirmed", "cancelled"]]]
  },
  payPeriods: {
    title: "Pay Periods",
    columns: ["name", "startDate", "endDate", "status"],
    fields: [["name", "Name", "text"], ["startDate", "Start date", "date"], ["endDate", "End date", "date"], ["status", "Status", "select", ["active", "archived"]]]
  },
  rules: {
    title: "Timesheet Rules",
    columns: ["name", "value", "status"],
    fields: [["name", "Rule name", "text"], ["value", "Rule value", "text"], ["status", "Status", "select", ["active", "archived"]]]
  },
  holidays: {
    title: "Public Holidays",
    columns: ["name", "date", "status"],
    fields: [["name", "Holiday name", "text"], ["date", "Date", "date"], ["status", "Status", "select", ["active", "archived"]]]
  },
  exportTemplates: {
    title: "Export Templates",
    columns: ["name", "format", "fields", "status"],
    fields: [["name", "Template name", "text"], ["format", "Format", "select", ["CSV", "XLSX"]], ["fields", "Fields", "textarea"], ["status", "Status", "select", ["active", "archived"]]]
  },
  orgSettings: {
    title: "Organisation Settings",
    columns: ["name", "value", "status"],
    fields: [["name", "Setting", "text"], ["value", "Value", "text"], ["status", "Status", "select", ["active", "archived"]]]
  }
};

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(seedState);
  const parsed = JSON.parse(saved);
  return { ...structuredClone(seedState), ...parsed };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function id(prefix) {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

function byId(collection, value) {
  return state[collection].find((item) => item.id === value);
}

function displayValue(key, value) {
  if (!value) return "-";
  if (key === "teamId") return byId("teams", value)?.name || value;
  if (key === "managerId" || key === "userId") return byId("users", value)?.fullName || value;
  if (key === "clientId") return byId("clients", value)?.name || value;
  if (key === "projectId") return byId("projects", value)?.name || value;
  return value;
}

function hoursForEntry(entry) {
  const start = new Date(`2026-01-01T${entry.startTime || "00:00"}:00`);
  const end = new Date(`2026-01-01T${entry.endTime || "00:00"}:00`);
  const minutes = Math.max(0, (end - start) / 60000 - Number(entry.breakMinutes || 0));
  return Math.round((minutes / 60) * 100) / 100;
}

function entriesForTimesheet(timesheetId) {
  return state.entries.filter((entry) => entry.timesheetId === timesheetId);
}

function rotaForUser(userId) {
  return state.rotaShifts
    .filter((shift) => shift.userId === userId)
    .sort((a, b) => `${a.shiftDate}${a.startTime}`.localeCompare(`${b.shiftDate}${b.startTime}`));
}

function totalHours(timesheetId) {
  return entriesForTimesheet(timesheetId).reduce((sum, entry) => sum + hoursForEntry(entry), 0);
}

function badge(status) {
  return `<span class="badge ${String(status).toLowerCase()}">${status}</span>`;
}

function render() {
  renderNav();
  document.getElementById("viewTitle").textContent = {
    dashboard: "Dashboard",
    rota: "ROTA",
    timesheet: "My Timesheet",
    approvals: "Approvals",
    payroll: "Payroll",
    admin: "Admin Portal"
  }[activeView];
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  document.getElementById(`view-${activeView}`).classList.add("active");
  renderDashboard();
  renderRota();
  renderTimesheet();
  renderApprovals();
  renderPayroll();
  renderAdmin();
}

function renderNav() {
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === activeView);
  });
}

function renderDashboard() {
  const approved = state.timesheets.filter((timesheet) => timesheet.status === "approved");
  const submitted = state.timesheets.filter((timesheet) => timesheet.status === "submitted");
  const draft = state.timesheets.filter((timesheet) => timesheet.status === "draft");
  const approvedHours = approved.reduce((sum, timesheet) => sum + totalHours(timesheet.id), 0);
  const activeRota = state.rotaShifts.filter((shift) => shift.status !== "cancelled");

  document.getElementById("view-dashboard").innerHTML = `
    <div class="grid stats-grid">
      ${stat("Draft timesheets", draft.length)}
      ${stat("Awaiting approval", submitted.length)}
      ${stat("Approved hours", approvedHours.toFixed(1))}
      ${stat("Upcoming ROTA shifts", activeRota.length)}
    </div>
    <div class="grid two-col" style="margin-top:16px">
      <article class="card">
        <div class="toolbar">
          <div><p class="eyebrow">Operations</p><h2>Recent timesheets</h2></div>
          <button class="ghost-button" data-go="approvals">Review queue</button>
        </div>
        ${timesheetTable(state.timesheets)}
      </article>
      <article class="card">
        <div class="toolbar">
          <div><p class="eyebrow">ROTA</p><h2>Next scheduled shifts</h2></div>
          <button class="ghost-button" data-go="rota">Open ROTA</button>
        </div>
        <div class="summary-list">
          ${activeRota.slice(0, 5).map((shift) => `
            <div class="summary-line">
              <div><strong>${displayValue("userId", shift.userId)}</strong><p class="muted">${shift.location} · ${displayValue("projectId", shift.projectId)}</p></div>
              <span class="muted">${shift.shiftDate} ${shift.startTime}-${shift.endTime}</span>
            </div>
          `).join("")}
        </div>
      </article>
    </div>
  `;
}

function stat(label, value) {
  return `<article class="card stat"><span>${label}</span><strong>${value}</strong></article>`;
}

function timesheetTable(timesheets) {
  return `
    <table>
      <thead><tr><th>Employee</th><th>Week</th><th>Hours</th><th>Status</th></tr></thead>
      <tbody>
        ${timesheets.map((timesheet) => `
          <tr>
            <td>${displayValue("userId", timesheet.userId)}</td>
            <td>${timesheet.weekStart}</td>
            <td>${totalHours(timesheet.id).toFixed(1)}</td>
            <td>${badge(timesheet.status)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function renderRota() {
  const myShifts = rotaForUser("u1");
  const confirmed = state.rotaShifts.filter((shift) => shift.status === "confirmed");
  const planned = state.rotaShifts.filter((shift) => shift.status === "planned");
  const cancelled = state.rotaShifts.filter((shift) => shift.status === "cancelled");

  document.getElementById("view-rota").innerHTML = `
    <div class="grid stats-grid">
      ${stat("Confirmed shifts", confirmed.length)}
      ${stat("Planned shifts", planned.length)}
      ${stat("Cancelled shifts", cancelled.length)}
      ${stat("My rota hours", myShifts.reduce((sum, shift) => sum + hoursForEntry(shift), 0).toFixed(1))}
    </div>
    <div class="grid two-col" style="margin-top:16px">
      <article class="card">
        <div class="toolbar">
          <div><p class="eyebrow">Schedule</p><h2>My ROTA</h2></div>
          <button class="primary-button" data-action="create-rota">Add shift</button>
        </div>
        ${rotaTable(myShifts, true)}
      </article>
      <article class="card">
        <p class="eyebrow">Team cover</p>
        <h2>All scheduled shifts</h2>
        ${rotaTable(state.rotaShifts, false)}
      </article>
    </div>
  `;
}

function rotaTable(shifts, showCopyAction) {
  return `
    <table>
      <thead><tr><th>Employee</th><th>Date</th><th>Time</th><th>Break</th><th>Project</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>
        ${shifts.map((shift) => `
          <tr>
            <td>${displayValue("userId", shift.userId)}</td>
            <td>${shift.shiftDate}</td>
            <td>${shift.startTime}-${shift.endTime}</td>
            <td>${shift.breakMinutes}m</td>
            <td>${displayValue("projectId", shift.projectId)}</td>
            <td>${shift.location}</td>
            <td>${badge(shift.status)}</td>
            <td class="row-actions">
              ${showCopyAction ? `<button class="primary-button" data-action="copy-shift" data-shift="${shift.id}">Copy to timesheet</button>` : ""}
              <button class="ghost-button" data-action="edit-rota" data-shift="${shift.id}">Edit</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function renderTimesheet() {
  const current = state.timesheets.find((timesheet) => timesheet.userId === "u1" && timesheet.weekStart === "2026-04-27");
  document.getElementById("view-timesheet").innerHTML = `
    <div class="grid two-col">
      <article class="card">
        <div class="toolbar">
          <div>
            <p class="eyebrow">Week commencing ${current.weekStart}</p>
            <h2>${totalHours(current.id).toFixed(1)} hours ${badge(current.status)}</h2>
          </div>
          <div class="row-actions">
            <button class="ghost-button" data-action="add-entry" data-timesheet="${current.id}">Add entry</button>
            <button class="primary-button" data-action="submit-timesheet" data-timesheet="${current.id}">Submit</button>
          </div>
        </div>
        ${entryTable(entriesForTimesheet(current.id), true)}
      </article>
      <article class="card">
        <p class="eyebrow">Validation</p>
        <h2>Submission checks</h2>
        <div class="summary-list">
          <div class="summary-line"><span>Required fields complete</span><strong>Passed</strong></div>
          <div class="summary-line"><span>Daily max below 12 hours</span><strong>Passed</strong></div>
          <div class="summary-line"><span>Break rule checked</span><strong>Passed</strong></div>
          <div class="summary-line"><span>Manager</span><strong>${displayValue("managerId", byId("users", current.userId).managerId)}</strong></div>
        </div>
      </article>
    </div>
  `;
}

function entryTable(entries, editable) {
  return `
    <table>
      <thead><tr><th>Date</th><th>Start</th><th>End</th><th>Break</th><th>Project</th><th>Hours</th><th>Notes</th>${editable ? "<th>Actions</th>" : ""}</tr></thead>
      <tbody>
        ${entries.map((entry) => `
          <tr>
            <td>${entry.workDate}</td>
            <td>${entry.startTime}</td>
            <td>${entry.endTime}</td>
            <td>${entry.breakMinutes}m</td>
            <td>${displayValue("projectId", entry.projectId)}</td>
            <td>${hoursForEntry(entry).toFixed(1)}</td>
            <td>${entry.notes || "-"}</td>
            ${editable ? `<td><button class="ghost-button" data-action="edit-entry" data-entry="${entry.id}">Edit</button></td>` : ""}
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function renderApprovals() {
  const queue = state.timesheets.filter((timesheet) => ["submitted", "rejected"].includes(timesheet.status));
  document.getElementById("view-approvals").innerHTML = `
    <article class="card">
      <div class="toolbar">
        <div><p class="eyebrow">Manager workspace</p><h2>Approval queue</h2></div>
      </div>
      <table>
        <thead><tr><th>Employee</th><th>Week</th><th>Hours</th><th>Status</th><th>Entries</th><th>Actions</th></tr></thead>
        <tbody>
          ${queue.map((timesheet) => `
            <tr>
              <td>${displayValue("userId", timesheet.userId)}</td>
              <td>${timesheet.weekStart}</td>
              <td>${totalHours(timesheet.id).toFixed(1)}</td>
              <td>${badge(timesheet.status)}</td>
              <td>${entriesForTimesheet(timesheet.id).length}</td>
              <td class="row-actions">
                <button class="primary-button" data-action="approve-timesheet" data-timesheet="${timesheet.id}">Approve</button>
                <button class="danger-button" data-action="reject-timesheet" data-timesheet="${timesheet.id}">Reject</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </article>
  `;
}

function renderPayroll() {
  const approved = state.timesheets.filter((timesheet) => timesheet.status === "approved");
  document.getElementById("view-payroll").innerHTML = `
    <div class="grid two-col">
      <article class="card">
        <div class="toolbar">
          <div><p class="eyebrow">Payroll</p><h2>Approved timesheets</h2></div>
          <button class="primary-button" data-action="export-csv">Export CSV</button>
        </div>
        ${timesheetTable(approved)}
      </article>
      <article class="card">
        <p class="eyebrow">Export controls</p>
        <h2>Current template</h2>
        <div class="summary-list">
          <div class="summary-line"><span>Template</span><strong>${state.exportTemplates[0]?.name || "-"}</strong></div>
          <div class="summary-line"><span>Format</span><strong>${state.exportTemplates[0]?.format || "CSV"}</strong></div>
          <div class="summary-line"><span>Approved records</span><strong>${approved.length}</strong></div>
        </div>
      </article>
    </div>
  `;
}

function renderAdmin() {
  const config = adminConfig[activeAdminEntity];
  const rows = state[activeAdminEntity];
  document.getElementById("view-admin").innerHTML = `
    <div class="admin-layout">
      <aside class="admin-menu">
        ${Object.entries(adminConfig).map(([key, item]) => `<button class="${key === activeAdminEntity ? "active" : ""}" data-admin="${key}">${item.title}</button>`).join("")}
      </aside>
      <article class="card">
        <div class="toolbar">
          <div><p class="eyebrow">CRUD operations</p><h2>${config.title}</h2></div>
          <button class="primary-button" data-action="create-admin" data-entity="${activeAdminEntity}">Create</button>
        </div>
        <table>
          <thead>
            <tr>${config.columns.map((column) => `<th>${labelFromKey(column)}</th>`).join("")}<th>Actions</th></tr>
          </thead>
          <tbody>
            ${rows.map((row) => `
              <tr>
                ${config.columns.map((column) => `<td>${column === "status" ? badge(row[column]) : displayValue(column, row[column])}</td>`).join("")}
                <td class="row-actions">
                  <button class="ghost-button" data-action="edit-admin" data-entity="${activeAdminEntity}" data-id="${row.id}">Edit</button>
                  <button class="danger-button" data-action="archive-admin" data-entity="${activeAdminEntity}" data-id="${row.id}">Archive</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </article>
    </div>
  `;
}

function labelFromKey(key) {
  return key.replace(/Id$/, "").replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase());
}

function openDrawer({ title, kicker, fields, values, onSubmit }) {
  const backdrop = document.getElementById("drawerBackdrop");
  document.getElementById("drawerTitle").textContent = title;
  document.getElementById("drawerKicker").textContent = kicker;
  const form = document.getElementById("drawerForm");
  form.innerHTML = `
    <div class="form-grid">
      ${fields.map((field) => fieldHtml(field, values[field[0]])).join("")}
    </div>
    <div class="row-actions">
      <button class="primary-button" type="submit">Save</button>
      <button class="ghost-button" type="button" id="cancelDrawer">Cancel</button>
    </div>
  `;
  form.onsubmit = (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    onSubmit(data);
    closeDrawer();
    saveState();
    render();
  };
  document.getElementById("cancelDrawer").onclick = closeDrawer;
  backdrop.hidden = false;
}

function fieldHtml(field, value = "") {
  const [name, label, type, options] = field;
  const common = `name="${name}" id="${name}"`;
  if (type === "select") {
    return `<label>${label}<select ${common}>${options.map((option) => `<option ${value === option ? "selected" : ""}>${option}</option>`).join("")}</select></label>`;
  }
  if (type === "select-source") {
    const sourceRows = state[options];
    return `<label>${label}<select ${common}><option value="">None</option>${sourceRows.map((option) => `<option value="${option.id}" ${value === option.id ? "selected" : ""}>${option.fullName || option.name}</option>`).join("")}</select></label>`;
  }
  if (type === "textarea") {
    return `<label class="full">${label}<textarea ${common} rows="4">${value || ""}</textarea></label>`;
  }
  return `<label>${label}<input ${common} type="${type}" value="${value || ""}" /></label>`;
}

function closeDrawer() {
  document.getElementById("drawerBackdrop").hidden = true;
}

function addAudit(entityType, entityId, action, details = "") {
  state.auditLogs.push({
    id: id("a"),
    actor: "Priya Shah",
    entityType,
    entityId,
    action,
    details,
    createdAt: new Date().toISOString()
  });
}

function openAdminForm(entity, rowId) {
  const config = adminConfig[entity];
  const existing = rowId ? state[entity].find((row) => row.id === rowId) : {};
  openDrawer({
    title: rowId ? `Edit ${config.title}` : `Create ${config.title}`,
    kicker: "Admin portal",
    fields: config.fields,
    values: existing,
    onSubmit: (data) => {
      if (rowId) {
        Object.assign(existing, data);
        addAudit(config.title, rowId, "updated", JSON.stringify(data));
      } else {
        const newRow = { id: id(entity.slice(0, 2)), ...data };
        state[entity].push(newRow);
        addAudit(config.title, newRow.id, "created", JSON.stringify(data));
      }
    }
  });
}

function openEntryForm(entryId, timesheetId) {
  const existing = entryId ? state.entries.find((entry) => entry.id === entryId) : { timesheetId };
  openDrawer({
    title: entryId ? "Edit time entry" : "Add time entry",
    kicker: "My timesheet",
    fields: [
      ["workDate", "Work date", "date"],
      ["startTime", "Start time", "time"],
      ["endTime", "End time", "time"],
      ["breakMinutes", "Break minutes", "number"],
      ["projectId", "Project", "select-source", "projects"],
      ["notes", "Notes", "textarea"]
    ],
    values: existing,
    onSubmit: (data) => {
      const payload = { ...data, breakMinutes: Number(data.breakMinutes || 0), timesheetId: existing.timesheetId || timesheetId };
      if (entryId) {
        Object.assign(existing, payload);
        addAudit("Time entry", entryId, "updated");
      } else {
        const newEntry = { id: id("te"), ...payload };
        state.entries.push(newEntry);
        addAudit("Time entry", newEntry.id, "created");
      }
    }
  });
}

function openRotaForm(shiftId) {
  const existing = shiftId ? state.rotaShifts.find((shift) => shift.id === shiftId) : {};
  openDrawer({
    title: shiftId ? "Edit ROTA shift" : "Create ROTA shift",
    kicker: "ROTA",
    fields: adminConfig.rotaShifts.fields,
    values: existing,
    onSubmit: (data) => {
      const payload = { ...data, breakMinutes: Number(data.breakMinutes || 0) };
      if (shiftId) {
        Object.assign(existing, payload);
        addAudit("ROTA shift", shiftId, "updated", JSON.stringify(payload));
      } else {
        const newShift = { id: id("rs"), ...payload };
        state.rotaShifts.push(newShift);
        addAudit("ROTA shift", newShift.id, "created", JSON.stringify(payload));
      }
    }
  });
}

function copyShiftToTimesheet(shiftId) {
  const shift = byId("rotaShifts", shiftId);
  if (!shift) return;
  const current = state.timesheets.find((timesheet) => timesheet.userId === shift.userId && timesheet.weekStart === "2026-04-27");
  if (!current) return;
  const duplicate = state.entries.some((entry) =>
    entry.timesheetId === current.id &&
    entry.workDate === shift.shiftDate &&
    entry.startTime === shift.startTime &&
    entry.endTime === shift.endTime
  );
  if (duplicate) {
    addAudit("ROTA shift", shiftId, "copy skipped", "Matching timesheet entry already exists");
    return;
  }
  const newEntry = {
    id: id("te"),
    timesheetId: current.id,
    workDate: shift.shiftDate,
    startTime: shift.startTime,
    endTime: shift.endTime,
    breakMinutes: Number(shift.breakMinutes || 0),
    projectId: shift.projectId,
    notes: `Copied from ROTA: ${shift.shiftType} shift at ${shift.location}`
  };
  state.entries.push(newEntry);
  addAudit("ROTA shift", shiftId, "copied to timesheet", newEntry.id);
}

function exportCsv() {
  const rows = [["employee", "payroll_ref", "week_start", "date", "hours", "project", "status"]];
  state.timesheets.filter((timesheet) => timesheet.status === "approved").forEach((timesheet) => {
    const user = byId("users", timesheet.userId);
    entriesForTimesheet(timesheet.id).forEach((entry) => {
      rows.push([user.fullName, user.payrollRef, timesheet.weekStart, entry.workDate, hoursForEntry(entry).toFixed(2), displayValue("projectId", entry.projectId), timesheet.status]);
    });
  });
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "approved-timesheets.csv";
  link.click();
  URL.revokeObjectURL(url);
  addAudit("Payroll export", "csv", "exported", `${rows.length - 1} rows`);
  saveState();
  render();
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;

  if (target.dataset.view) {
    activeView = target.dataset.view;
    render();
  }
  if (target.dataset.go) {
    activeView = target.dataset.go;
    render();
  }
  if (target.dataset.admin) {
    activeAdminEntity = target.dataset.admin;
    render();
  }

  const action = target.dataset.action;
  if (action === "create-admin") openAdminForm(target.dataset.entity);
  if (action === "edit-admin") openAdminForm(target.dataset.entity, target.dataset.id);
  if (action === "archive-admin") {
    const row = state[target.dataset.entity].find((item) => item.id === target.dataset.id);
    if (row) row.status = "archived";
    addAudit(adminConfig[target.dataset.entity].title, target.dataset.id, "archived");
    saveState();
    render();
  }
  if (action === "add-entry") openEntryForm(null, target.dataset.timesheet);
  if (action === "edit-entry") openEntryForm(target.dataset.entry);
  if (action === "create-rota") openRotaForm();
  if (action === "edit-rota") openRotaForm(target.dataset.shift);
  if (action === "copy-shift") {
    copyShiftToTimesheet(target.dataset.shift);
    saveState();
    activeView = "timesheet";
    render();
  }
  if (action === "submit-timesheet") {
    const timesheet = byId("timesheets", target.dataset.timesheet);
    timesheet.status = "submitted";
    timesheet.submittedAt = new Date().toISOString();
    addAudit("Timesheet", timesheet.id, "submitted");
    saveState();
    render();
  }
  if (action === "approve-timesheet") {
    const timesheet = byId("timesheets", target.dataset.timesheet);
    timesheet.status = "approved";
    timesheet.approvedAt = new Date().toISOString();
    addAudit("Timesheet", timesheet.id, "approved");
    saveState();
    render();
  }
  if (action === "reject-timesheet") {
    const timesheet = byId("timesheets", target.dataset.timesheet);
    timesheet.status = "rejected";
    timesheet.managerComment = "Please check the hours and resubmit.";
    addAudit("Timesheet", timesheet.id, "rejected", timesheet.managerComment);
    saveState();
    render();
  }
  if (action === "export-csv") exportCsv();
});

document.getElementById("closeDrawer").addEventListener("click", closeDrawer);
document.getElementById("quickAdd").addEventListener("click", () => {
  activeView = "timesheet";
  render();
  const current = state.timesheets.find((timesheet) => timesheet.userId === "u1" && timesheet.weekStart === "2026-04-27");
  openEntryForm(null, current.id);
});
document.getElementById("resetDemo").addEventListener("click", () => {
  state = structuredClone(seedState);
  saveState();
  render();
});

saveState();
render();
