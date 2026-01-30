// Variables to track timer state
let totalSeconds = 0;
let remainingTime = 0;
let isRunning = false;
let isPaused = false;
let intervalId = null;
let timerStartTimestamp = null;
let pauseStartTimestamp = null;
let totalPausedTime = 0;

function getTodayKey() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Get HTML elements
const hoursInput = document.getElementById('hoursInput');
const minutesInput = document.getElementById('minutesInput');
const secondsInput = document.getElementById('secondsInput');
const timerDisplay = document.getElementById('timerDisplay');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const endBtn = document.getElementById('endBtn');

const reminderSound = new Audio('assets/audio/reminder.mp3');
reminderSound.volume = 0.6;

const timerEndSound = new Audio('assets/audio/timer_end.mp3');
timerEndSound.volume = 0.4;

// Function to format time as HH:MM:SS
function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Function to update the display
function updateDisplay() {
    timerDisplay.textContent = formatTime(remainingTime);
}

// Function to calculate total seconds from inputs
function calculateTotalSeconds() {
    const hours = parseInt(hoursInput.value) || 0;
    const minutes = parseInt(minutesInput.value) || 0;
    const seconds = parseInt(secondsInput.value) || 0;
    return (hours * 3600) + (minutes * 60) + seconds;
}

// Function to start the timer
function startTimer() {
    if (isRunning) return; // Prevent starting if already running
    totalSeconds = calculateTotalSeconds();
    if (totalSeconds <= 0) {
        alert('Please set a valid time greater than 0.');
        return;
    }
    remainingTime = totalSeconds;
    isRunning = true;
    timerStartTimestamp = Date.now();
    totalPausedTime = 0;
    isPaused = false;
    updateDisplay();
    intervalId = setInterval(() => {
        if (remainingTime > 0) {
            remainingTime--;
            updateDisplay();
        } else {
    clearInterval(intervalId);
    isRunning = false;
remainingTime = 0;
updateDisplay();

    // ✅ ADD FOCUS TIMER TIME TO DAILY STATS
    const today = getTodayKey();
    const dailyData = JSON.parse(localStorage.getItem('dailyStats')) || {};

    if (!dailyData[today]) {
        dailyData[today] = { focused: 0, waste: 0 };
    }

    dailyData[today].focused += totalSeconds;
    localStorage.setItem('dailyStats', JSON.stringify(dailyData));

    timerEndSound.currentTime = 0;
timerEndSound.play();
showFriendlyReminder('Time is up. Take a sip 💧');

}

    }, 1000);
}

// Function to pause/resume the timer
function pauseResumeTimer() {
    if (!isRunning) return;

    if (!isPaused) {
        // ⏸ Pause
        isPaused = true;
        pauseStartTimestamp = Date.now();
        clearInterval(intervalId);
    } else {
        // ▶ Resume
        isPaused = false;
        totalPausedTime += Date.now() - pauseStartTimestamp;

        intervalId = setInterval(() => {
            if (remainingTime > 0) {
                remainingTime--;
                updateDisplay();
            } else {
                clearInterval(intervalId);
                isRunning = false;
                handleTimerCompletion();
            }
        }, 1000);
    }
}


// Function to end and reset the timer
function endTimer() {
    if (!isRunning) return;

    clearInterval(intervalId);

    const actualFocusedSeconds = Math.floor(
        (Date.now() - timerStartTimestamp - totalPausedTime) / 1000
    );

    const today = getTodayKey();
    const dailyData = JSON.parse(localStorage.getItem('dailyStats')) || {};

    if (!dailyData[today]) {
        dailyData[today] = { focused: 0, waste: 0 };
    }

    dailyData[today].focused += Math.max(0, actualFocusedSeconds);
    localStorage.setItem('dailyStats', JSON.stringify(dailyData));

    isRunning = false;
    isPaused = false;
    remainingTime = 0;
    updateDisplay();

    timerStartTimestamp = null;
    totalPausedTime = 0;
}



// Initialize display
updateDisplay();

// Event listeners
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseResumeTimer);
endBtn.addEventListener('click', endTimer);

// Get references to elements
const intentOverlay = document.getElementById('intentOverlay');
const youtubeBtn = document.getElementById('youtubeBtn');
const intentLectureBtn = document.getElementById('intentLectureBtn');
const intentWasteBtn = document.getElementById('intentWasteBtn');

// Show overlay
youtubeBtn.addEventListener('click', () => {
    intentOverlay.style.display = 'block';
});


document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        const startTime = localStorage.getItem('youtubeStartTime');
        const intent = localStorage.getItem('youtubeIntent');

        if (!startTime || !intent) return;

        const durationMs = Date.now() - Number(startTime);
        const durationSeconds = Math.floor(durationMs / 1000);

        const today = getTodayKey();
        const dailyData = JSON.parse(localStorage.getItem('dailyStats')) || {};

if (!dailyData[today]) {
    dailyData[today] = { focused: 0, waste: 0 };
}

if (intent === 'focused') {
    dailyData[today].focused += durationSeconds;
} else {
    dailyData[today].waste += durationSeconds;
}

localStorage.setItem('dailyStats', JSON.stringify(dailyData));


        // Clear session
        localStorage.removeItem('youtubeStartTime');
        localStorage.removeItem('youtubeIntent');

        console.log(`Added ${durationSeconds}s to ${intent}`);
    }
});
function formatReviewTime(seconds) {
    if (seconds < 60) {
        return `${seconds}s`;
    }
    return `${Math.floor(seconds / 60)} min`;
}
function updateReview() {
    const today = getTodayKey();
const dailyData = JSON.parse(localStorage.getItem('dailyStats')) || {};
const todayData = dailyData[today] || { focused: 0, waste: 0 };

const focusedSeconds = todayData.focused;
const wasteSeconds = todayData.waste;


    document.getElementById('focusedTimeText').textContent =
    formatReviewTime(focusedSeconds);

    document.getElementById('wasteTimeText').textContent =
    formatReviewTime(wasteSeconds);

    const total = focusedSeconds + wasteSeconds || 1;

    document.getElementById('focusedBar').style.width =
        `${(focusedSeconds / total) * 100}%`;

    document.getElementById('wasteBar').style.width =
        `${(wasteSeconds / total) * 100}%`;

    // WEEKLY INSIGHTS
const week = getWeeklyInsights();

document.getElementById('weekFocusText').textContent =
    formatReviewTime(week.totalFocused);

document.getElementById('weekWasteText').textContent =
    formatReviewTime(week.totalWaste);

document.getElementById('bestDayText').textContent =
    week.bestDay || '—';

document.getElementById('worstDayText').textContent =
    week.worstDay || '—';
    // TREND INSIGHT
document.getElementById('trendText').textContent = getTrendInsight();
    // STREAK
document.getElementById('streakText').textContent = getFocusStreak();


}

document.querySelector('[data-target="review"]').addEventListener('click', updateReview);
function getWeeklyInsights() {
    const dailyData = JSON.parse(localStorage.getItem('dailyStats')) || {};
    const today = new Date();

    let totalFocused = 0;
    let totalWaste = 0;
    let bestDay = null;
    let worstDay = null;
    let bestFocus = -1;
    let worstFocus = Infinity;

    for (let i = 0; i < 7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);

        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

        const dayData = dailyData[key];
        if (!dayData) continue;

        totalFocused += dayData.focused;
        totalWaste += dayData.waste;

        if (dayData.focused > bestFocus) {
            bestFocus = dayData.focused;
            bestDay = key;
        }

        if (dayData.focused < worstFocus) {
            worstFocus = dayData.focused;
            worstDay = key;
        }
    }

    return {
        totalFocused,
        totalWaste,
        bestDay,
        worstDay
    };
}
function getTrendInsight() {
    const dailyData = JSON.parse(localStorage.getItem('dailyStats')) || {};
    const today = new Date();

    let thisWeekFocus = 0;
    let lastWeekFocus = 0;

    for (let i = 0; i < 14; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);

        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const dayData = dailyData[key];
        if (!dayData) continue;

        if (i < 7) {
            thisWeekFocus += dayData.focused;
        } else {
            lastWeekFocus += dayData.focused;
        }
    }

    if (thisWeekFocus > lastWeekFocus) return '↑ Improving';
    if (thisWeekFocus < lastWeekFocus) return '↓ Declining';
    return '→ Stable';
}
function getFocusStreak() {
    const dailyData = JSON.parse(localStorage.getItem('dailyStats')) || {};
    const today = new Date();

    let streak = 0;

    for (let i = 0; ; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);

        const key =
            `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

        const data = dailyData[key];

        if (!data) break;
        if (data.focused > data.waste) {
            streak++;
        } else {
            break;
        }
    }

    return streak;
}

(function checkNewDay() {
    const today = getTodayKey();
    const lastDay = localStorage.getItem('lastActiveDay');
    console.log('Checking day:', lastDay, '→', today);
    if (lastDay !== today) {
        localStorage.setItem('lastActiveDay', today);
    }
})();
let calendarYear = new Date().getFullYear();
let calendarMonth = new Date().getMonth();
function buildCalendar() {
  const grid = document.getElementById('calendarGrid');
  const title = document.getElementById('calendarTitle');
  grid.innerHTML = '';

  const dailyData = JSON.parse(localStorage.getItem('dailyStats')) || {};

  const year = calendarYear;
  const month = calendarMonth;

  const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });
  title.textContent = `${monthName} ${year}`;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay(); // 0 = Sunday

  let currentStreak = 0;
  for (let i = 0; i < firstDay; i++) {
  const emptyCell = document.createElement('div');
  emptyCell.className = 'calendar-day empty';
  grid.appendChild(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey =
      `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    const cell = document.createElement('div');
    cell.className = 'calendar-day';
    cell.textContent = day;
    if (dateKey === selectedDateForReminder) {
        cell.classList.add('selected');
    }
    const data = dailyData[dateKey];

    if (data) {
      if (data.focused > data.waste) {
        cell.classList.add('focused');
        currentStreak++;
      } else {
        cell.classList.add('waste');
        currentStreak = 0;
      }
    } else {
  // no stats, but still a valid date
  currentStreak = 0;
}


    // 🔔 reminder indicator
    const reminders = JSON.parse(localStorage.getItem('reminders')) || {};
    if (reminders[dateKey] && reminders[dateKey].length > 0) {
  cell.classList.add('has-reminder');
}


    // click → open reminders
    cell.onclick = () => {
    if (cell.classList.contains('empty')) return;

    document
      .querySelectorAll('.calendar-day.selected')
      .forEach(d => d.classList.remove('selected'));

    cell.classList.add('selected');

    selectedDateForReminder = dateKey;

    openReminderModal(dateKey);
};



    grid.appendChild(cell);
  }

  document.getElementById('currentStreak').textContent = currentStreak;
}
document.getElementById('prevMonthBtn').onclick = () => {
  calendarMonth--;
  if (calendarMonth < 0) {
    calendarMonth = 11;
    calendarYear--;
  }
  buildCalendar(); // ✅ REQUIRED
};


document.getElementById('nextMonthBtn').onclick = () => {
  calendarMonth++;
  if (calendarMonth > 11) {
    calendarMonth = 0;
    calendarYear++;
  }
  buildCalendar();
};

let selectedDateForReminder = getTodayKey();

function openReminderModal(date) {
    selectedDateForReminder = date;

    const d = new Date(date);
    const readableDate = d.toLocaleDateString(undefined, {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    });

    document.getElementById('reminderDateTitle').textContent =
        `Add Reminder · ${readableDate}`;

    document.getElementById('reminderModal').style.display = 'flex';

    renderRemindersForSelectedDate();
}
function renderRemindersForSelectedDate() {
    let list = document.getElementById('reminderList');

    if (!list) {
        list = document.createElement('div');
        list.id = 'reminderList';
        list.style.marginTop = '12px';
        document.querySelector('#reminderModal .modal-content').appendChild(list);
    }

    // ✅ CRITICAL FIX — clear previous date reminders
    list.innerHTML = '';

    const reminders = JSON.parse(localStorage.getItem('reminders')) || {};
    const dayReminders = reminders[selectedDateForReminder] || [];

    if (dayReminders.length === 0) {
        list.innerHTML = '<p style="opacity:0.6">No reminders for this day</p>';
        return;
    }

    dayReminders.forEach((r, index) => {
        const item = document.createElement('div');
        item.style.display = 'flex';
        item.style.justifyContent = 'space-between';
        item.style.alignItems = 'center';
        item.style.marginBottom = '6px';

        item.innerHTML = `
            <span>${r.time} — ${r.text}</span>
            <button style="font-size:12px">✕</button>
        `;

        item.querySelector('button').onclick = () => {
            dayReminders.splice(index, 1);
            reminders[selectedDateForReminder] = dayReminders;
            localStorage.setItem('reminders', JSON.stringify(reminders));
            renderRemindersForSelectedDate();
            buildCalendar();
        };

        list.appendChild(item);
    });
}



document.getElementById('closeReminderBtn').onclick = () => {
    document.getElementById('reminderModal').style.display = 'none';
};

document.getElementById('saveReminderBtn').onclick = () => {
    const time = document.getElementById('reminderTime').value;
    const text = document.getElementById('reminderText').value.trim();
    if (!time || !text) return alert('Fill all fields');

    const reminders = JSON.parse(localStorage.getItem('reminders')) || {};
    if (!reminders[selectedDateForReminder]) {
        reminders[selectedDateForReminder] = [];
    }

    reminders[selectedDateForReminder].push({ time, text });
    localStorage.setItem('reminders', JSON.stringify(reminders));

    renderRemindersForSelectedDate();
buildCalendar();

};
setInterval(() => {
    const now = new Date();
    const today = getTodayKey();
    const currentTime = now.toTimeString().slice(0,5);

    const reminders = JSON.parse(localStorage.getItem('reminders')) || {};
    const todayReminders = reminders[today] || [];

    todayReminders.forEach((r, index) => {
        if (r.time === currentTime) {
            reminderSound.currentTime = 0;
reminderSound.play();

showFriendlyReminder(r.text);

            todayReminders.splice(index, 1);
reminders[today] = todayReminders;
localStorage.setItem('reminders', JSON.stringify(reminders));
buildCalendar();

        }
    });
}, 60000);
function handleTimerCompletion() {
    const actualFocusedSeconds = Math.floor(
        (Date.now() - timerStartTimestamp - totalPausedTime) / 1000
    );

    const today = getTodayKey();
    const dailyData = JSON.parse(localStorage.getItem('dailyStats')) || {};

    if (!dailyData[today]) {
        dailyData[today] = { focused: 0, waste: 0 };
    }

    dailyData[today].focused += actualFocusedSeconds;
    localStorage.setItem('dailyStats', JSON.stringify(dailyData));

    timerStartTimestamp = null;
    totalPausedTime = 0;
    alert('Time is up!');
}
let audioCtx = null;
let oscillator = null;
let noiseSource = null;
let currentFreqBtn = null;

function stopFrequency() {
    if (oscillator) {
        oscillator.stop();
        oscillator = null;
    }
    if (noiseSource) {
        noiseSource.stop();
        noiseSource = null;
    }
    if (audioCtx) {
        audioCtx.close();
        audioCtx = null;
    }
    if (currentFreqBtn) {
        currentFreqBtn.textContent = 'Play';
        currentFreqBtn = null;
    }
}

document.querySelectorAll('.freqBtn').forEach(btn => {
    btn.addEventListener('click', () => {

        // 🔁 If same button clicked again → STOP
        if (currentFreqBtn === btn) {
            stopFrequency();
            return;
        }

        // 🔁 Stop any previous sound
        stopFrequency();

        const card = btn.closest('.freq-card');
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();

        if (card.dataset.tone) {
            oscillator = audioCtx.createOscillator();
            oscillator.type = 'sine';
            oscillator.frequency.value = Number(card.dataset.tone);
            oscillator.connect(audioCtx.destination);
            oscillator.start();
        }

        if (card.dataset.noise) {
            const bufferSize = audioCtx.sampleRate;
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const data = buffer.getChannelData(0);

            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            noiseSource = audioCtx.createBufferSource();
            noiseSource.buffer = buffer;
            noiseSource.loop = true;
            noiseSource.connect(audioCtx.destination);
            noiseSource.start();
        }

        btn.textContent = 'Stop';
        currentFreqBtn = btn;
    });
});
// Meditation UI logic (Step 1)
let currentMeditationMode = null;
const medCards = document.querySelectorAll('.med-card');
const meditationPlayer = document.getElementById('meditationPlayer');
const meditationTitle = document.getElementById('meditationTitle');
const meditationHint = document.getElementById('meditationHint');
const exitMeditationBtn = document.getElementById('exitMeditationBtn');

medCards.forEach(card => {
    card.addEventListener('click', () => {
        currentMeditationMode = card.dataset.mode; // ✅ SET FIRST
        const candle = document.getElementById('candleWrapper');

        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        meditationPlayer.classList.add('active');

        // 🕯 Candle visibility
        candle.style.display =
            currentMeditationMode === 'trataka' ? 'block' : 'none';

        if (currentMeditationMode === 'om') {
            meditationTitle.textContent = 'OM Meditation';
            meditationHint.textContent = 'Let the sound guide your awareness.';
        }

        if (currentMeditationMode === 'silent') {
            meditationTitle.textContent = 'Silent Meditation';
            meditationHint.textContent = 'Sit still. Observe your breath.';
        }

        if (currentMeditationMode === 'breathing') {
            meditationTitle.textContent = 'Breathing Guide';
            meditationHint.textContent = 'Follow the rhythm calmly.';
        }

        if (currentMeditationMode === 'trataka') {
            meditationTitle.textContent = 'Trataka (Candle Gazing)';
            meditationHint.textContent =
                'Gaze gently at the tip of the flame. Blink naturally. Do not strain.';
        }
    });
});


exitMeditationBtn.addEventListener('click', () => {
    meditationPlayer.classList.remove('active');
    document.getElementById('meditation').classList.add('active');
});
// ===============================
// Meditation Logic (Step 2 + 3)
// ===============================
let meditationTimer = null;
let meditationSeconds = 0;


const startMeditationBtn = document.getElementById('startMeditationBtn');
const stopMeditationBtn = document.getElementById('stopMeditationBtn');
const meditationDuration = document.getElementById('meditationDuration');
const breathingCircle = document.getElementById('breathingCircle');

const omAudio = new Audio('assets/audio/om.mp3');
omAudio.loop = true;
omAudio.volume = 0;
const oceanAudio = new Audio('assets/audio/ocean.mp3');
oceanAudio.loop = true;
oceanAudio.volume = 0;

// Fade helpers
function fadeInAudio(audio) {
    audio.currentTime = 0;
    audio.volume = 0;

    audio.play().then(() => {
        let v = 0;
        const f = setInterval(() => {
            v += 0.05;
            audio.volume = Math.min(v, 1);
            if (v >= 1) clearInterval(f);
        }, 200);
    }).catch(err => {
        console.error('Audio play blocked:', err);
        alert('Tap Start once more to allow sound');
    });
}


function fadeOutAudio(audio) {
    let v = audio.volume;
    const f = setInterval(() => {
        v -= 0.05;
        audio.volume = Math.max(v, 0);
        if (v <= 0) {
            audio.pause();
            clearInterval(f);
        }
    }, 200);
}

// Detect selected meditation mode
medCards.forEach(card => {
    card.addEventListener('click', () => {
        currentMeditationMode = card.dataset.mode;
        meditationPlayer.setAttribute("data-mode", currentMeditationMode);
        breathingCircle.style.display =
            currentMeditationMode === 'breathing' ? 'block' : 'none';
    });
});

startMeditationBtn.addEventListener('click', () => {
    meditationSeconds = Number(meditationDuration.value);

    if (currentMeditationMode === 'om') {
    fadeInAudio(omAudio);
}

if (currentMeditationMode === 'silent') {
    fadeInAudio(oceanAudio);
}

if (currentMeditationMode === 'breathing') {
    fadeInAudio(oceanAudio);
    startBreathingCycle();
}


    meditationTimer = setInterval(() => {
        meditationSeconds--;
        if (meditationSeconds <= 0) stopMeditation();
    }, 1000);
});

stopMeditationBtn.addEventListener('click', stopMeditation);

function stopMeditation() {
    clearInterval(meditationTimer);
    meditationTimer = null;
    
    fadeOutAudio(omAudio);
    fadeOutAudio(oceanAudio);
    breathingCircle.className = '';
}

// Breathing cycle (Focus pattern)
function startBreathingCycle() {
    breathingCircle.className = '';
    function cycle() {
        breathingCircle.className = 'breathe-in';
        setTimeout(() => {
            breathingCircle.className = 'breathe-out';
        }, 4000);
    }
    cycle();
    setInterval(cycle, 10000);
}

// Exit cleanup
exitMeditationBtn.addEventListener('click', () => {
    stopMeditation();
});
intentLectureBtn.addEventListener('click', () => {
    localStorage.setItem('youtubeStartTime', Date.now());
    localStorage.setItem('youtubeIntent', 'focused');

    intentOverlay.style.display = 'none';

    window.open('https://www.youtube.com', '_blank');
});

intentWasteBtn.addEventListener('click', () => {
    localStorage.setItem('youtubeStartTime', Date.now());
    localStorage.setItem('youtubeIntent', 'waste');

    intentOverlay.style.display = 'none';

    window.open('https://www.youtube.com', '_blank');
});
document.body.classList.add('modal-open');
document.body.classList.remove('modal-open');

function showFriendlyReminder(text) {
    const popup = document.createElement('div');
    popup.textContent = '⏰ ' + text;

    popup.style.position = 'fixed';
    popup.style.bottom = '90px';
    popup.style.left = '50%';
    popup.style.transform = 'translateX(-50%)';

    popup.style.background = 'rgba(20,24,33,0.95)';
    popup.style.color = '#e8eaf0';
    popup.style.padding = '12px 18px';
    popup.style.borderRadius = '14px';
    popup.style.boxShadow = '0 12px 30px rgba(0,0,0,0.5)';
    popup.style.zIndex = '10000';
    popup.style.fontSize = '14px';
    popup.style.opacity = '0';
    popup.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    popup.style.transform += ' translateY(10px)';

    document.body.appendChild(popup);

    requestAnimationFrame(() => {
        popup.style.opacity = '1';
        popup.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
        popup.style.opacity = '0';
        popup.style.transform = 'translateX(-50%) translateY(10px)';
        setTimeout(() => popup.remove(), 400);
    }, 5000);
}


/* ======================
   NOTES WITH QUILL.JS
   ====================== */

// ======================
// NOTES (FINAL CLEAN)
// ======================

const notesKey = "trackNotes";
const notesList = document.getElementById("notesList");
const newNoteTitle = document.getElementById("newNoteTitle");
const addNoteBtn = document.getElementById("addNoteBtn");

// Quill init
const quill = new Quill("#newNoteEditor", {
  theme: "snow",
  placeholder: "Write your note…",
  modules: {
    toolbar: [
      ["bold", "italic", "underline"],
      [{ list: "ordered" }, { list: "bullet" }],
      ["clean"]
    ]
  }
});

function loadNotes(filterTitle = "") {
  const notes = JSON.parse(localStorage.getItem(notesKey)) || [];
  notesList.innerHTML = "";

  notes.forEach((note, index) => {
    if (
      filterTitle &&
      !note.title.toLowerCase().includes(filterTitle.toLowerCase())
    ) return;

    const card = document.createElement("div");
    card.className = "note-card";

    const titleEl = document.createElement("div");
    titleEl.textContent = note.title || "Untitled";
    titleEl.style.fontWeight = "600";
    titleEl.style.marginBottom = "6px";
    titleEl.contentEditable = false;

    const contentEl = document.createElement("div");
    contentEl.innerHTML = note.html || "";
    contentEl.contentEditable = false;

    const actions = document.createElement("div");
    actions.style.display = "flex";
    actions.style.gap = "8px";
    actions.style.marginTop = "8px";

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";

    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";

    editBtn.onclick = () => {
  // Load note into editor
  newNoteTitle.value = note.title;
  quill.root.innerHTML = note.html || "";

  // Scroll to editor
  document.getElementById("newNoteEditor")
    .scrollIntoView({ behavior: "smooth", block: "center" });

  // Change Add button behavior temporarily
  addNoteBtn.textContent = "Update";

  addNoteBtn.onclick = () => {
    note.title = newNoteTitle.value.trim();
    note.html = quill.root.innerHTML.trim();

    localStorage.setItem(notesKey, JSON.stringify(notes));

    // Reset editor
    newNoteTitle.value = "";
    quill.setContents([]);
    addNoteBtn.textContent = "Add";
    addNoteBtn.onclick = addNote;

    loadNotes();
  };
};


    delBtn.onclick = () => deleteNote(index);

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    card.appendChild(titleEl);
    card.appendChild(contentEl);
    card.appendChild(actions);

    notesList.appendChild(card);
  });
}


function addNote() {
  const title = newNoteTitle.value.trim();
  const html = quill.root.innerHTML.trim();

  if (!title && html === "<p><br></p>") return;

  const notes = JSON.parse(localStorage.getItem(notesKey)) || [];

  notes.unshift({
    title,
    html,
    time: Date.now()
  });

  localStorage.setItem(notesKey, JSON.stringify(notes));

  newNoteTitle.value = "";
  quill.setContents([]);
  loadNotes();
}

function deleteNote(index) {
  const notes = JSON.parse(localStorage.getItem(notesKey)) || [];
  notes.splice(index, 1);
  localStorage.setItem(notesKey, JSON.stringify(notes));
  loadNotes();
}

addNoteBtn.onclick = addNote;
const noteSearch = document.getElementById("noteSearch");

noteSearch.addEventListener("input", () => {
  loadNotes(noteSearch.value);
});

loadNotes();
