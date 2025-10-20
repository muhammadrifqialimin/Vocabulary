// Data kosakata
let vocabularyData = JSON.parse(localStorage.getItem("vocabularyData")) || [];
let editId = null;
let detailId = null;
let vocabChart = null;

// Inisialisasi aplikasi
document.addEventListener("DOMContentLoaded", function () {
  initApp();
});

function initApp() {
  // Load data
  loadVocabularyData();
  updateStats();
  updateAchievements();
  initChart();

  // Event listeners untuk form
  document
    .getElementById("vocab-form")
    .addEventListener("submit", addVocabulary);
  document.getElementById("edit-form").addEventListener("submit", saveEdit);
  document
    .getElementById("search-word")
    .addEventListener("input", searchVocabulary);

  // Event listener untuk custom part of speech
  document
    .getElementById("part-of-speech")
    .addEventListener("change", function () {
      const customContainer = document.getElementById("custom-pos-container");
      if (this.value === "other") {
        customContainer.style.display = "block";
      } else {
        customContainer.style.display = "none";
        document.getElementById("custom-pos").value = "";
      }
    });

  // Event listener untuk custom part of speech di modal edit
  document
    .getElementById("edit-part-of-speech")
    .addEventListener("change", function () {
      const customContainer = document.getElementById(
        "edit-custom-pos-container"
      );
      if (this.value === "other") {
        customContainer.style.display = "block";
      } else {
        customContainer.style.display = "none";
        document.getElementById("edit-custom-pos").value = "";
      }
    });

  // Modal events
  document.querySelectorAll(".close").forEach((closeBtn) => {
    closeBtn.addEventListener("click", closeAllModals);
  });

  document
    .getElementById("close-detail")
    .addEventListener("click", function () {
      document.getElementById("detail-modal").style.display = "none";
    });

  document.getElementById("cancel-edit").addEventListener("click", function () {
    document.getElementById("edit-modal").style.display = "none";
  });

  // Event listener untuk tombol Edit di modal detail
  document.getElementById("edit-vocab").addEventListener("click", function () {
    openEditFromDetail();
  });

  // Event listener untuk tombol Hapus di modal detail
  document
    .getElementById("delete-vocab")
    .addEventListener("click", function () {
      deleteFromDetail();
    });

  // Navigation
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach((item) => {
    item.addEventListener("click", function () {
      const sectionId = this.getAttribute("data-section");
      switchSection(sectionId);

      // Update active state
      navItems.forEach((nav) => nav.classList.remove("active"));
      this.classList.add("active");

      // Tutup menu mobile setelah memilih
      if (window.innerWidth <= 768) {
        document.querySelector(".nav-menu").classList.remove("active");
      }
    });
  });

  // Mobile menu toggle
  document
    .querySelector(".mobile-menu-toggle")
    .addEventListener("click", function () {
      document.querySelector(".nav-menu").classList.toggle("active");
    });

  // Check streak
  checkStreak();

  // Close modal when clicking outside
  window.addEventListener("click", function (e) {
    const detailModal = document.getElementById("detail-modal");
    const editModal = document.getElementById("edit-modal");

    if (e.target === detailModal) {
      detailModal.style.display = "none";
    }
    if (e.target === editModal) {
      editModal.style.display = "none";
    }

    // Tutup menu mobile jika klik di luar
    if (
      window.innerWidth <= 768 &&
      !e.target.closest(".nav-menu") &&
      !e.target.closest(".mobile-menu-toggle") &&
      document.querySelector(".nav-menu").classList.contains("active")
    ) {
      document.querySelector(".nav-menu").classList.remove("active");
    }
  });
}

// Navigasi antar section
function switchSection(sectionId) {
  // Sembunyikan semua section
  const sections = document.querySelectorAll(".content-section");
  sections.forEach((section) => {
    section.classList.remove("active");
  });

  // Tampilkan section yang dipilih
  document.getElementById(sectionId).classList.add("active");
}

// Tambah kosakata baru
function addVocabulary(e) {
  e.preventDefault();

  const word = document.getElementById("word").value.trim();
  const meaning = document.getElementById("meaning").value.trim();
  let partOfSpeech = document.getElementById("part-of-speech").value;
  const source = document.getElementById("source").value.trim();

  // Handle custom part of speech
  if (partOfSpeech === "other") {
    const customPos = document.getElementById("custom-pos").value.trim();
    if (!customPos) {
      showNotification("Harap isi part of speech custom!", "error");
      return;
    }
    partOfSpeech = customPos;
  }

  if (!word || !meaning) {
    showNotification("Kata dan arti harus diisi!", "error");
    return;
  }

  const newVocab = {
    id: Date.now().toString(),
    word: word,
    meaning: meaning,
    partOfSpeech: partOfSpeech,
    source: source,
    date: new Date().toISOString().split("T")[0],
    timestamp: new Date().toISOString(), // Tambahkan timestamp untuk achievement
  };

  vocabularyData.unshift(newVocab);
  saveToLocalStorage();
  loadVocabularyData();
  updateStats();
  updateAchievements();
  updateChart();

  // Reset form
  document.getElementById("vocab-form").reset();
  document.getElementById("custom-pos-container").style.display = "none";

  // Animasi konfirmasi
  showNotification("Kosakata berhasil ditambahkan!", "success");

  // Pindah ke daftar kosakata
  switchSection("list-section");
  document
    .querySelectorAll(".nav-item")
    .forEach((nav) => nav.classList.remove("active"));
  document
    .querySelector('[data-section="list-section"]')
    .classList.add("active");
}

// Load data kosakata ke UI dengan layout yang rapi
function loadVocabularyData() {
  const vocabList = document.getElementById("vocab-list");
  const searchTerm = document.getElementById("search-word").value.toLowerCase();

  let filteredData = vocabularyData;

  // Filter berdasarkan pencarian
  if (searchTerm) {
    filteredData = filteredData.filter(
      (item) =>
        item.word.toLowerCase().includes(searchTerm) ||
        item.meaning.toLowerCase().includes(searchTerm) ||
        (item.partOfSpeech &&
          getPartOfSpeechLabel(item.partOfSpeech)
            .toLowerCase()
            .includes(searchTerm))
    );
  }

  if (filteredData.length === 0) {
    vocabList.innerHTML =
      '<div class="no-data">Tidak ada kosakata yang ditemukan.</div>';
    return;
  }

  vocabList.innerHTML = filteredData
    .map(
      (item) => `
        <div class="vocab-item" data-id="${item.id}">
            <div class="vocab-row">
                <span class="vocab-label">Kosakata:</span>
                <div class="vocab-content">
                    <div class="vocab-word">${item.word}</div>
                </div>
            </div>
            <div class="vocab-row">
                <span class="vocab-label">Arti:</span>
                <div class="vocab-content">
                    <div class="vocab-meaning">${item.meaning}</div>
                </div>
            </div>
            ${
              item.partOfSpeech
                ? `
            <div class="vocab-row">
                <span class="vocab-label">Part of Speech:</span>
                <div class="vocab-content">
                    <div class="vocab-pos">${getPartOfSpeechLabel(
                      item.partOfSpeech
                    )}</div>
                </div>
            </div>`
                : ""
            }
            ${
              item.source
                ? `
            <div class="vocab-row">
                <span class="vocab-label">Sumber:</span>
                <div class="vocab-content">
                    <div class="vocab-source">${item.source}</div>
                </div>
            </div>`
                : ""
            }
            <div class="vocab-row">
                <span class="vocab-label">Tanggal:</span>
                <div class="vocab-content">
                    <div class="vocab-date">${formatDate(item.date)}</div>
                </div>
            </div>
        </div>
    `
    )
    .join("");

  // Add click event to each vocab item
  document.querySelectorAll(".vocab-item").forEach((item) => {
    item.addEventListener("click", function () {
      const id = this.getAttribute("data-id");
      openDetailModal(id);
    });
  });
}

// Helper function untuk mendapatkan label Part of Speech
function getPartOfSpeechLabel(value) {
  const posLabels = {
    noun: "Noun (Kata Benda)",
    verb: "Verb (Kata Kerja)",
    adjective: "Adjective (Kata Sifat)",
    adverb: "Adverb (Kata Keterangan)",
    pronoun: "Pronoun (Kata Ganti)",
    preposition: "Preposition (Kata Depan)",
    conjunction: "Conjunction (Kata Hubung)",
    interjection: "Interjection (Kata Seru)",
    article: "Article (Kata Sandang)",
    determiner: "Determiner (Penentu)",
    other: "Lainnya (Custom)",
  };
  return posLabels[value] || value;
}

// Buka modal detail
function openDetailModal(id) {
  const vocab = vocabularyData.find((item) => item.id === id);
  if (!vocab) return;

  detailId = id;

  // Isi data ke modal detail
  document.getElementById("detail-word").textContent = vocab.word;
  document.getElementById("detail-meaning").textContent = vocab.meaning;
  document.getElementById("detail-pos").textContent = vocab.partOfSpeech
    ? getPartOfSpeechLabel(vocab.partOfSpeech)
    : "-";
  document.getElementById("detail-source").textContent = vocab.source || "-";
  document.getElementById("detail-date").textContent = formatDate(vocab.date);

  // Tampilkan modal detail
  document.getElementById("detail-modal").style.display = "block";
}

// Buka modal edit dari detail
function openEditFromDetail() {
  if (!detailId) return;

  // Tutup modal detail
  document.getElementById("detail-modal").style.display = "none";

  // Buka modal edit
  openEditModal(detailId);
}

// Hapus dari detail modal
function deleteFromDetail() {
  if (!detailId) return;

  if (confirm("Apakah Anda yakin ingin menghapus kosakata ini?")) {
    vocabularyData = vocabularyData.filter((item) => item.id !== detailId);
    saveToLocalStorage();
    loadVocabularyData();
    updateStats();
    updateAchievements();
    updateChart();
    closeAllModals();
    showNotification("Kosakata berhasil dihapus!", "success");
  }
}

// Cari kosakata
function searchVocabulary() {
  loadVocabularyData();
}

// Buka modal edit
function openEditModal(id) {
  const vocab = vocabularyData.find((item) => item.id === id);
  if (!vocab) return;

  editId = id;

  // Isi form edit dengan data yang ada
  document.getElementById("edit-id").value = vocab.id;
  document.getElementById("edit-word").value = vocab.word;
  document.getElementById("edit-meaning").value = vocab.meaning;

  // Handle part of speech untuk edit
  const isCustomPos = ![
    "noun",
    "verb",
    "adjective",
    "adverb",
    "pronoun",
    "preposition",
    "conjunction",
    "interjection",
    "article",
    "determiner",
  ].includes(vocab.partOfSpeech);

  if (isCustomPos) {
    document.getElementById("edit-part-of-speech").value = "other";
    document.getElementById("edit-custom-pos-container").style.display =
      "block";
    document.getElementById("edit-custom-pos").value = vocab.partOfSpeech;
  } else {
    document.getElementById("edit-part-of-speech").value =
      vocab.partOfSpeech || "";
    document.getElementById("edit-custom-pos-container").style.display = "none";
    document.getElementById("edit-custom-pos").value = "";
  }

  document.getElementById("edit-source").value = vocab.source || "";

  // Tampilkan modal edit
  document.getElementById("edit-modal").style.display = "block";
}

// Tutup semua modal
function closeAllModals() {
  document.getElementById("edit-modal").style.display = "none";
  document.getElementById("detail-modal").style.display = "none";
  editId = null;
  detailId = null;
}

// Simpan perubahan edit
function saveEdit(e) {
  e.preventDefault();

  if (!editId) {
    console.error("Tidak ada ID yang akan diedit");
    return;
  }

  const word = document.getElementById("edit-word").value.trim();
  const meaning = document.getElementById("edit-meaning").value.trim();
  let partOfSpeech = document.getElementById("edit-part-of-speech").value;
  const source = document.getElementById("edit-source").value.trim();

  // Handle custom part of speech
  if (partOfSpeech === "other") {
    const customPos = document.getElementById("edit-custom-pos").value.trim();
    if (!customPos) {
      showNotification("Harap isi part of speech custom!", "error");
      return;
    }
    partOfSpeech = customPos;
  }

  if (!word || !meaning) {
    showNotification("Kata dan arti harus diisi!", "error");
    return;
  }

  const index = vocabularyData.findIndex((item) => item.id === editId);
  if (index !== -1) {
    // Update data
    vocabularyData[index] = {
      ...vocabularyData[index],
      word: word,
      meaning: meaning,
      partOfSpeech: partOfSpeech,
      source: source,
    };

    saveToLocalStorage();
    loadVocabularyData();
    updateStats();
    updateAchievements();
    updateChart();

    // Tutup modal edit
    document.getElementById("edit-modal").style.display = "none";

    showNotification("Perubahan berhasil disimpan!", "success");
  } else {
    showNotification("Gagal menyimpan perubahan!", "error");
  }
}

// Update statistik
function updateStats() {
  const totalWords = vocabularyData.length;
  const today = new Date().toISOString().split("T")[0];
  const todayWords = vocabularyData.filter(
    (item) => item.date === today
  ).length;

  // Hitung kosakata minggu ini
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekWords = vocabularyData.filter((item) => {
    const itemDate = new Date(item.date);
    return itemDate >= weekAgo;
  }).length;

  // Hitung kosakata bulan ini
  const monthAgo = new Date();
  monthAgo.setMonth(monthAgo.getMonth() - 1);
  const monthWords = vocabularyData.filter((item) => {
    const itemDate = new Date(item.date);
    return itemDate >= monthAgo;
  }).length;

  document.getElementById("total-words").textContent = totalWords;
  document.getElementById("today-words").textContent = todayWords;
  document.getElementById("week-words").textContent = weekWords;
  document.getElementById("month-words").textContent = monthWords;

  // Update streak
  checkStreak();
}

// Cek streak harian
function checkStreak() {
  let streak = 0;
  const today = new Date();
  const dates = [...new Set(vocabularyData.map((item) => item.date))]
    .sort()
    .reverse();

  if (dates.length === 0) {
    document.getElementById("streak-days").textContent = "0";
    return;
  }

  // Cek apakah hari ini sudah menambah kata
  const todayStr = today.toISOString().split("T")[0];
  const hasAddedToday = dates.includes(todayStr);

  if (hasAddedToday) {
    streak = 1;
    let checkDate = new Date(today);

    for (let i = 1; i < dates.length; i++) {
      checkDate.setDate(checkDate.getDate() - 1);
      const checkDateStr = checkDate.toISOString().split("T")[0];

      if (dates.includes(checkDateStr)) {
        streak++;
      } else {
        break;
      }
    }
  } else {
    // Jika hari ini belum menambah, streak dihitung sampai kemarin
    let checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - 1);
    const yesterdayStr = checkDate.toISOString().split("T")[0];

    if (dates.includes(yesterdayStr)) {
      streak = 1;
      checkDate.setDate(checkDate.getDate() - 1);

      for (let i = 1; i < dates.length; i++) {
        const checkDateStr = checkDate.toISOString().split("T")[0];

        if (dates.includes(checkDateStr)) {
          streak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }
  }

  document.getElementById("streak-days").textContent = streak;

  // Simpan streak ke localStorage
  localStorage.setItem("vocabularyStreak", streak.toString());
}

// Update pencapaian
function updateAchievements() {
  const totalWords = vocabularyData.length;
  const streak =
    parseInt(document.getElementById("streak-days").textContent) || 0;

  const achievements = [
    {
      id: "first-word",
      name: "Pemula",
      desc: "Tambahkan kata pertama",
      condition: totalWords >= 1,
      icon: "fas fa-seedling",
    },
    {
      id: "five-words",
      name: "Pembelajar",
      desc: "Kumpulkan 5 kata",
      condition: totalWords >= 5,
      icon: "fas fa-leaf",
    },
    {
      id: "ten-words",
      name: "Penjelajah",
      desc: "Kumpulkan 10 kata",
      condition: totalWords >= 10,
      icon: "fas fa-tree",
    },
    {
      id: "twenty-words",
      name: "Pecinta Bahasa",
      desc: "Kumpulkan 20 kata",
      condition: totalWords >= 20,
      icon: "fas fa-heart",
    },
    {
      id: "fifty-words",
      name: "Ahli Bahasa",
      desc: "Kumpulkan 50 kata",
      condition: totalWords >= 50,
      icon: "fas fa-graduation-cap",
    },
    {
      id: "hundred-words",
      name: "Master Kosakata",
      desc: "Kumpulkan 100 kata",
      condition: totalWords >= 100,
      icon: "fas fa-crown",
    },
    {
      id: "two-hundred-words",
      name: "Kamus Berjalan",
      desc: "Kumpulkan 200 kata",
      condition: totalWords >= 200,
      icon: "fas fa-book",
    },
    {
      id: "five-hundred-words",
      name: "Encyclopedia",
      desc: "Kumpulkan 500 kata",
      condition: totalWords >= 500,
      icon: "fas fa-brain",
    },
    {
      id: "thousand-words",
      name: "Legenda Kosakata",
      desc: "Kumpulkan 1000 kata",
      condition: totalWords >= 1000,
      icon: "fas fa-dragon",
    },
    {
      id: "streak-3",
      name: "Konsisten",
      desc: "3 hari berturut-turut",
      condition: streak >= 3,
      icon: "fas fa-fire",
    },
    {
      id: "streak-7",
      name: "Dedikasi",
      desc: "7 hari berturut-turut",
      condition: streak >= 7,
      icon: "fas fa-bolt",
    },
    {
      id: "streak-14",
      name: "Komitmen",
      desc: "2 minggu berturut-turut",
      condition: streak >= 14,
      icon: "fas fa-calendar-week",
    },
    {
      id: "streak-21",
      name: "Disiplin",
      desc: "3 minggu berturut-turut",
      condition: streak >= 21,
      icon: "fas fa-tasks",
    },
    {
      id: "streak-30",
      name: "Legenda Bulanan",
      desc: "30 hari berturut-turut",
      condition: streak >= 30,
      icon: "fas fa-trophy",
    },
    {
      id: "streak-60",
      name: "Pejuang Bahasa",
      desc: "2 bulan berturut-turut",
      condition: streak >= 60,
      icon: "fas fa-shield-alt",
    },
    {
      id: "streak-90",
      name: "Ahli Konsistensi",
      desc: "3 bulan berturut-turut",
      condition: streak >= 90,
      icon: "fas fa-medal",
    },
    {
      id: "streak-100",
      name: "Century Master",
      desc: "100 hari berturut-turut",
      condition: streak >= 100,
      icon: "fas fa-star",
    },
    {
      id: "streak-180",
      name: "Semester Champion",
      desc: "6 bulan berturut-turut",
      condition: streak >= 180,
      icon: "fas fa-award",
    },
    {
      id: "streak-200",
      name: "Double Century",
      desc: "200 hari berturut-turut",
      condition: streak >= 200,
      icon: "fas fa-stars",
    },
    {
      id: "streak-250",
      name: "Titan Kosakata",
      desc: "250 hari berturut-turut",
      condition: streak >= 250,
      icon: "fas fa-gem",
    },
    {
      id: "streak-300",
      name: "Immortal Learner",
      desc: "300 hari berturut-turut",
      condition: streak >= 300,
      icon: "fas fa-infinity",
    },
    {
      id: "streak-365",
      name: "Tahun Penuh Dedikasi",
      desc: "1 tahun penuh berturut-turut",
      condition: streak >= 365,
      icon: "fas fa-globe",
    },
    {
      id: "daily-five",
      name: "Produktif Harian",
      desc: "Tambah 5 kata dalam 1 hari",
      condition: hasAddedFiveWordsInOneDay(),
      icon: "fas fa-rocket",
    },
    {
      id: "weekly-twenty",
      name: "Pembelajar Aktif",
      desc: "Tambah 20 kata dalam 1 minggu",
      condition: hasAddedTwentyWordsInOneWeek(),
      icon: "fas fa-chart-line",
    },
    {
      id: "monthly-fifty",
      name: "Kolektor Kosakata",
      desc: "Tambah 50 kata dalam 1 bulan",
      condition: hasAddedFiftyWordsInOneMonth(),
      icon: "fas fa-trophy",
    },
    {
      id: "all-parts",
      name: "Grammar Master",
      desc: "Gunakan semua part of speech",
      condition: hasUsedAllPartsOfSpeech(),
      icon: "fas fa-language",
    },
    {
      id: "varied-sources",
      name: "Pembelajar Beragam",
      desc: "Gunakan 5 sumber berbeda",
      condition: hasUsedFiveDifferentSources(),
      icon: "fas fa-book-open",
    },
    {
      id: "weekend-warrior",
      name: "Pejuang Akhir Pekan",
      desc: "Tambah kata di akhir pekan",
      condition: hasAddedWordsOnWeekend(),
      icon: "fas fa-coffee",
    },
    {
      id: "early-bird",
      name: "Early Bird",
      desc: "Tambah kata sebelum jam 8 pagi",
      condition: hasAddedWordsEarlyMorning(),
      icon: "fas fa-sun",
    },
    {
      id: "night-owl",
      name: "Night Owl",
      desc: "Tambah kata setelah jam 10 malam",
      condition: hasAddedWordsLateNight(),
      icon: "fas fa-moon",
    },
  ];

  const achievementsContainer = document.getElementById("achievements");
  achievementsContainer.innerHTML = achievements
    .map(
      (achievement) => `
        <div class="achievement-item ${
          achievement.condition ? "unlocked" : "locked"
        }">
            <div class="achievement-icon">
                <i class="${achievement.icon}"></i>
            </div>
            <div class="achievement-name">${achievement.name}</div>
            <div class="achievement-desc">${achievement.desc}</div>
        </div>
    `
    )
    .join("");
}

// Helper functions untuk achievement baru
function hasAddedFiveWordsInOneDay() {
  const wordCountByDate = {};
  vocabularyData.forEach((item) => {
    wordCountByDate[item.date] = (wordCountByDate[item.date] || 0) + 1;
  });
  return Object.values(wordCountByDate).some((count) => count >= 5);
}

function hasAddedTwentyWordsInOneWeek() {
  // Group by week and check if any week has 20+ words
  const wordsByWeek = {};
  vocabularyData.forEach((item) => {
    const date = new Date(item.date);
    const week = getWeekNumber(date);
    const year = date.getFullYear();
    const weekKey = `${year}-${week}`;
    wordsByWeek[weekKey] = (wordsByWeek[weekKey] || 0) + 1;
  });
  return Object.values(wordsByWeek).some((count) => count >= 20);
}

function hasAddedFiftyWordsInOneMonth() {
  const wordsByMonth = {};
  vocabularyData.forEach((item) => {
    const date = new Date(item.date);
    const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
    wordsByMonth[monthKey] = (wordsByMonth[monthKey] || 0) + 1;
  });
  return Object.values(wordsByMonth).some((count) => count >= 50);
}

function hasUsedAllPartsOfSpeech() {
  const usedParts = new Set();
  vocabularyData.forEach((item) => {
    if (item.partOfSpeech) {
      usedParts.add(item.partOfSpeech);
    }
  });
  const allParts = [
    "noun",
    "verb",
    "adjective",
    "adverb",
    "pronoun",
    "preposition",
    "conjunction",
    "interjection",
    "article",
    "determiner",
  ];
  return allParts.every((part) => usedParts.has(part));
}

function hasUsedFiveDifferentSources() {
  const sources = new Set();
  vocabularyData.forEach((item) => {
    if (item.source && item.source.trim() !== "") {
      sources.add(item.source.trim());
    }
  });
  return sources.size >= 5;
}

function hasAddedWordsOnWeekend() {
  return vocabularyData.some((item) => {
    const date = new Date(item.date);
    const day = date.getDay();
    return day === 0 || day === 6; // 0 = Sunday, 6 = Saturday
  });
}

function hasAddedWordsEarlyMorning() {
  // Check if any word was added before 8 AM (using timestamp)
  return vocabularyData.some((item) => {
    if (item.timestamp) {
      const date = new Date(item.timestamp);
      const hours = date.getHours();
      return hours < 8;
    }
    return false;
  });
}

function hasAddedWordsLateNight() {
  // Check if any word was added after 10 PM (using timestamp)
  return vocabularyData.some((item) => {
    if (item.timestamp) {
      const date = new Date(item.timestamp);
      const hours = date.getHours();
      return hours >= 22;
    }
    return false;
  });
}

// Helper function untuk mendapatkan nomor minggu
function getWeekNumber(date) {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}

// Inisialisasi chart yang lebih ringkas
function initChart() {
  const ctx = document.getElementById("progress-chart").getContext("2d");

  // Data untuk 7 hari terakhir
  const last7Days = getLast7Days();
  const wordCounts = last7Days.map(
    (day) => vocabularyData.filter((item) => item.date === day).length
  );

  vocabChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: last7Days.map((day) => formatChartDate(day)),
      datasets: [
        {
          label: "Kosakata per Hari",
          data: wordCounts,
          backgroundColor: "rgba(108, 99, 255, 0.7)",
          borderColor: "rgba(108, 99, 255, 1)",
          borderWidth: 1,
          borderRadius: 5,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            color: "#a0a0a0",
          },
          grid: {
            color: "rgba(255, 255, 255, 0.1)",
          },
        },
        x: {
          ticks: {
            color: "#a0a0a0",
          },
          grid: {
            color: "rgba(255, 255, 255, 0.1)",
          },
        },
      },
      plugins: {
        legend: {
          display: false,
        },
      },
    },
  });
}

// Update chart
function updateChart() {
  if (!vocabChart) return;

  const last7Days = getLast7Days();
  const wordCounts = last7Days.map(
    (day) => vocabularyData.filter((item) => item.date === day).length
  );

  vocabChart.data.labels = last7Days.map((day) => formatChartDate(day));
  vocabChart.data.datasets[0].data = wordCounts;
  vocabChart.update();
}

// Helper functions
function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push(date.toISOString().split("T")[0]);
  }
  return days;
}

function formatChartDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function saveToLocalStorage() {
  localStorage.setItem("vocabularyData", JSON.stringify(vocabularyData));
}

function showNotification(message, type) {
  // Buat elemen notifikasi
  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${
              type === "success" ? "check-circle" : "exclamation-circle"
            }"></i>
            <span>${message}</span>
        </div>
    `;

  // Tambahkan styling untuk notifikasi
  notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: ${type === "success" ? "#4ade80" : "#f87171"};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 1001;
        animation: slideInRight 0.3s, fadeOut 0.3s 2.7s;
        max-width: 300px;
        font-size: 1rem;
    `;

  document.body.appendChild(notification);

  // Hapus notifikasi setelah 3 detik
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 3000);
}

// Tambahkan CSS untuk animasi notifikasi
const style = document.createElement("style");
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
`;
document.head.appendChild(style);
