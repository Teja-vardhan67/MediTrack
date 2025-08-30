
        // --- State Management ---
        let medications = JSON.parse(localStorage.getItem('medications')) || [];
        let orders = JSON.parse(localStorage.getItem('orders')) || [];
        let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
        let alarmTimeout = null;

        // --- DOM Elements ---
        const alarmSound = document.getElementById('alarmSound');
        const alarmNotification = document.getElementById('alarmNotification');
        const audioPermissionDiv = document.getElementById('audio-permission');

        // --- Audio Permission Handling ---
        let isAudioInitialized = localStorage.getItem('audioInitialized') === 'true';

        // This function is called when the user clicks "Enable Sound"
        function initAudio() {
            // Play and immediately pause the sound to satisfy the browser's interaction requirement
            alarmSound.play().then(() => {
                alarmSound.pause();
                alarmSound.currentTime = 0; // Rewind to the beginning
                isAudioInitialized = true;
                localStorage.setItem('audioInitialized', 'true'); // Save permission state
                audioPermissionDiv.style.display = 'none'; // Hide the permission button
                console.log("Audio permission granted.");
            }).catch(e => {
                console.error("Audio could not be initialized by user click.");
                // Hide the button even if it fails, to not bother the user again.
                audioPermissionDiv.style.display = 'none';
            });
        }

        // --- Core Functions ---
        function playAlarm() {
            alarmNotification.style.display = 'block';
            if (isAudioInitialized) {
                alarmSound.play().catch(e => {
                    console.error("Alarm sound failed to play:", e);
                    alert('⏰ Medicine time!'); // Fallback alert if sound is still blocked
                });
            } else {
                // Fallback for users who don't enable sound
                alert('⏰ Medicine time! (Sound is disabled)');
            }
        }

        function scheduleAlarms() {
            clearTimeout(alarmTimeout);
            const now = new Date();
            let nextAlarmTime = Infinity;

            medications.forEach(med => {
                const [hours, minutes] = med.time.split(':');
                let alarmTime = new Date();
                alarmTime.setHours(hours, minutes, 0, 0);

                if (alarmTime <= now) {
                    alarmTime.setDate(alarmTime.getDate() + 1); // Schedule for tomorrow if time has passed today
                }

                const timeToAlarm = alarmTime - now;
                if (timeToAlarm < nextAlarmTime) {
                    nextAlarmTime = timeToAlarm;
                }
            });

            if (nextAlarmTime !== Infinity) {
                alarmTimeout = setTimeout(() => {
                    playAlarm();
                    scheduleAlarms(); // Reschedule for the next alarm after this one rings
                }, nextAlarmTime);
            }
        }

        function stopAlarm() {
    alarmSound.pause();
    alarmSound.currentTime = 0; // Rewind the sound to the beginning
    alarmNotification.style.display = 'none';
    
    // This line is crucial to ensure the next alarm is scheduled
    scheduleAlarms(); 
}

        // --- Data and UI Update Functions ---
        // (The following functions remain the same as in your original code)
        // saveData, loadData, addMedication, setReminder, updateMedicationList, etc.
        // ... (Your other functions go here) ...
        function saveData() { localStorage.setItem('medications', JSON.stringify(medications)); localStorage.setItem('orders', JSON.stringify(orders)); localStorage.setItem('appointments', JSON.stringify(appointments)); }
        function loadData() { updateMedicationList(); updateOrdersList(); updateAppointmentsList(); scheduleAlarms(); }
        function addMedication() { const container = document.getElementById("medications"); const div = document.createElement("div"); div.className = "medication-entry"; div.innerHTML = `<input type="text" class="medName" placeholder="Medicine Name" required><select class="medType"><option value="Tablet">Tablet</option><option value="Syrup">Syrup</option></select><input type="time" class="medTime" required><button onclick="setReminder(this)">✔️</button><button onclick="removeMedicationDraft(this)">❌</button>`; container.appendChild(div); }
        function setReminder(button) { const parent = button.parentElement; const medName = parent.querySelector('.medName').value; const medType = parent.querySelector('.medType').value; const medTime = parent.querySelector('.medTime').value; if (!medName || !medTime) { alert("Please fill all fields"); return; } medications.push({ name: medName, type: medType, time: medTime }); parent.remove(); saveData(); updateMedicationList(); scheduleAlarms(); }
        function updateMedicationList() { const medList = document.getElementById("medicationList"); medList.innerHTML = medications.map((med, index) => `<div class="medication-entry"><span>✅ ${med.name} (${med.type}) at ${med.time}</span><button onclick="removeMedication(${index})">❌</button></div>`).join(''); }
        function removeMedication(index) { medications.splice(index, 1); saveData(); updateMedicationList(); scheduleAlarms(); }
        function removeMedicationDraft(button) { button.parentElement.remove(); }
        function orderMedicine() { const name = document.getElementById("medicineName").value; const qty = document.getElementById("quantity").value; const pharmacy = document.getElementById("pharmacy").value; if (!name || !qty) { alert("Please enter medicine and quantity"); return; } orders.push({ name, qty, pharmacy }); saveData(); updateOrdersList(); document.getElementById("medicineName").value = ''; document.getElementById("quantity").value = ''; }
        function updateOrdersList() { const orderList = document.getElementById("orderHistory"); orderList.innerHTML = orders.map(order => `<div class="medication-entry"><span>📦 ${order.qty}x ${order.name} from ${order.pharmacy}</span></div>`).join(''); }
        function bookAppointment() { const patient = document.getElementById("patientName").value; const date = document.getElementById("appointmentDate").value; const time = document.getElementById("appointmentTime").value; const doctor = document.getElementById("doctor").value; if (!patient || !date || !time) { alert("Please fill all fields"); return; } appointments.push({ patient, date, time, doctor }); saveData(); updateAppointmentsList(); document.getElementById("patientName").value = ''; }
        function updateAppointmentsList() { const apptList = document.getElementById("appointmentHistory"); apptList.innerHTML = appointments.map(appt => `<div class="medication-entry"><span>📅 ${appt.date} ${appt.time} with ${appt.doctor}</span></div>`).join(''); }
        function showPage(pageId) { document.querySelectorAll('.page').forEach(page => page.classList.remove('active')); document.getElementById(pageId).classList.add('active'); document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active')); document.querySelector(`[onclick="showPage('${pageId}')"]`).classList.add('active'); }

        // --- Initial Load ---
        document.addEventListener('DOMContentLoaded', () => {
            // Show the permission button only if the user hasn't already granted permission
            if (!isAudioInitialized) {
                audioPermissionDiv.style.display = 'block';
            }
            loadData();
        });
    