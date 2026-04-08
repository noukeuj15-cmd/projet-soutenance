function navAuth(targetId) {
            document.querySelectorAll('.auth-view').forEach(v => v.classList.add('hidden'));
            document.getElementById(targetId).classList.remove('hidden');
        }

        // PAGE DE CONNEXION QUI S'AFFICHE A L'ECRAN
       function handleLogin() {
    document.getElementById('auth-container').classList.add('hidden');
    document.getElementById('main-app').classList.remove('hidden');
    renderStudentsList();
    renderSchedule(); // Ligne à ajouter ici !
    
}
function handleLogout() {
    // 1. Afficher le message de remerciement
    alert("Merci de m'avoir utilisé j'attend votre avis !");

    // 2. Cacher l'application principale
    document.getElementById('main-app').classList.add('hidden');

    // 3. Réafficher l'écran de connexion
    document.getElementById('auth-container').classList.remove('hidden');
}

        function logout() { location.reload(); }

        // NAVIGATION DANS L'APPLICATION
        function navTo(viewId) {
            document.querySelectorAll('.app-view').forEach(v => v.classList.add('hidden'));
            document.getElementById(viewId).classList.remove('hidden');
        }

        // DONNÉES & LOGIQUE (je suis considéré comme etant la personne par défaut donc je suis jordan)
        let students = [{ name: "Jordan", grades: { "Maths": 14, "Physique": 15, "Anglais": 12, "SVT": 11, "Chimie": 13 } }];
        let selectedStudentIndex = 0;
        const subjects = ["Maths", "Physique", "Anglais", "SVT", "Informatique", "Chimie"];

        function renderStudentsList() {
            const list = document.getElementById('students-list');
            list.innerHTML = students.map((s, i) => `
                <div class="bg-white p-6 rounded-3xl shadow-md border-l-8 border-[#b06ab3] flex justify-between items-center fade-in">
                    <h3 class="text-xl font-bold text-gray-700">${s.name}</h3>
                    <button onclick="selectStudent(${i})" class="bg-[#f3d7d7] text-[#b06ab3] px-5 py-2 rounded-full font-bold text-xs hover:bg-[#b06ab3] hover:text-white transition">Gérer</button>
                </div>`).join('');
        }

        function addStudent() {
            const input = document.getElementById('new-student-name');
            if (!input.value.trim()) return;
            students.push({ name: input.value, grades: {} });
            input.value = "";
            renderStudentsList();
        }

        function selectStudent(index) {
            selectedStudentIndex = index;
            const student = students[index];
            document.getElementById('current-user-badge').innerText = `ÉLÈVE : ${student.name.toUpperCase()}`;
            document.getElementById('grade-title').innerText = `Notes de ${student.name}`;
            
            const table = document.getElementById('grades-table-body');
            table.innerHTML = subjects.map(sub => `
                <tr class="bg-gray-50/50 hover:bg-white transition rounded-xl">
                    <td class="px-4 py-3 font-bold text-gray-600">${sub}</td>
                    <td class="px-4 py-3 text-center">
                        <input type="number" step="0.5" value="${student.grades[sub] || 0}" class="grade-input" data-subject="${sub}">
                    </td>
                </tr>`).join('');
            navTo('view-grades');
        }

        function saveAndGoToBulletin() {
            const student = students[selectedStudentIndex];
            const inputs = document.querySelectorAll('.grade-input');
            let sum = 0, rows = "";

            inputs.forEach(input => {
                const val = parseFloat(input.value) || 0;
                student.grades[input.dataset.subject] = val;
                sum += val;
                let app = val >= 16 ? "Excellent" : val >= 12 ? "Satisfaisant" : val >= 10 ? "Passable" : "Insuffisant";
                rows += `<tr class="border-b"><td class="py-4 font-bold text-gray-700">${input.dataset.subject}</td><td class="py-4 text-center text-[#ff5e62] font-black text-xl">${val}/20</td><td class="py-4 text-right italic text-gray-400 text-sm">${app}</td></tr>`;
            });

            const avg = (sum / subjects.length).toFixed(2);
            document.getElementById('bulletin-pdf').innerHTML = `
                <div class="flex justify-between border-b-4 border-[#f3d7d7] pb-6 mb-8">
                    <div><h2 class="text-4xl font-black italic text-gray-800">BULLETIN</h2><p class="text-[#b06ab3] font-bold">2025-2026</p></div>
                    <div class="text-right font-bold uppercase"><p>${student.name}</p><p class="text-sm ${avg >= 10 ? 'text-green-500' : 'text-red-500'}">${avg >= 10 ? 'ADMIS' : 'ÉCHOUÉ'}</p></div>
                </div>
                <table class="w-full mb-10">${rows}</table>
                <div class="bg-gray-50 p-8 rounded-3xl flex justify-between items-center">
                    <div><span class="text-gray-400 text-xs font-bold uppercase">Moyenne</span><p class="text-5xl font-black text-[#b06ab3]">${avg.replace('.', ',')}</p></div>
                </div>`;
            navTo('view-bulletin');
        }

        function downloadPDF() {
            const element = document.getElementById('bulletin-pdf');
            html2pdf().from(element).set({ margin: 0.5, filename: 'Bulletin.pdf', html2canvas: { scale: 3 }, jsPDF: { format: 'a4' } }).save();
        }

        // --- ceci est pour gerer effivacement l'emploi de temps---

// 1. Les données de l'emploi du temps
let scheduleData = [
    { time: "08:00", days: ["Maths", "Histoire", "Anglais", "Français", "Sport"] },
    { time: "10:00", days: ["Physique", "Informatique", "Physique", "", "Arts"] },
    { time: "13:00", days: ["", "Français", "Histoire", "SVT", ""] },
    { time: "14:00", days: ["Études", "", "", "Réunion", ""] }
];

let isEditingSchedule = false;

// 2. FAIRE CORRESPONDRE des couleurs automatiquement selon le texte
function getSubjectColor(subject) {
    const lower = subject.toLowerCase().trim();
    if(lower === '') return '';
    if(lower.includes('math')) return 'bg-blue-100 text-blue-700';
    if(lower.includes('physique') || lower.includes('chimie')) return 'bg-yellow-100 text-yellow-700';
    if(lower.includes('info')) return 'bg-indigo-100 text-indigo-700';
    if(lower.includes('anglais') || lower.includes('français') || lower.includes('histoire')) return 'bg-pink-100 text-pink-700';
    if(lower.includes('svt') || lower.includes('sport') || lower.includes('bio')) return 'bg-green-100 text-green-700';
    return 'bg-gray-100 text-gray-700'; // VQLEUR PAR  Par défaut
}

// 3. Afficher le tableau
function renderSchedule() {
    const tbody = document.getElementById('schedule-tbody');
    let html = '';

    scheduleData.forEach((row, rowIndex) => {
        let cellsHtml = '';
        row.days.forEach((subject, colIndex) => {
            if (isEditingSchedule) {
                //  on affiche des inputs
                cellsHtml += `<td class="p-2 border-r border-gray-50"><input type="text" class="w-full text-center p-2 rounded-lg bg-gray-50 border border-gray-200 focus:border-[#ff5e62] outline-none text-xs font-bold transition" value="${subject}" onchange="updateScheduleCell(${rowIndex}, ${colIndex}, this.value)" placeholder="-"></td>`;
            } else {
                //  on affiche les jolies cases
                const colorClass = getSubjectColor(subject);
                cellsHtml += `<td class="p-2 border-r border-gray-50">${subject ? `<div class="sch-item ${colorClass}">${subject}</div>` : ''}</td>`;
            }
        });

        html += `<tr class="border-b border-gray-50"><td class="p-4 font-bold border-r text-gray-800">${row.time}</td>${cellsHtml}</tr>`;
        
        // Ajout visuel de la pause déjeuner après le cours de 10h
        if(row.time === "10:00") {
            html += `<tr class="border-b border-gray-50 text-center font-bold bg-gray-100/50"><td class="p-4 border-r">12:00</td><td colspan="5" class="text-gray-400 text-[10px] tracking-widest uppercase">Pause Déjeuner</td></tr>`;
        }
    });

    tbody.innerHTML = html;
}

// 4. Mettre à jour la base de données quand on tape au clavier
function updateScheduleCell(rowIndex, colIndex, value) {
    scheduleData[rowIndex].days[colIndex] = value;
}

// 5. Basculer entre Lecture et Édition
function toggleEditSchedule() {
    isEditingSchedule = !isEditingSchedule;
    renderSchedule(); // On redessine le tableau
    
    const btn = document.getElementById('btn-edit-schedule');
    if(isEditingSchedule) {
        btn.innerHTML = '💾 Enregistrer';
        btn.classList.replace('bg-gray-800', 'bg-green-500');
    } else {
        btn.innerHTML = '✏️ Modifier';
        btn.classList.replace('bg-green-500', 'bg-gray-800');
    }
}


// Sauvegarder les données dans le navigateur
function saveToLocalStorage() {
    localStorage.setItem('scolarJordan_students', JSON.stringify(students));
    localStorage.setItem('scolarJordan_subjects', JSON.stringify(subjects));
}

// Charger les données au démarrage
function loadFromLocalStorage() {
    const savedStudents = localStorage.getItem('scolarJordan_students');
    const savedSubjects = localStorage.getItem('scolarJordan_subjects');

    if (savedStudents) students = JSON.parse(savedStudents);
    if (savedSubjects) subjects = JSON.parse(savedSubjects);
}

// Appelle le chargement dès que le script est lu
loadFromLocalStorage();

function deleteStudent(index) {
    const studentName = students[index].name;
    
    if (confirm(`Supprimer définitivement l'élève ${studentName} ?`)) {
        // Retire l'élève du tableau
        students.splice(index, 1);
        
        // Redessine la liste des élèves
        renderStudentsList();
        
        // Sauvegarde le changement
        saveToLocalStorage();
        
        // Si on était en train de regarder ses notes, on réinitialise l'affichage
        document.getElementById('current-user-badge').innerText = "SÉLECTIONNER UN ÉLÈVE";
    }
}


function renderSubjectsManager() {
    const list = document.getElementById('subjects-list-admin');
    list.innerHTML = subjects.map((sub, i) => `
        <div class="flex justify-between items-center bg-white p-3 rounded-xl shadow-sm border border-gray-100">
            <span class="font-bold text-gray-700">${sub}</span>
            <button onclick="removeSubject(${i})" class="text-red-500 hover:bg-red-50 font-semibold px-3 py-1 rounded-lg transition">
                Supprimer
            </button>
        </div>
    `).join('');
}

function addSubject() {
    const input = document.getElementById('new-subject-name');
    const sub = input.value.trim();
    
    if (sub && !subjects.includes(sub)) {
        subjects.push(sub);
        input.value = ""; // Vide le champ
        renderSubjectsManager(); // Rafraîchit la liste
        saveToLocalStorage(); // (Si tu as activé le stockage)
    }
}

function removeSubject(index) {
    if (confirm(`Voulez-vous vraiment retirer la matière "${subjects[index]}" ?`)) {
        subjects.splice(index, 1);
        renderSubjectsManager();
        saveToLocalStorage();
    }
}

// AJOUTER UNE MATIÈRE
function addSubject() {
    const input = document.getElementById('new-subject-name');
    const sub = input.value.trim();

    if (sub && !subjects.includes(sub)) {
        // 1. Ajouter au tableau
        subjects.push(sub);
        
        // 2. Vider l'input
        input.value = "";

        // 3. Sauvegarder et rafraîchir la vue des matières
        saveToLocalStorage();
        renderSubjectsManager();
    } else {
        alert("Matière vide ou déjà existante");
    }
}

// SUPPRIMER UNE MATIÈRE
function removeSubject(index) {
    if (confirm(`Retirer la matière ${subjects[index]} ?`)) {
        // 1. Retirer du tableau
        subjects.splice(index, 1);

        // 2. Sauvegarder et rafraîchir
        saveToLocalStorage();
        renderSubjectsManager();
    }
}

// AJOUTER UN ÉLÈVE
function addStudent() {
    const input = document.getElementById('new-student-name');
    const name = input.value.trim();

    if (name === "") {
        alert("Veuillez entrer un nom !");
        return;
    }

    // 1. Ajouter au tableau JavaScript
    students.push({ 
        name: name, 
        grades: {} 
    });

    // 2. Vider le champ de saisie
    input.value = "";

    // 3. SAUVEGARDER ET RAFRAÎCHIR L'ECRAN (Crucial)
    saveToLocalStorage();
    renderStudentsList(); 
}

// SUPPRIMER UN ÉLÈVE
function deleteStudent(index) {
    if (confirm(`Supprimer l'élève ${students[index].name} ?`)) {
        // 1. Retirer du tableau
        students.splice(index, 1);

        // 2. SAUVEGARDER ET RAFRAÎCHIR L'ECRAN
        saveToLocalStorage();
        renderStudentsList();
    }
}

    // AJOUTER UN ÉLÈVE
function addStudent() {
    const input = document.getElementById('new-student-name');
    const name = input.value.trim();

    if (name === "") {
        alert("Veuillez entrer un nom !");
        return;
    }

    // 1. Ajouter au tableau JavaScript
    students.push({ 
        name: name, 
        grades: {} 
    });

    // 2. Vider le champ de saisie
    input.value = "";

    // 3. SAUVEGARDER ET RAFRAÎCHIR L'ECRAN (Crucial)
    saveToLocalStorage();
    renderStudentsList(); 
}

// SUPPRIMER UN ÉLÈVE
function deleteStudent(index) {
    if (confirm(`Supprimer l'élève ${students[index].name} ?`)) {
        saveToLocalStorage();
        renderStudentsList();
    }
}   

// --- GESTION DES MATIÈRES DYNAMIQUE ---

function quickAddSubject() {
    const input = document.getElementById('quick-add-subject');
    const newSub = input.value.trim();
    
    if (newSub && !subjects.includes(newSub)) {
        subjects.push(newSub);
        input.value = "";
        saveToLocalStorage();
        // On rafraîchit l'affichage des notes pour l'élève actuel
        selectStudent(selectedStudentIndex);
    }
}

function removeSubjectDynamically(subName) {
    if (confirm(`Supprimer la matière "${subName}" pour tous les élèves ?`)) {
        const index = subjects.indexOf(subName);
        if (index > -1) {
            subjects.splice(index, 1);
            saveToLocalStorage();
            selectStudent(selectedStudentIndex);
        }
    }
}

// --- ici c'est pour gerer les eleves ---

function renderStudentsList() {
    const list = document.getElementById('students-list');
    list.innerHTML = students.map((s, i) => `
        <div class="bg-white p-6 rounded-3xl shadow-md border-l-8 border-[#b06ab3] flex justify-between items-center fade-in">
            <h3 class="text-xl font-bold text-gray-700">${s.name}</h3>
            <div class="flex gap-2">
                <button onclick="selectStudent(${i})" class="bg-[#f3d7d7] text-[#b06ab3] px-5 py-2 rounded-full font-bold text-xs hover:bg-[#b06ab3] hover:text-white transition">Gérer</button>
                <button onclick="deleteStudent(${i})" class="bg-red-100 text-red-500 px-3 py-2 rounded-full font-bold text-xs hover:bg-red-500 hover:text-white transition">🗑️</button>
            </div>
        </div>`).join('');
}

function deleteStudent(index) {
    if (confirm(`Supprimer définitivement l'élève ${students[index].name} ?`)) {
        students.splice(index, 1);
        saveToLocalStorage();
        renderStudentsList();
        document.getElementById('current-user-badge').innerText = "SÉLECTIONNER UN ÉLÈVE";
    }
}

// ceci c'est pour la mise a jour de la fonction selectstudent j'ai prefere le mettre en bas
function selectStudent(index) {
    selectedStudentIndex = index;
    const student = students[index];
    document.getElementById('current-user-badge').innerText = `ÉLÈVE : ${student.name.toUpperCase()}`;
    document.getElementById('grade-title').innerText = `Notes de ${student.name}`;
    
    const table = document.getElementById('grades-table-body');
    table.innerHTML = subjects.map(sub => `
        <tr class="bg-gray-50/50 hover:bg-white transition rounded-xl">
            <td class="px-4 py-3 font-bold text-gray-600">${sub}</td>
            <td class="px-4 py-3 text-center">
                <input type="number" step="0.5" value="${student.grades[sub] || 0}" class="grade-input" data-subject="${sub}">
            </td>
            <td class="px-4 py-3 text-right">
                <button onclick="removeSubjectDynamically('${sub}')" class="text-red-300 hover:text-red-500 transition">✕</button>
            </td>
        </tr>`).join('');
    navTo('view-grades');
}

