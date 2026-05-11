const leadForm = document.getElementById("leadForm");

const leadTableBody =
    document.getElementById("leadTableBody");

const searchInput =
    document.getElementById("searchInput");

const filterStatus =
    document.getElementById("filterStatus");

const totalLeads =
    document.getElementById("totalLeads");

const convertedLeads =
    document.getElementById("convertedLeads");
// CHECK LOGIN

const token =
    localStorage.getItem("token");

if(!token){

    window.location.href =
        "login.html";

}
let leads = [];

// LOAD LEADS

document.addEventListener(
    "DOMContentLoaded",
    fetchLeads
);

// FETCH LEADS FROM BACKEND

async function fetchLeads(){

    const response =
        await fetch("http://localhost:5000/leads");

    leads = await response.json();

    displayLeads();

}

// ADD LEAD

leadForm.addEventListener("submit",
async function(e){

    e.preventDefault();

    const lead = {

        name:
            document.getElementById("name").value,

        email:
            document.getElementById("email").value,

        status:
            document.getElementById("status").value,

        notes:
            document.getElementById("notes").value

    };

    // SEND TO BACKEND

    await fetch("http://localhost:5000/leads", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(lead)

    });

    fetchLeads();

    leadForm.reset();

});

// DISPLAY LEADS
function displayLeads(){

    leadTableBody.innerHTML = "";

    let filteredLeads = leads.filter(function(lead){

        const matchesSearch =
            lead.name.toLowerCase()
            .includes(searchInput.value.toLowerCase());

        const matchesStatus =
            filterStatus.value === "All"
            ||
            lead.status === filterStatus.value;

        return matchesSearch && matchesStatus;

    });

    filteredLeads.forEach(function(lead){

        const row =
            document.createElement("tr");

        row.innerHTML = `

            <td>${lead.name}</td>

            <td>${lead.email}</td>

            <td>${lead.status}</td>

            <td>${lead.notes}</td>

            <td>

                <button class="edit-btn">
                    Edit
                </button>

                <button class="delete-btn">
                    Delete
                </button>

            </td>

        `;

        // DELETE

        row.querySelector(".delete-btn")
        .addEventListener("click",
        async function(){

            await fetch(
                `http://localhost:5000/leads/${lead.email}`,
                {
                    method: "DELETE"
                }
            );

            fetchLeads();

        });

        // EDIT

        row.querySelector(".edit-btn")
        .addEventListener("click",
        async function(){

            // FILL FORM

            document.getElementById("name").value =
                lead.name;

            document.getElementById("email").value =
                lead.email;

            document.getElementById("status").value =
                lead.status;

            document.getElementById("notes").value =
                lead.notes;

            // DELETE OLD DATA

            await fetch(
                `http://localhost:5000/leads/${lead.email}`,
                {
                    method: "DELETE"
                }
            );

            fetchLeads();

        });

        leadTableBody.appendChild(row);

    });

    updateStats();
    renderChart();

}

// SEARCH

searchInput.addEventListener(
    "input",
    displayLeads
);

// FILTER

filterStatus.addEventListener(
    "change",
    displayLeads
);

// UPDATE DASHBOARD

function updateStats(){

    totalLeads.textContent =
        leads.length;

    const converted =
        leads.filter(function(lead){

            return lead.status === "Converted";

        });

    convertedLeads.textContent =
        converted.length;

}
const themeToggle =
    document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

});
function renderChart(){

    const ctx =
        document.getElementById("leadChart");

    const newLeads =
        leads.filter(l => l.status === "New").length;

    const contacted =
        leads.filter(l => l.status === "Contacted").length;

    const converted =
        leads.filter(l => l.status === "Converted").length;

    new Chart(ctx, {

        type: "bar",

        data: {

            labels: [
                "New",
                "Contacted",
                "Converted"
            ],

            datasets: [{

                label: "Lead Status",

                data: [
                    newLeads,
                    contacted,
                    converted
                ]

            }]

        }

    });

}
// LOGOUT

const logoutBtn =
    document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", () => {

    localStorage.removeItem("token");

    window.location.href =
        "login.html";

});
// EXPORT EXCEL

const excelBtn =
    document.getElementById("excelBtn");

excelBtn.addEventListener("click", () => {

    const worksheet =
        XLSX.utils.json_to_sheet(leads);

    const workbook =
        XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(

        workbook,

        worksheet,

        "Leads"

    );

    XLSX.writeFile(

        workbook,

        "CRM_Leads.xlsx"

    );

});
// EXPORT PDF

const pdfBtn =
    document.getElementById("pdfBtn");

pdfBtn.addEventListener("click", () => {

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    doc.text(

        "CRM Leads Report",

        20,

        20

    );

    let y = 40;

    leads.forEach((lead, index) => {

        doc.text(

            `${index + 1}. ${lead.name} | ${lead.email} | ${lead.status}`,

            20,

            y

        );

        y += 10;

    });

    doc.save("CRM_Leads.pdf");

});