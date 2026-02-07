// Database simulation
const SYMPTOMS_LIST = [
  "Fever",
  "Dry Cough",
  "Headache",
  "Fatigue",
  "Nausea",
  "Muscle Pain",
  "Sore Throat",
  "Dizziness",
  "Shortness of Breath",
  "Loss of Taste",
  "Skin Rash",
  "Chest Pain",
];

const DIAGNOSIS_LOGIC = {
  "Influenza (Flu)": ["Fever", "Cough", "Muscle Pain", "Fatigue"],
  Migraine: ["Headache", "Nausea", "Dizziness"],
  "Common Cold": ["Sore Throat", "Cough", "Fever"],
  Dehydration: ["Dizziness", "Headache", "Fatigue"],
  "Allergic Reaction": ["Skin Rash", "Sore Throat"],
};

let UserData = JSON.parse(localStorage.getItem("aura_pro_v2")) || {
  name: "",
  history: [],
  water: 0,
  bmi: null,
  status: "Optimal",
};
let selected = [];

function init() {
  lucide.createIcons();
  renderSymptoms();
  if (UserData.name) showApp();
  updateAllUI();
  document.getElementById("current-date").innerText =
    new Date().toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
}

// Auth Logic
document.getElementById("login-form").onsubmit = (e) => {
  e.preventDefault();
  UserData.name = document.getElementById("user-name").value;
  saveData();
  showApp();
};

function showApp() {
  document.getElementById("auth-view").style.display = "none";
  document.getElementById("main-app").classList.remove("hidden");
  document.getElementById("header-name").innerText = UserData.name;
  document.getElementById("user-avatar").innerText = UserData.name
    .charAt(0)
    .toUpperCase();
}

// Diagnosis Engine Logic
function renderSymptoms(filter = "") {
  const grid = document.getElementById("symptoms-grid");
  grid.innerHTML = SYMPTOMS_LIST.filter((s) =>
    s.toLowerCase().includes(filter.toLowerCase()),
  )
    .map(
      (s) => `
                    <div onclick="toggleS('${s}', this)" class="symptom-card p-4 bg-white dark:bg-slate-900 rounded-[22px] border-2 ${selected.includes(s) ? "border-medical-500 text-medical-500 shadow-md" : "border-transparent"} text-center font-bold text-xs transition-all cursor-pointer hover:border-medical-500/30 active:scale-90">
                        ${s}
                    </div>
                `,
    )
    .join("");
}

function filterSymptoms(val) {
  renderSymptoms(val);
}

function toggleS(s, el) {
  if (selected.includes(s)) {
    selected = selected.filter((x) => x !== s);
  } else {
    selected.push(s);
  }
  document.getElementById("mob-count").innerText = selected.length;
  renderSymptoms();
}

function clearSelected() {
  selected = [];
  document.getElementById("mob-count").innerText = 0;
  document.getElementById("analysis-result").classList.add("hidden");
  renderSymptoms();
}
function runAIEngine() {
  if (selected.length === 0)
    return alert("Please select at least one symptom.");

  const resDiv = document.getElementById("analysis-result");
  resDiv.classList.remove("hidden");

  let detected = "General Fatigue";
  let action =
    "Rest and monitor your symptoms. If they persist for more than 48 hours, see a doctor.";
  let confidence = 50; 

  for (let [cond, symps] of Object.entries(DIAGNOSIS_LOGIC)) {
    const match = symps.filter((s) => selected.includes(s)).length;
    const conf = Math.round((match / symps.length) * 100); 
    if (match >= 1 && conf > confidence) {

      detected = cond;
      action = `Strong match with ${cond}. Recommended: Hydration, rest, and avoiding physical strain. Consult a specialist if symptoms worsen.`;
      confidence = conf;
    }
  }

  document.getElementById("res-condition").innerText = detected;
  document.getElementById("res-action").innerText = action;

  const confidenceDiv = resDiv.querySelector(
    ".text-xl.font-black.text-green-500",
  );
  if (confidenceDiv) confidenceDiv.innerText = confidence + "%";

  resDiv.scrollIntoView({ behavior: "smooth" });
}

// Vitals Logic
function addWater(ml) {
  UserData.water += ml;
  updateAllUI();
  saveData();
}

function resetWater() {
  UserData.water = 0;
  document.getElementById("w-val").innerText = UserData.water; 
  saveData(); 
}

function calcBMIMobile() {
  const w = parseFloat(document.getElementById("m-w").value);
  const h = parseFloat(document.getElementById("m-h").value) / 100;
  if (w > 0 && h > 0) {
    const bmi = (w / (h * h)).toFixed(1);
    UserData.bmi = bmi;
    saveData();
    updateAllUI();
  }
}

// Vault & UI Sync
function saveRecord() {
  const record = {
    id: Date.now(),
    date: new Date().toLocaleDateString(),
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    condition: document.getElementById("res-condition").innerText,
    symptoms: [...selected],
  };
  UserData.history.unshift(record);
  saveData();
  updateAllUI();
  alert("Health record encrypted and saved to Vault.");
  navTo("vault");
}

function updateAllUI() {
  // Water
  document.getElementById("w-val").innerText = UserData.water;

  // BMI
  if (UserData.bmi) {
    document.getElementById("bmi-display").classList.remove("hidden");
    document.getElementById("bmi-num").innerText = UserData.bmi;
    const badge = document.getElementById("bmi-badge");
    badge.classList.remove(
      "hidden",
      "bg-green-500",
      "bg-yellow-500",
      "bg-red-500",
    );
    if (UserData.bmi < 18.5) {
      badge.innerText = "UNDERWEIGHT";
      badge.classList.add("bg-yellow-500");
    } else if (UserData.bmi < 25) {
      badge.innerText = "NORMAL";
      badge.classList.add("bg-green-500");
    } else {
      badge.innerText = "OVERWEIGHT";
      badge.classList.add("bg-red-500");
    }
    badge.classList.add("text-white");
  }

  // Vault List
  const list = document.getElementById("vault-list");
  const empty = document.getElementById("empty-vault");
  if (UserData.history.length === 0) {
    list.innerHTML = "";
    empty.classList.remove("hidden");
  } else {
    empty.classList.add("hidden");
    list.innerHTML = UserData.history
      .map(
        (item) => `
                    <div class="mobile-card p-6 border-l-4 border-medical-500 flex justify-between items-start animate-fadeIn">
                        <div>
                            <div class="flex items-center gap-2 mb-1">
                                <span class="text-[10px] font-black text-slate-400 uppercase">${item.date}</span>
                                <span class="w-1 h-1 bg-slate-300 rounded-full"></span>
                                <span class="text-[10px] font-black text-slate-400 uppercase">${item.time}</span>
                            </div>
                            <h4 class="text-lg font-black">${item.condition}</h4>
                            <p class="text-xs text-slate-500 mt-2 flex flex-wrap gap-1">
                                ${item.symptoms.map((s) => `<span class="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">${s}</span>`).join("")}
                            </p>
                        </div>
                        <button onclick="deleteRecord(${item.id})" class="text-slate-300 hover:text-red-500 transition-colors">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>
                `,
      )
      .join("");
  }
  lucide.createIcons();
}

function deleteRecord(id) {
  UserData.history = UserData.history.filter((i) => i.id !== id);
  saveData();
  updateAllUI();
}

function clearVault() {
  if (confirm("Are you sure? This will delete all medical history.")) {
    UserData.history = [];
    saveData();
    updateAllUI();
  }
}

// Core Functions
function navTo(tab) {
  document
    .querySelectorAll(".view-section")
    .forEach((s) => s.classList.remove("active"));
  document.getElementById("view-" + tab).classList.add("active");

  document
    .querySelectorAll(".nav-item")
    .forEach((i) => i.classList.remove("active-tab-mobile", "text-slate-400"));
  document.getElementById("nav-" + tab).classList.add("active-tab-mobile");
  lucide.createIcons();
}

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("aura_theme", isDark ? "dark" : "light");
  lucide.createIcons();
}

function saveData() {
  localStorage.setItem("aura_pro_v2", JSON.stringify(UserData));
}
function logout() {
  if (confirm("Logout? Data will remain on this device.")) {
    document.getElementById("main-app").classList.add("hidden");
    document.getElementById("auth-view").style.display = "flex";

    // إعادة تهيئة القيم
    UserData.name = "";
    selected = [];
    document.getElementById("user-name").value = "";
    document.getElementById("mob-count").innerText = "0";
    saveData();
  }
}

init();

const resetBtn = document.querySelector("button[onclick='resetWater()']");
if (resetBtn) {
  resetBtn.addEventListener("touchstart", (e) => {
    e.preventDefault(); 
    resetWater();
  });
}

UserData.medications = UserData.medications || [];

UserData.medications = UserData.medications || [];
let editId = null; 

function addOrUpdateMedication() {
  const name = document.getElementById("med-name").value.trim();
  const dose = document.getElementById("med-dose").value.trim();
  const time = document.getElementById("med-time").value;

  if (!name || !dose || !time) return alert("Please fill all fields");

  if (editId) {
    // تحديث دواء موجود
    const med = UserData.medications.find((m) => m.id === editId);
    med.name = name;
    med.dose = dose;
    med.time = time;
    editId = null;
    document.getElementById("med-save-btn").innerHTML =
      `<i data-lucide="plus" class="w-5 h-5"></i> Add Medication`;
  } else {
    // إضافة دواء جديد
    UserData.medications.push({
      id: Date.now(),
      name,
      dose,
      time,
    });
  }

  saveData();
  updateMedicationUI();
  document.getElementById("med-name").value = "";
  document.getElementById("med-dose").value = "";
  document.getElementById("med-time").value = "";
}

function deleteMedication(id) {
  if (!confirm("Delete this medication?")) return;
  UserData.medications = UserData.medications.filter((m) => m.id !== id);
  saveData();
  updateMedicationUI();
}

function editMedication(id) {
  const med = UserData.medications.find((m) => m.id === id);
  document.getElementById("med-name").value = med.name;
  document.getElementById("med-dose").value = med.dose;
  document.getElementById("med-time").value = med.time;
  editId = id;
  document.getElementById("med-save-btn").innerHTML =
    `<i data-lucide="edit-2" class="w-5 h-5"></i> Update Medication`;
}

function updateMedicationUI() {
  const list = document.getElementById("medication-list");
  const empty = document.getElementById("empty-medication");
  const count = document.getElementById("med-count");

  if (UserData.medications.length === 0) {
    list.innerHTML = "";
    empty.classList.remove("hidden");
  } else {
    empty.classList.add("hidden");
    list.innerHTML = UserData.medications
      .map(
        (m) => `
      <div class="mobile-card p-4 flex justify-between items-center">
        <div>
          <h4 class="font-bold">${m.name}</h4>
          <p class="text-xs text-slate-500">${m.dose} • ${m.time}</p>
        </div>
        <div class="flex gap-2">
          <button onclick="editMedication(${m.id})" class="text-blue-500 hover:text-blue-700">
            <i data-lucide="edit-2"></i>
          </button>
          <button onclick="deleteMedication(${m.id})" class="text-red-400 hover:text-red-600">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </div>
    `,
      )
      .join("");
  }

  count.innerText = UserData.medications.length + " Medications";
  lucide.createIcons();
}

document
  .getElementById("med-save-btn")
  .addEventListener("click", addOrUpdateMedication);

updateMedicationUI();