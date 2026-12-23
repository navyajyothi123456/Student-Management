
const API_URL = "/api/students";

const studentForm = document.getElementById("studentForm");
const studentId = document.getElementById("studentId");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const courseInput = document.getElementById("course");
const phoneInput = document.getElementById("phone");

const tableBody = document.getElementById("studentTableBody");
const totalStudents = document.getElementById("totalStudents");
const dashboardTotalStudents = document.getElementById("dashboardTotalStudents");
const dashboardTotalCourses = document.getElementById("dashboardTotalCourses");
const searchInput = document.getElementById("searchInput");

const saveButton = document.getElementById("saveButton");
const cancelButton = document.getElementById("cancelButton");
const formTitle = document.getElementById("formTitle");

let students = [];
let courseDistributionChart = null;

async function loadStudents() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load students");
        }

        students = await response.json();

        displayStudents();

    } catch (error) {
        console.error(error);
        alert("Could not load students. Please check your backend.");
    }
}

function displayStudents() {

    const searchText = searchInput.value.toLowerCase();

    const filteredStudents = students.filter(student =>
        [student.name, student.email, student.course, student.phone]
            .some(value =>
                String(value || "").toLowerCase().includes(searchText)
            )
    );

    tableBody.innerHTML = "";

    // Dashboard statistics
    totalStudents.textContent = students.length;
    dashboardTotalStudents.textContent = students.length;

    // Calculate course counts
    const courseCounts = {};

    students.forEach(student => {

        const course = student.course?.trim();

        if (course) {
            courseCounts[course] = (courseCounts[course] || 0) + 1;
        }

    });

    const uniqueCourses = new Set(
        Object.keys(courseCounts).map(course => course.toLowerCase())
    );

    dashboardTotalCourses.textContent = uniqueCourses.size;

    // Display course-wise analytics
    const courseAnalytics = document.getElementById("courseAnalytics");

    if (courseAnalytics) {

        courseAnalytics.innerHTML = "";

        if (Object.keys(courseCounts).length === 0) {

            courseAnalytics.innerHTML =
                "<p>No course data available yet.</p>";

        } else {

            Object.entries(courseCounts).forEach(([course, count]) => {

                const card = document.createElement("div");
                card.className = "course-card";

                const heading = document.createElement("h3");
                heading.textContent = course;

                const description = document.createElement("p");
                description.textContent = "Enrolled Students";

                const number = document.createElement("p");
                number.className = "course-count";
                number.textContent = count;

                card.appendChild(heading);
                card.appendChild(description);
                card.appendChild(number);

                courseAnalytics.appendChild(card);

            });
        }
    }

    // Update course distribution chart
    const chartCanvas = document.getElementById("courseChart");

    if (chartCanvas && typeof Chart !== "undefined") {

        const chartLabels = Object.keys(courseCounts);
        const chartValues = Object.values(courseCounts);

        if (courseDistributionChart) {
            courseDistributionChart.destroy();
        }

        courseDistributionChart = new Chart(chartCanvas, {

            type: "doughnut",

            data: {
                labels: chartLabels,

                datasets: [{
                    label: "Number of Students",

                    data: chartValues,

                    backgroundColor: [
                        "#2563eb",
                        "#16a34a",
                        "#f59e0b",
                        "#9333ea",
                        "#ef4444",
                        "#0891b2"
                    ],

                    borderWidth: 2
                }]
            },

            options: {
                responsive: true,

                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        });
    }

    // Display student records
    filteredStudents.forEach(student => {

        const row = document.createElement("tr");

        const values = [
            student.id,
            student.name,
            student.email,
            student.course,
            student.phone
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "";

            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", () => editStudent(student));

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () =>
            deleteStudent(student.id)
        );

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        tableBody.appendChild(row);

    });
}

// Add or update student
studentForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const student = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        course: courseInput.value.trim(),
        phone: phoneInput.value.trim()
    };

    const id = studentId.value;

    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? "PUT" : "POST";

    try {

        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(student)

        });

        if (!response.ok) {

            const errorText = await response.text();

            throw new Error(errorText || "Unable to save student");

        }

        alert(
            id
                ? "Student updated successfully!"
                : "Student added successfully!"
        );

        resetForm();

        await loadStudents();

    } catch (error) {

        console.error(error);

        alert("Error saving student. Please check the backend.");

    }
});

// Edit student
function editStudent(student) {

    studentId.value = student.id;

    nameInput.value = student.name;
    emailInput.value = student.email;
    courseInput.value = student.course;
    phoneInput.value = student.phone;

    formTitle.textContent = "Update Student";

    saveButton.textContent = "Update Student";

    cancelButton.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// Delete student
async function deleteStudent(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete student");
        }

        alert("Student deleted successfully!");

        await loadStudents();

    } catch (error) {

        console.error(error);

        alert("Error deleting student.");

    }

}

// Reset form
function resetForm() {

    studentForm.reset();

    studentId.value = "";

    formTitle.textContent = "Add New Student";

    saveButton.textContent = "Add Student";

    cancelButton.hidden = true;

}

cancelButton.addEventListener("click", resetForm);

searchInput.addEventListener("input", displayStudents);

// Load students when page opens
loadStudents();
