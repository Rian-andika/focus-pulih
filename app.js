const STORAGE_KEY = "focus-pulih-state-v1";

const todayKey = () => new Date().toISOString().slice(0, 10);

const defaultState = {
  selectedMinutes: 15,
  focusSeconds: 0,
  urgesHandled: 0,
  streakDays: 0,
  lastActiveDate: null,
  checks: {},
  logs: [],
  task: ""
};

let state = loadState();
let timer = {
  total: state.selectedMinutes * 60,
  remaining: state.selectedMinutes * 60,
  running: false,
  intervalId: null
};
let pauseTimerId = null;
let selectedTrigger = "";
let currentReadingIndex = 0;
let currentPuzzleIndex = 0;

const replacementMap = {
  Bosan: "Ambil bacaan nyata 3 menit atau pecahkan satu puzzle sebelum membuka aplikasi apa pun.",
  Cemas: "Mulai dari bacaan pendek yang menenangkan, lalu tulis satu tindakan paling kecil.",
  Capek: "Minum air, berdiri 30 detik, lalu pilih puzzle ringan supaya otak aktif tanpa scroll.",
  Autopilot: "Berhenti sebentar. Pilih bacaan atau puzzle agar tangan tidak otomatis mencari feed."
};

const readings = [
  {
    source: "Marcus Aurelius, Meditations, Book II",
    excerpt: "Betimes in the morning say to thyself, This day I shalt have to do with an idle curious man.",
    note: "Kenapa dibaca: ini latihan mengenali gangguan sebelum hari dimulai, mirip vaksin kecil untuk emosi.",
    url: "https://www.gutenberg.org/ebooks/2680"
  },
  {
    source: "Sun Tzu, The Art of War, Chapter III",
    excerpt: "If you know the enemy and know yourself, you need not fear the result of a hundred battles.",
    note: "Kenapa dibaca: cocok untuk memahami musuh kebiasaan, yaitu pemicu, waktu lemah, dan pola autopilot.",
    url: "https://www.gutenberg.org/ebooks/132"
  },
  {
    source: "Henry David Thoreau, Walden, Chapter II",
    excerpt: "I went to the woods because I wished to live deliberately, to front only the essential facts of life.",
    note: "Kenapa dibaca: mengingatkan bahwa fokus bukan sekadar produktif, tapi memilih hidup yang tidak tercecer.",
    url: "https://www.gutenberg.org/ebooks/205"
  },
  {
    source: "Lewis Carroll, Alice's Adventures in Wonderland, Chapter I",
    excerpt: "Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do.",
    note: "Kenapa dibaca: dari rasa bosan bisa muncul rasa ingin tahu, bukan harus langsung kabur ke feed.",
    url: "https://www.gutenberg.org/ebooks/11"
  },
  {
    source: "Arthur Conan Doyle, A Scandal in Bohemia",
    excerpt: "To Sherlock Holmes she is always the woman. I have seldom heard him mention her under any other name.",
    note: "Kenapa dibaca: pembuka yang bagus untuk melatih perhatian pada detail, perspektif, dan inferensi.",
    url: "https://www.gutenberg.org/ebooks/1661"
  }
];

const puzzles = [
  {
    level: "Logika angka",
    question: "Lanjutkan pola: 3, 6, 12, 24, ?",
    choices: ["30", "36", "48", "54"],
    answer: "48",
    explain: "Setiap angka dikali 2."
  },
  {
    level: "Problem solving",
    question: "Kamu punya 2 ember: 3 liter dan 5 liter. Bagaimana mendapat tepat 4 liter?",
    choices: ["Isi 5, tuang ke 3", "Isi 3 dua kali", "Isi 5 lalu buang semua", "Isi 3 lalu tambah 5"],
    answer: "Isi 5, tuang ke 3",
    explain: "Isi ember 5 liter, tuang ke ember 3 liter sampai penuh. Sisa 2 liter. Kosongkan ember 3 liter, tuang 2 liter itu, isi 5 liter lagi, lalu tuang ke ember 3 liter sampai penuh. Sisa 4 liter."
  },
  {
    level: "Deduksi",
    question: "Semua fokus butuh batas. Beberapa batas adalah timer. Kesimpulan yang pasti benar?",
    choices: ["Semua timer adalah fokus", "Beberapa fokus memakai timer", "Tidak ada fokus tanpa timer", "Semua batas sama"],
    answer: "Beberapa fokus memakai timer",
    explain: "Pernyataan yang paling aman adalah sebagian praktik fokus bisa memakai timer."
  },
  {
    level: "Pola huruf",
    question: "Jika A=1, B=2, C=3, berapa nilai FOCUS?",
    choices: ["54", "64", "68", "72"],
    answer: "64",
    explain: "F=6, O=15, C=3, U=21, S=19. Totalnya 64."
  }
];

const els = {
  focusMinutes: document.querySelector("#focusMinutes"),
  urgesHandled: document.querySelector("#urgesHandled"),
  streakDays: document.querySelector("#streakDays"),
  recoveryScore: document.querySelector("#recoveryScore"),
  timerText: document.querySelector("#timerText"),
  timerRing: document.querySelector("#timerRing"),
  presets: [...document.querySelectorAll(".preset")],
  toggleTimer: document.querySelector("#toggleTimer"),
  finishTimer: document.querySelector("#finishTimer"),
  resetTimer: document.querySelector("#resetTimer"),
  startQuickFocus: document.querySelector("#startQuickFocus"),
  openUrge: document.querySelector("#openUrge"),
  focusTask: document.querySelector("#focusTask"),
  triggerGrid: document.querySelector("#triggerGrid"),
  replacementText: document.querySelector("#replacementText"),
  startPause: document.querySelector("#startPause"),
  showReading: document.querySelector("#showReading"),
  showPuzzle: document.querySelector("#showPuzzle"),
  urgeCountdown: document.querySelector("#urgeCountdown"),
  substitutePanel: document.querySelector("#substitutePanel"),
  readingMode: document.querySelector("#readingMode"),
  puzzleMode: document.querySelector("#puzzleMode"),
  readingCard: document.querySelector("#readingCard"),
  puzzleCard: document.querySelector("#puzzleCard"),
  readingSource: document.querySelector("#readingSource"),
  readingExcerpt: document.querySelector("#readingExcerpt"),
  readingNote: document.querySelector("#readingNote"),
  sourceLink: document.querySelector("#sourceLink"),
  markRead: document.querySelector("#markRead"),
  nextReading: document.querySelector("#nextReading"),
  puzzleLevel: document.querySelector("#puzzleLevel"),
  puzzleQuestion: document.querySelector("#puzzleQuestion"),
  puzzleChoices: document.querySelector("#puzzleChoices"),
  puzzleFeedback: document.querySelector("#puzzleFeedback"),
  nextPuzzle: document.querySelector("#nextPuzzle"),
  dailyChecks: document.querySelector("#dailyChecks"),
  checkProgress: document.querySelector("#checkProgress"),
  logList: document.querySelector("#logList"),
  clearLogs: document.querySelector("#clearLogs")
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { ...defaultState, ...saved };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function touchToday() {
  const today = todayKey();
  if (state.lastActiveDate === today) return;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);

  state.streakDays = state.lastActiveDate === yesterdayKey ? state.streakDays + 1 : 1;
  state.lastActiveDate = today;
  state.checks = {};
  saveState();
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const rest = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${rest}`;
}

function setTimerMinutes(minutes) {
  timer.running = false;
  clearInterval(timer.intervalId);
  state.selectedMinutes = minutes;
  timer.total = minutes * 60;
  timer.remaining = timer.total;
  els.toggleTimer.textContent = "Mulai";
  saveState();
  render();
}

function startTimer() {
  touchToday();
  timer.running = true;
  els.toggleTimer.textContent = "Jeda";
  clearInterval(timer.intervalId);
  timer.intervalId = setInterval(() => {
    timer.remaining -= 1;
    if (timer.remaining <= 0) {
      completeFocusSession();
      return;
    }
    renderTimer();
  }, 1000);
}

function pauseTimer() {
  timer.running = false;
  els.toggleTimer.textContent = "Lanjut";
  clearInterval(timer.intervalId);
}

function completeFocusSession() {
  const completedSeconds = timer.total - Math.max(timer.remaining, 0);
  state.focusSeconds += Math.max(completedSeconds, 60);
  state.task = els.focusTask.value.trim();
  state.logs.unshift({
    type: "Fokus",
    note: state.task || `${state.selectedMinutes} menit fokus`,
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
  });
  state.logs = state.logs.slice(0, 14);
  timer.running = false;
  clearInterval(timer.intervalId);
  timer.remaining = timer.total;
  els.toggleTimer.textContent = "Mulai";
  touchToday();
  saveState();
  render();
}

function startPause() {
  touchToday();
  clearInterval(pauseTimerId);
  let remaining = 90;
  els.startPause.disabled = true;
  els.urgeCountdown.textContent = "90";
  pauseTimerId = setInterval(() => {
    remaining -= 1;
    els.urgeCountdown.textContent = remaining.toString();
    if (remaining <= 0) {
      clearInterval(pauseTimerId);
      els.startPause.disabled = false;
      els.urgeCountdown.textContent = "Selesai";
      recordUrge();
    }
  }, 1000);
}

function recordUrge() {
  const trigger = selectedTrigger || "Dorongan";
  state.urgesHandled += 1;
  state.logs.unshift({
    type: trigger,
    note: replacementMap[selectedTrigger] || "Berhasil menunda dorongan membuka sosmed.",
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
  });
  state.logs = state.logs.slice(0, 14);
  saveState();
  render();
}

function showSubstituteMode(mode) {
  const isReading = mode === "reading";
  els.readingMode.classList.toggle("active", isReading);
  els.puzzleMode.classList.toggle("active", !isReading);
  els.readingCard.classList.toggle("hidden", !isReading);
  els.puzzleCard.classList.toggle("hidden", isReading);
  els.substitutePanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderReading() {
  const reading = readings[currentReadingIndex];
  els.readingSource.textContent = reading.source;
  els.readingExcerpt.textContent = reading.excerpt;
  els.readingNote.textContent = reading.note;
  els.sourceLink.href = reading.url;
}

function renderPuzzle() {
  const puzzle = puzzles[currentPuzzleIndex];
  els.puzzleLevel.textContent = puzzle.level;
  els.puzzleQuestion.textContent = puzzle.question;
  els.puzzleFeedback.textContent = "";
  els.puzzleChoices.innerHTML = puzzle.choices
    .map((choice) => `<button type="button" data-choice="${escapeHtml(choice)}">${escapeHtml(choice)}</button>`)
    .join("");
}

function markLearningDone() {
  touchToday();
  state.checks.learn = true;
  saveState();
  renderStats();
  renderChecks();
}

function renderTimer() {
  els.timerText.textContent = formatTime(timer.remaining);
  const done = ((timer.total - timer.remaining) / timer.total) * 100;
  els.timerRing.style.setProperty("--progress", `${Math.max(done, 0)}%`);
}

function renderStats() {
  const focusMinutes = Math.floor(state.focusSeconds / 60);
  const checkedCount = Object.values(state.checks).filter(Boolean).length;
  const score = Math.min(100, focusMinutes * 2 + state.urgesHandled * 8 + checkedCount * 7);

  els.focusMinutes.textContent = focusMinutes.toString();
  els.urgesHandled.textContent = state.urgesHandled.toString();
  els.streakDays.textContent = `${state.streakDays} hari`;
  els.recoveryScore.textContent = score.toString();
  els.checkProgress.textContent = `${checkedCount}/5`;
}

function renderChecks() {
  [...els.dailyChecks.querySelectorAll("input")].forEach((input) => {
    input.checked = Boolean(state.checks[input.dataset.check]);
  });
}

function renderLogs() {
  if (!state.logs.length) {
    els.logList.innerHTML = '<p class="empty-log">Belum ada catatan hari ini.</p>';
    return;
  }

  els.logList.innerHTML = state.logs
    .map((log) => `
      <article class="log-item">
        <strong>${escapeHtml(log.type)} · ${escapeHtml(log.time)}</strong>
        <span>${escapeHtml(log.note)}</span>
      </article>
    `)
    .join("");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function render() {
  els.presets.forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.minutes) === state.selectedMinutes);
  });
  els.focusTask.value = state.task || els.focusTask.value;
  renderTimer();
  renderStats();
  renderChecks();
  renderLogs();
  renderReading();
  renderPuzzle();
}

els.presets.forEach((button) => {
  button.addEventListener("click", () => setTimerMinutes(Number(button.dataset.minutes)));
});

els.toggleTimer.addEventListener("click", () => {
  if (timer.running) pauseTimer();
  else startTimer();
});

els.finishTimer.addEventListener("click", completeFocusSession);
els.resetTimer.addEventListener("click", () => setTimerMinutes(state.selectedMinutes));
els.startQuickFocus.addEventListener("click", () => {
  document.querySelector(".focus-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  if (!timer.running) startTimer();
});

els.openUrge.addEventListener("click", () => {
  document.querySelector(".urge-panel").scrollIntoView({ behavior: "smooth", block: "start" });
});

els.focusTask.addEventListener("input", () => {
  state.task = els.focusTask.value.trim();
  saveState();
});

els.triggerGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-trigger]");
  if (!button) return;
  selectedTrigger = button.dataset.trigger;
  [...els.triggerGrid.querySelectorAll("button")].forEach((item) => {
    item.classList.toggle("active", item === button);
  });
  els.replacementText.textContent = replacementMap[selectedTrigger];
});

els.startPause.addEventListener("click", startPause);
els.showReading.addEventListener("click", () => showSubstituteMode("reading"));
els.showPuzzle.addEventListener("click", () => showSubstituteMode("puzzle"));
els.readingMode.addEventListener("click", () => showSubstituteMode("reading"));
els.puzzleMode.addEventListener("click", () => showSubstituteMode("puzzle"));

els.nextReading.addEventListener("click", () => {
  currentReadingIndex = (currentReadingIndex + 1) % readings.length;
  renderReading();
});

els.markRead.addEventListener("click", markLearningDone);
els.sourceLink.addEventListener("click", markLearningDone);

els.nextPuzzle.addEventListener("click", () => {
  currentPuzzleIndex = (currentPuzzleIndex + 1) % puzzles.length;
  renderPuzzle();
});

els.puzzleChoices.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-choice]");
  if (!button) return;

  const puzzle = puzzles[currentPuzzleIndex];
  const isCorrect = button.dataset.choice === puzzle.answer;
  [...els.puzzleChoices.querySelectorAll("button")].forEach((choiceButton) => {
    choiceButton.disabled = true;
    choiceButton.classList.toggle("correct", choiceButton.dataset.choice === puzzle.answer);
  });
  button.classList.toggle("wrong", !isCorrect);
  els.puzzleFeedback.textContent = isCorrect ? `Benar. ${puzzle.explain}` : `Belum tepat. ${puzzle.explain}`;
  if (isCorrect) markLearningDone();
});

els.dailyChecks.addEventListener("change", (event) => {
  const input = event.target.closest("input[data-check]");
  if (!input) return;
  touchToday();
  state.checks[input.dataset.check] = input.checked;
  saveState();
  render();
});

els.clearLogs.addEventListener("click", () => {
  state.logs = [];
  saveState();
  renderLogs();
});

touchToday();
render();
