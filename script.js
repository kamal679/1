// script.js

// ---------------------------
// Demo Data - 6 Sample Subjects
// ---------------------------

let subjects = JSON.parse(localStorage.getItem("subjects")) || [
    {
        subject: "Mathematics",
        credits: 4,
        marks: 95
    },
    {
        subject: "Physics",
        credits: 3,
        marks: 82
    },
    {
        subject: "Data Structures",
        credits: 4,
        marks: 76
    },
    {
        subject: "Digital Electronics",
        credits: 3,
        marks: 67
    },
    {
        subject: "Engineering Mechanics",
        credits: 3,
        marks: 58
    },
    {
        subject: "Environmental Studies",
        credits: 2,
        marks: 35
    }
];

let semesterSGPAs = JSON.parse(localStorage.getItem("semesterSGPAs")) || [];

// DOM Elements
const form = document.getElementById("subjectForm");
const tableBody = document.getElementById("subjectTableBody");
const sgpaValue = document.getElementById("sgpaValue");
const finalSGPA = document.getElementById("finalSGPA");
const cgpaValue = document.getElementById("cgpaValue");
const finalCGPA = document.getElementById("finalCGPA");
const progressCircle = document.querySelector(".progress-circle");
const statusText = document.getElementById("statusText");
const academicStatus = document.getElementById("academicStatus");
const gradeCardSubjects = document.getElementById("gradeCardSubjects");
const semesterList = document.getElementById("semesterList");

// ---------------------------
// Grade Calculation Function
// ---------------------------

function getGradeDetails(marks) {

    // Grade Mapping according to Indian Universities

    if (marks >= 90) {
        return { grade: "O", points: 10 };
    } else if (marks >= 80) {
        return { grade: "A+", points: 9 };
    } else if (marks >= 70) {
        return { grade: "A", points: 8 };
    } else if (marks >= 60) {
        return { grade: "B+", points: 7 };
    } else if (marks >= 50) {
        return { grade: "B", points: 6 };
    } else if (marks >= 40) {
        return { grade: "C", points: 5 };
    } else {
        return { grade: "F", points: 0 };
    }
}

// ---------------------------
// Render Subjects Table
// ---------------------------

function renderTable() {

    tableBody.innerHTML = "";
    gradeCardSubjects.innerHTML = "";

    subjects.forEach((sub, index) => {

        const details = getGradeDetails(sub.marks);

        // Contribution = Grade Points × Credits
        const contribution = details.points * sub.credits;

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${sub.subject}</td>
            <td>${sub.credits}</td>
            <td>${sub.marks}</td>
            <td class="${details.grade === 'F' ? 'fail' : 'pass'}">
                ${details.grade}
            </td>
            <td>${details.points}</td>
            <td>${contribution}</td>
            <td>
                <button class="delete-btn" onclick="deleteSubject(${index})">
                    Delete
                </button>
            </td>
        `;

        tableBody.appendChild(row);

        // Grade Card Display
        const gradeItem = document.createElement("p");

        gradeItem.innerHTML = `
            <strong>${sub.subject}</strong>
            | Credits: ${sub.credits}
            | Marks: ${sub.marks}
            | Grade: ${details.grade}
        `;

        gradeCardSubjects.appendChild(gradeItem);
    });

    calculateSGPA();

    localStorage.setItem("subjects", JSON.stringify(subjects));
}

// ---------------------------
// SGPA Calculation
// ---------------------------

function calculateSGPA() {

    let totalCredits = 0;
    let weightedPoints = 0;

    /*
        SGPA Formula:

        SGPA = Sum of (Grade Points × Credits)
               --------------------------------
                  Total Sum of Credits

        Example:
        Subject A:
            Credits = 4
            Grade Points = 9
            Contribution = 36

        Add contributions of all subjects
        Divide by total credits
    */

    subjects.forEach(sub => {

        const details = getGradeDetails(sub.marks);

        weightedPoints += details.points * sub.credits;

        totalCredits += sub.credits;
    });

    const sgpa = totalCredits === 0
        ? 0
        : (weightedPoints / totalCredits);

    const finalValue = sgpa.toFixed(2);

    sgpaValue.textContent = finalValue;
    finalSGPA.textContent = finalValue;

    updateProgressCircle(sgpa);

    updateStatus(sgpa);

    calculateCGPA();
}

// ---------------------------
// Progress Circle
// ---------------------------

function updateProgressCircle(sgpa) {

    const percentage = (sgpa / 10) * 360;

    progressCircle.style.background =
        `conic-gradient(
            #F57F17 ${percentage}deg,
            #ddd ${percentage}deg
        )`;
}

// ---------------------------
// Academic Status
// ---------------------------

function updateStatus(sgpa) {

    let status = "";

    if (sgpa >= 9) {
        status = "Honours";
    } else if (sgpa >= 8) {
        status = "First Class with Distinction";
    } else if (sgpa >= 7) {
        status = "First Class";
    } else if (sgpa >= 6) {
        status = "Second Class";
    } else if (sgpa >= 5) {
        status = "Pass";
    } else {
        status = "Needs Improvement";
    }

    statusText.textContent = status;
    academicStatus.textContent = status;
}

// ---------------------------
// Delete Subject
// ---------------------------

function deleteSubject(index) {

    subjects.splice(index, 1);

    renderTable();
}

// ---------------------------
// Add Subject Form
// ---------------------------

form.addEventListener("submit", function(e) {

    e.preventDefault();

    const subject = document.getElementById("subjectName").value;
    const credits = parseInt(document.getElementById("credits").value);
    const marks = parseInt(document.getElementById("marks").value);

    subjects.push({
        subject,
        credits,
        marks
    });

    renderTable();

    form.reset();
});

// ---------------------------
// CGPA Tracker
// ---------------------------

document.getElementById("addSGPA").addEventListener("click", () => {

    const value = parseFloat(
        document.getElementById("previousSGPA").value
    );

    if (!isNaN(value)) {

        semesterSGPAs.push(value);

        localStorage.setItem(
            "semesterSGPAs",
            JSON.stringify(semesterSGPAs)
        );

        document.getElementById("previousSGPA").value = "";

        renderSemesterList();

        calculateCGPA();
    }
});

// ---------------------------
// Render Semester SGPA List
// ---------------------------

function renderSemesterList() {

    semesterList.innerHTML = "";

    semesterSGPAs.forEach((sgpa, index) => {

        const li = document.createElement("li");

        li.textContent = `Semester ${index + 1}: SGPA ${sgpa}`;

        semesterList.appendChild(li);
    });
}

// ---------------------------
// Calculate CGPA
// ---------------------------

function calculateCGPA() {

    const currentSGPA = parseFloat(sgpaValue.textContent);

    let allSemesters = [...semesterSGPAs, currentSGPA];

    let total = 0;

    allSemesters.forEach(value => {
        total += value;
    });

    const cgpa = allSemesters.length === 0
        ? 0
        : (total / allSemesters.length);

    cgpaValue.textContent = cgpa.toFixed(2);

    finalCGPA.textContent = cgpa.toFixed(2);
}

// ---------------------------
// Export Grade Card
// ---------------------------

document.getElementById("exportBtn")
.addEventListener("click", exportGradeCard);

function exportGradeCard() {

    let content = `
B.TECH GRADE CARD
========================

Subjects:
`;

    subjects.forEach(sub => {

        const details = getGradeDetails(sub.marks);

        content += `
${sub.subject}
Credits: ${sub.credits}
Marks: ${sub.marks}
Grade: ${details.grade}

`;
    });

    content += `
========================
SGPA: ${finalSGPA.textContent}
CGPA: ${finalCGPA.textContent}
Status: ${academicStatus.textContent}
`;

    const blob = new Blob([content], { type: "text/plain" });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "Grade_Card.txt";

    link.click();
}

// ---------------------------
// Initial Render
// ---------------------------

renderTable();

renderSemesterList();