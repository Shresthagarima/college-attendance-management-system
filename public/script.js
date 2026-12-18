const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

if (!token || !user) {
    window.location.href = "/";
}

const authHeaders = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
};

const welcome = document.getElementById("welcome");
const notice = document.getElementById("notice");
welcome.textContent = `Welcome, ${user.name} (${user.role})`;

if (user.role !== "admin") {
    document.getElementById("studentFormCard").hidden = true;
}
if (!["admin", "teacher"].includes(user.role)) {
    document.getElementById("attendanceFormCard").hidden = true;
}

function showMessage(message, isError = false) {
    notice.textContent = message;
    notice.className = isError ? "error" : "success";
}

function addCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value ?? "";
    row.appendChild(cell);
}

async function loadStudents() {
    const response = await fetch("/api/students", { headers: authHeaders });
    const data = await response.json();

    if (!response.ok) {
        showMessage(data.message, true);
        return;
    }

    const tbody = document.getElementById("studentsBody");
    const select = document.getElementById("attendanceStudentId");
    tbody.replaceChildren();
    select.replaceChildren(new Option("Select student", ""));

    data.forEach(student => {
        const row = document.createElement("tr");
        addCell(row, student.name);
        addCell(row, student.studentId);
        addCell(row, student.className);
        addCell(row, student.rollNumber);
        addCell(row, student._id);
        tbody.appendChild(row);

        select.add(new Option(`${student.name} (${student.studentId})`, student._id));
    });
}

async function loadAttendance() {
    const response = await fetch("/api/attendance", { headers: authHeaders });
    const data = await response.json();

    if (!response.ok) {
        showMessage(data.message, true);
        return;
    }

    const tbody = document.getElementById("attendanceBody");
    tbody.replaceChildren();

    data.forEach(record => {
        const row = document.createElement("tr");
        addCell(row, record.student?.name || "Unknown");
        addCell(row, record.subject);
        addCell(row, record.date);
        addCell(row, record.status);
        tbody.appendChild(row);
    });
}

document.getElementById("studentForm").addEventListener("submit", async event => {
    event.preventDefault();

    const student = {
        studentId: document.getElementById("studentId").value.trim(),
        name: document.getElementById("studentName").value.trim(),
        email: document.getElementById("studentEmail").value.trim(),
        className: document.getElementById("className").value.trim(),
        rollNumber: document.getElementById("rollNumber").value.trim()
    };

    const response = await fetch("/api/students", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(student)
    });
    const data = await response.json();

    showMessage(data.message, !response.ok);
    if (response.ok) {
        event.target.reset();
        await loadStudents();
    }
});

document.getElementById("attendanceForm").addEventListener("submit", async event => {
    event.preventDefault();

    const attendance = {
        student: document.getElementById("attendanceStudentId").value,
        subject: document.getElementById("subject").value.trim(),
        date: document.getElementById("date").value,
        status: document.getElementById("status").value
    };

    const response = await fetch("/api/attendance", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(attendance)
    });
    const data = await response.json();

    showMessage(data.message, !response.ok);
    if (response.ok) {
        event.target.reset();
        await loadAttendance();
    }
});

document.getElementById("loadStudents").addEventListener("click", loadStudents);
document.getElementById("loadAttendance").addEventListener("click", loadAttendance);

document.getElementById("logoutButton").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
});

if (["admin", "teacher"].includes(user.role)) {
    loadStudents();
    loadAttendance();
}
