// Data kosakata dan kalimat
let vocabularyData = JSON.parse(localStorage.getItem("vocabularyData")) || [];
let sentenceData = JSON.parse(localStorage.getItem("sentenceData")) || [];
let editVocabId = null;
let editSentenceId = null;
let detailVocabId = null;
let detailSentenceId = null;
let vocabChart = null;
let sentenceChart = null;

// Inisialisasi aplikasi
document.addEventListener("DOMContentLoaded", function () {
  initApp();
});

function initApp() {
  // Load data
  loadVocabularyData();
  loadSentenceData();
  updateStats();
  updateAchievements();
  initCharts();

  // Event listeners untuk form
  document
    .getElementById("vocab-form")
    .addEventListener("submit", addVocabulary);
  document
    .getElementById("sentence-form")
    .addEventListener("submit", addSentence);
  document
    .getElementById("edit-vocab-form")
    .addEventListener("submit", saveVocabEdit);
  document
    .getElementById("edit-sentence-form")
    .addEventListener("submit", saveSentenceEdit);
  document
    .getElementById("search-word")
    .addEventListener("input", searchVocabulary);
  document
    .getElementById("search-sentence")
    .addEventListener("input", searchSentence);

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
    .getElementById("close-vocab-detail")
    .addEventListener("click", function () {
      document.getElementById("vocab-detail-modal").style.display = "none";
    });

  document
    .getElementById("close-sentence-detail")
    .addEventListener("click", function () {
      document.getElementById("sentence-detail-modal").style.display = "none";
    });

  document
    .getElementById("cancel-vocab-edit")
    .addEventListener("click", function () {
      document.getElementById("edit-vocab-modal").style.display = "none";
    });

  document
    .getElementById("cancel-sentence-edit")
    .addEventListener("click", function () {
      document.getElementById("edit-sentence-modal").style.display = "none";
    });

  // Event listener untuk tombol Edit di modal detail
  document.getElementById("edit-vocab").addEventListener("click", function () {
    openVocabEditFromDetail();
  });

  document
    .getElementById("edit-sentence")
    .addEventListener("click", function () {
      openSentenceEditFromDetail();
    });

  // Event listener untuk tombol Hapus di modal detail
  document
    .getElementById("delete-vocab")
    .addEventListener("click", function () {
      deleteVocabFromDetail();
    });

  document
    .getElementById("delete-sentence")
    .addEventListener("click", function () {
      deleteSentenceFromDetail();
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
    const vocabDetailModal = document.getElementById("vocab-detail-modal");
    const sentenceDetailModal = document.getElementById(
      "sentence-detail-modal"
    );
    const editVocabModal = document.getElementById("edit-vocab-modal");
    const editSentenceModal = document.getElementById("edit-sentence-modal");

    if (e.target === vocabDetailModal) {
      vocabDetailModal.style.display = "none";
    }
    if (e.target === sentenceDetailModal) {
      sentenceDetailModal.style.display = "none";
    }
    if (e.target === editVocabModal) {
      editVocabModal.style.display = "none";
    }
    if (e.target === editSentenceModal) {
      editSentenceModal.style.display = "none";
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

// ========== FUNGSI KOSAKATA ==========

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
    timestamp: new Date().toISOString(),
  };

  vocabularyData.unshift(newVocab);
  saveToLocalStorage();
  loadVocabularyData();
  updateStats();
  updateAchievements();
  updateCharts();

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

// Load data kosakata ke UI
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
      openVocabDetailModal(id);
    });
  });
}

// Buka modal detail kosakata
function openVocabDetailModal(id) {
  const vocab = vocabularyData.find((item) => item.id === id);
  if (!vocab) return;

  detailVocabId = id;

  // Isi data ke modal detail
  document.getElementById("detail-word").textContent = vocab.word;
  document.getElementById("detail-meaning").textContent = vocab.meaning;
  document.getElementById("detail-pos").textContent = vocab.partOfSpeech
    ? getPartOfSpeechLabel(vocab.partOfSpeech)
    : "-";
  document.getElementById("detail-source").textContent = vocab.source || "-";
  document.getElementById("detail-date").textContent = formatDate(vocab.date);

  // Tampilkan modal detail
  document.getElementById("vocab-detail-modal").style.display = "block";
}

// Buka modal edit dari detail kosakata
function openVocabEditFromDetail() {
  if (!detailVocabId) return;

  // Tutup modal detail
  document.getElementById("vocab-detail-modal").style.display = "none";

  // Buka modal edit
  openVocabEditModal(detailVocabId);
}

// Hapus dari detail modal kosakata
function deleteVocabFromDetail() {
  if (!detailVocabId) return;

  if (confirm("Apakah Anda yakin ingin menghapus kosakata ini?")) {
    vocabularyData = vocabularyData.filter((item) => item.id !== detailVocabId);
    saveToLocalStorage();
    loadVocabularyData();
    updateStats();
    updateAchievements();
    updateCharts();
    closeAllModals();
    showNotification("Kosakata berhasil dihapus!", "success");
  }
}

// Buka modal edit kosakata
function openVocabEditModal(id) {
  const vocab = vocabularyData.find((item) => item.id === id);
  if (!vocab) return;

  editVocabId = id;

  // Isi form edit dengan data yang ada
  document.getElementById("edit-vocab-id").value = vocab.id;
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
  document.getElementById("edit-vocab-modal").style.display = "block";
}

// Simpan perubahan edit kosakata
function saveVocabEdit(e) {
  e.preventDefault();

  if (!editVocabId) {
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

  const index = vocabularyData.findIndex((item) => item.id === editVocabId);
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
    updateCharts();

    // Tutup modal edit
    document.getElementById("edit-vocab-modal").style.display = "none";

    showNotification("Perubahan berhasil disimpan!", "success");
  } else {
    showNotification("Gagal menyimpan perubahan!", "error");
  }
}

// ========== FUNGSI KALIMAT ==========

// Tambah kalimat baru
function addSentence(e) {
  e.preventDefault();

  const sentenceEnglish = document
    .getElementById("sentence-english")
    .value.trim();
  const sentenceMeaning = document
    .getElementById("sentence-meaning")
    .value.trim();
  const source = document.getElementById("sentence-source").value.trim();
  const category = document.getElementById("sentence-category").value;

  if (!sentenceEnglish || !sentenceMeaning) {
    showNotification("Kalimat dan arti harus diisi!", "error");
    return;
  }

  const newSentence = {
    id: Date.now().toString(),
    sentence: sentenceEnglish,
    meaning: sentenceMeaning,
    source: source,
    category: category,
    date: new Date().toISOString().split("T")[0],
    timestamp: new Date().toISOString(),
  };

  sentenceData.unshift(newSentence);
  saveToLocalStorage();
  loadSentenceData();
  updateStats();
  updateAchievements();
  updateCharts();

  // Reset form
  document.getElementById("sentence-form").reset();

  // Animasi konfirmasi
  showNotification("Kalimat berhasil ditambahkan!", "success");

  // Pindah ke daftar kalimat
  switchSection("sentence-list-section");
  document
    .querySelectorAll(".nav-item")
    .forEach((nav) => nav.classList.remove("active"));
  document
    .querySelector('[data-section="sentence-list-section"]')
    .classList.add("active");
}

// Load data kalimat ke UI
function loadSentenceData() {
  const sentenceList = document.getElementById("sentence-list");
  const searchTerm = document
    .getElementById("search-sentence")
    .value.toLowerCase();

  let filteredData = sentenceData;

  // Filter berdasarkan pencarian
  if (searchTerm) {
    filteredData = filteredData.filter(
      (item) =>
        item.sentence.toLowerCase().includes(searchTerm) ||
        item.meaning.toLowerCase().includes(searchTerm)
    );
  }

  if (filteredData.length === 0) {
    sentenceList.innerHTML =
      '<div class="no-data">Tidak ada kalimat yang ditemukan.</div>';
    return;
  }

  sentenceList.innerHTML = filteredData
    .map(
      (item) => `
        <div class="sentence-item" data-id="${item.id}">
            <div class="sentence-row">
                <span class="sentence-label">Kalimat:</span>
                <div class="sentence-content">
                    <div class="sentence-english">"${item.sentence}"</div>
                </div>
            </div>
            <div class="sentence-row">
                <span class="sentence-label">Arti:</span>
                <div class="sentence-content">
                    <div class="sentence-meaning">${item.meaning}</div>
                </div>
            </div>
            <div class="sentence-row">
                <span class="sentence-label">Kategori:</span>
                <div class="sentence-content">
                    <div class="sentence-category">${getCategoryLabel(
                      item.category
                    )}</div>
                </div>
            </div>
            ${
              item.source
                ? `
            <div class="sentence-row">
                <span class="sentence-label">Sumber:</span>
                <div class="sentence-content">
                    <div class="sentence-source">${item.source}</div>
                </div>
            </div>`
                : ""
            }
            <div class="sentence-row">
                <span class="sentence-label">Tanggal:</span>
                <div class="sentence-content">
                    <div class="sentence-date">${formatDate(item.date)}</div>
                </div>
            </div>
        </div>
    `
    )
    .join("");

  // Add click event to each sentence item
  document.querySelectorAll(".sentence-item").forEach((item) => {
    item.addEventListener("click", function () {
      const id = this.getAttribute("data-id");
      openSentenceDetailModal(id);
    });
  });
}

// Buka modal detail kalimat
function openSentenceDetailModal(id) {
  const sentence = sentenceData.find((item) => item.id === id);
  if (!sentence) return;

  detailSentenceId = id;

  // Isi data ke modal detail
  document.getElementById("detail-sentence").textContent = sentence.sentence;
  document.getElementById("detail-sentence-meaning").textContent =
    sentence.meaning;
  document.getElementById("detail-category").textContent = getCategoryLabel(
    sentence.category
  );
  document.getElementById("detail-sentence-source").textContent =
    sentence.source || "-";
  document.getElementById("detail-sentence-date").textContent = formatDate(
    sentence.date
  );

  // Tampilkan modal detail
  document.getElementById("sentence-detail-modal").style.display = "block";
}

// Buka modal edit dari detail kalimat
function openSentenceEditFromDetail() {
  if (!detailSentenceId) return;

  // Tutup modal detail
  document.getElementById("sentence-detail-modal").style.display = "none";

  // Buka modal edit
  openSentenceEditModal(detailSentenceId);
}

// Hapus dari detail modal kalimat
function deleteSentenceFromDetail() {
  if (!detailSentenceId) return;

  if (confirm("Apakah Anda yakin ingin menghapus kalimat ini?")) {
    sentenceData = sentenceData.filter((item) => item.id !== detailSentenceId);
    saveToLocalStorage();
    loadSentenceData();
    updateStats();
    updateAchievements();
    updateCharts();
    closeAllModals();
    showNotification("Kalimat berhasil dihapus!", "success");
  }
}

// Buka modal edit kalimat
function openSentenceEditModal(id) {
  const sentence = sentenceData.find((item) => item.id === id);
  if (!sentence) return;

  editSentenceId = id;

  // Isi form edit dengan data yang ada
  document.getElementById("edit-sentence-id").value = sentence.id;
  document.getElementById("edit-sentence-english").value = sentence.sentence;
  document.getElementById("edit-sentence-meaning").value = sentence.meaning;
  document.getElementById("edit-sentence-source").value = sentence.source || "";
  document.getElementById("edit-sentence-category").value = sentence.category;

  // Tampilkan modal edit
  document.getElementById("edit-sentence-modal").style.display = "block";
}

// Simpan perubahan edit kalimat
function saveSentenceEdit(e) {
  e.preventDefault();

  if (!editSentenceId) {
    console.error("Tidak ada ID yang akan diedit");
    return;
  }

  const sentenceEnglish = document
    .getElementById("edit-sentence-english")
    .value.trim();
  const sentenceMeaning = document
    .getElementById("edit-sentence-meaning")
    .value.trim();
  const source = document.getElementById("edit-sentence-source").value.trim();
  const category = document.getElementById("edit-sentence-category").value;

  if (!sentenceEnglish || !sentenceMeaning) {
    showNotification("Kalimat dan arti harus diisi!", "error");
    return;
  }

  const index = sentenceData.findIndex((item) => item.id === editSentenceId);
  if (index !== -1) {
    // Update data
    sentenceData[index] = {
      ...sentenceData[index],
      sentence: sentenceEnglish,
      meaning: sentenceMeaning,
      source: source,
      category: category,
    };

    saveToLocalStorage();
    loadSentenceData();
    updateStats();
    updateAchievements();
    updateCharts();

    // Tutup modal edit
    document.getElementById("edit-sentence-modal").style.display = "none";

    showNotification("Perubahan berhasil disimpan!", "success");
  } else {
    showNotification("Gagal menyimpan perubahan!", "error");
  }
}

// ========== FUNGSI UMUM ==========

// Cari kosakata
function searchVocabulary() {
  loadVocabularyData();
}

// Cari kalimat
function searchSentence() {
  loadSentenceData();
}

// Tutup semua modal
function closeAllModals() {
  document.getElementById("edit-vocab-modal").style.display = "none";
  document.getElementById("edit-sentence-modal").style.display = "none";
  document.getElementById("vocab-detail-modal").style.display = "none";
  document.getElementById("sentence-detail-modal").style.display = "none";
  editVocabId = null;
  editSentenceId = null;
  detailVocabId = null;
  detailSentenceId = null;
}

// Update statistik
function updateStats() {
  const totalWords = vocabularyData.length;
  const totalSentences = sentenceData.length;
  const today = new Date().toISOString().split("T")[0];

  const todayWords = vocabularyData.filter(
    (item) => item.date === today
  ).length;

  const todaySentences = sentenceData.filter(
    (item) => item.date === today
  ).length;

  document.getElementById("total-words").textContent = totalWords;
  document.getElementById("total-sentences").textContent = totalSentences;
  document.getElementById("today-words").textContent = todayWords;
  document.getElementById("today-sentences").textContent = todaySentences;
  document.getElementById("total-words-stats").textContent = totalWords;
  document.getElementById("total-sentences-stats").textContent = totalSentences;

  // Update streak
  checkStreak();
}

// Cek streak harian
function checkStreak() {
  let streak = 0;
  const today = new Date();

  // Gabungkan semua tanggal dari kosakata dan kalimat
  const allDates = [
    ...new Set([
      ...vocabularyData.map((item) => item.date),
      ...sentenceData.map((item) => item.date),
    ]),
  ]
    .sort()
    .reverse();

  if (allDates.length === 0) {
    document.getElementById("streak-days").textContent = "0";
    return;
  }

  // Cek apakah hari ini sudah menambah kata/kalimat
  const todayStr = today.toISOString().split("T")[0];
  const hasAddedToday = allDates.includes(todayStr);

  if (hasAddedToday) {
    streak = 1;
    let checkDate = new Date(today);

    for (let i = 1; i < allDates.length; i++) {
      checkDate.setDate(checkDate.getDate() - 1);
      const checkDateStr = checkDate.toISOString().split("T")[0];

      if (allDates.includes(checkDateStr)) {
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

    if (allDates.includes(yesterdayStr)) {
      streak = 1;
      checkDate.setDate(checkDate.getDate() - 1);

      for (let i = 1; i < allDates.length; i++) {
        const checkDateStr = checkDate.toISOString().split("T")[0];

        if (allDates.includes(checkDateStr)) {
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
  const totalSentences = sentenceData.length;
  const streak =
    parseInt(document.getElementById("streak-days").textContent) || 0;

  const achievements = [
    // Achievement untuk kosakata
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

    // Achievement untuk kalimat
    {
      id: "first-sentence",
      name: "Pembicara Baru",
      desc: "Tambahkan kalimat pertama",
      condition: totalSentences >= 1,
      icon: "fas fa-comment",
    },
    {
      id: "five-sentences",
      name: "Pembicara Aktif",
      desc: "Kumpulkan 5 kalimat",
      condition: totalSentences >= 5,
      icon: "fas fa-comments",
    },
    {
      id: "ten-sentences",
      name: "Storyteller",
      desc: "Kumpulkan 10 kalimat",
      condition: totalSentences >= 10,
      icon: "fas fa-book-open",
    },
    {
      id: "twenty-sentences",
      name: "Pencerita Handal",
      desc: "Kumpulkan 20 kalimat",
      condition: totalSentences >= 20,
      icon: "fas fa-microphone",
    },
    {
      id: "fifty-sentences",
      name: "Ahli Percakapan",
      desc: "Kumpulkan 50 kalimat",
      condition: totalSentences >= 50,
      icon: "fas fa-language",
    },

    // Achievement untuk streak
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
      id: "streak-30",
      name: "Legenda Bulanan",
      desc: "30 hari berturut-turut",
      condition: streak >= 30,
      icon: "fas fa-trophy",
    },

    // Achievement kombinasi
    {
      id: "balanced-learner",
      name: "Pembelajar Seimbang",
      desc: "10 kata & 10 kalimat",
      condition: totalWords >= 10 && totalSentences >= 10,
      icon: "fas fa-balance-scale",
    },
    {
      id: "language-master",
      name: "Master Bahasa",
      desc: "50 kata & 50 kalimat",
      condition: totalWords >= 50 && totalSentences >= 50,
      icon: "fas fa-globe",
    },
  ];

  const achievementsContainer = document.getElementById("achievements");

  // Compute unlocked and total achievements and update counters
  const totalAchievements = achievements.length;
  const unlockedCount = achievements.filter((a) => a.condition).length;

  // Update achievements counter in section header (e.g., "3/18 unlocked")
  const headerCounter = document.getElementById("achievements-counter");
  if (headerCounter) {
    headerCounter.textContent = `${unlockedCount}/${totalAchievements} unlocked`;
  }

  // Update navbar achievements stat (compact "3/18")
  const navAchievements = document.getElementById("achievements-stats");
  if (navAchievements) {
    navAchievements.textContent = `${unlockedCount}/${totalAchievements}`;
  }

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

// Inisialisasi chart
function initCharts() {
  // Chart untuk kosakata
  const vocabCtx = document
    .getElementById("vocab-progress-chart")
    .getContext("2d");
  const last7Days = getLast7Days();
  const vocabCounts = last7Days.map(
    (day) => vocabularyData.filter((item) => item.date === day).length
  );

  vocabChart = new Chart(vocabCtx, {
    type: "bar",
    data: {
      labels: last7Days.map((day) => formatChartDate(day)),
      datasets: [
        {
          label: "Kosakata per Hari",
          data: vocabCounts,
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

  // Chart untuk kalimat
  const sentenceCtx = document
    .getElementById("sentence-progress-chart")
    .getContext("2d");
  const sentenceCounts = last7Days.map(
    (day) => sentenceData.filter((item) => item.date === day).length
  );

  sentenceChart = new Chart(sentenceCtx, {
    type: "bar",
    data: {
      labels: last7Days.map((day) => formatChartDate(day)),
      datasets: [
        {
          label: "Kalimat per Hari",
          data: sentenceCounts,
          backgroundColor: "rgba(255, 101, 132, 0.7)",
          borderColor: "rgba(255, 101, 132, 1)",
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
function updateCharts() {
  if (!vocabChart || !sentenceChart) return;

  const last7Days = getLast7Days();
  const vocabCounts = last7Days.map(
    (day) => vocabularyData.filter((item) => item.date === day).length
  );
  const sentenceCounts = last7Days.map(
    (day) => sentenceData.filter((item) => item.date === day).length
  );

  vocabChart.data.labels = last7Days.map((day) => formatChartDate(day));
  vocabChart.data.datasets[0].data = vocabCounts;
  vocabChart.update();

  sentenceChart.data.labels = last7Days.map((day) => formatChartDate(day));
  sentenceChart.data.datasets[0].data = sentenceCounts;
  sentenceChart.update();
}

// ========== HELPER FUNCTIONS ==========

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

// Helper function untuk mendapatkan label Kategori
function getCategoryLabel(value) {
  const categoryLabels = {
    general: "Umum",
    conversation: "Percakapan",
    academic: "Akademik",
    business: "Bisnis",
    literature: "Sastra",
    news: "Berita",
    other: "Lainnya",
  };
  return categoryLabels[value] || value;
}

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
  localStorage.setItem("sentenceData", JSON.stringify(sentenceData));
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
