(() => {
  "use strict";

  const RIDDLES = [
    {
      category: "Teka-Teki Sinyal Hati",
      question: "Kenapa WiFi kalau ketemu kamu sinyalnya berasa langsung penuh?",
      options: [
        {
          label: "Soalnya routernya lagi good mood aja",
          reaction: "Hampir benar, tapi versi hatiku lebih lucu:"
        },
        {
          label: "Soalnya kamu nyambung ke hatiku tanpa password",
          reaction: "Tepat sasaran! Seratus buat Yaya:"
        }
      ],
      punchline: "Nggak perlu password buat nyambung ke kamu, Yaya. Lihat senyum kamu sekali aja koneksinya udah 5G di hati."
    },
    {
      category: "Teka-Teki Fast Charging",
      question: "Apa bedanya kamu sama charger HP?",
      options: [
        {
          label: "Charger sering ketinggalan di stopkontak",
          reaction: "Bener juga sih, tapi maksudku yang ini:"
        },
        {
          label: "Charger ngisi baterai, kamu ngisi mood seharian",
          reaction: "Nah, ketebak deh gombalannya:"
        }
      ],
      punchline: "Charger mentok ngisi sampai 100%, kalau kamu bikin semangat aku langsung 1000% dari pagi sampai malam."
    },
    {
      category: "Teka-Teki Navigasi",
      question: "Kenapa Google Maps nggak pernah bisa nemuin jalan keluar dari pikiranku soal kamu?",
      options: [
        {
          label: "Karena titik tujuannya cuma muter di nama Yaya",
          reaction: "Ciee, kamu udah baca pikiranku ya:"
        },
        {
          label: "Karena GPS-nya lagi muter balik di perempatan",
          reaction: "Bukan macet kok, ini alasan sebenarnya:"
        }
      ],
      punchline: "Soalnya setiap nyari rute paling bahagia, titik akhirnya selalu berhenti di nama Yaya. Nggak ada tombol putar balik."
    },
    {
      category: "Teka-Teki Es Teh",
      question: "Kenapa es teh manis aja masih kalah manis kalau dibandingin sama kamu?",
      options: [
        {
          label: "Karena tukang es tehnya lagi irit gula",
          reaction: "Bisa aja ngelesnya, padahal jawabannya:"
        },
        {
          label: "Karena manisnya kamu bikin kangen, bukan bikin seret",
          reaction: "Valid banget, nggak bisa dibantah:"
        }
      ],
      punchline: "Es teh kebanyakan gula bisa bikin batuk, kalau Yaya kebanyakan senyum malah bikin aku sehat dan susah lupa."
    },
    {
      category: "Teka-Teki Penentu",
      question: "Kopi apa yang paling susah ditolak di dunia ini?",
      options: [
        {
          label: "Kopi susu gula aren ukuran jumbo",
          reaction: "Enak sih, tapi ada yang jauh lebih spesial:"
        },
        {
          label: "Kopilihan hati aku yang cuma satu-satunya",
          reaction: "Iya, receh banget memang, tapi ini serius:"
        }
      ],
      punchline: "Kopilihan hati aku ya cuma kamu, Yaya. Nah, habis teka-teki receh ini, tinggal satu pertanyaan paling beneran."
    }
  ];

  const DODGE_MESSAGES = [
    "Eits, tombol 'Engga!' nya grogi tuh, kepencet malah kabur!",
    "Waduh lari lagi. Kayaknya tombolnya juga tim Yaya jadian deh.",
    "Masih dikejar juga? Tombol 'Iya mau banget!' udah nungguin dari tadi lho.",
    "Udah capek lari-larian kan? Klik 'Iya mau banget!' aja ya, Yaya.",
    "Tombol 'Engga!' nggak bakal mau diam sampai kamu pilih yang satunya!"
  ];

  const stages = {
    intro: document.getElementById("stage-intro"),
    riddles: document.getElementById("stage-riddles"),
    confess: document.getElementById("stage-confess"),
    celebration: document.getElementById("stage-celebration")
  };

  const startBtn = document.getElementById("start-btn");
  const prevRiddleBtn = document.getElementById("prev-riddle-btn");
  const nextRiddleBtn = document.getElementById("next-riddle-btn");
  const riddleCounter = document.getElementById("riddle-counter");
  const progressTrack = document.querySelector(".progress-track");
  const progressFill = document.getElementById("progress-fill");
  const riddleTag = document.getElementById("riddle-tag");
  const riddleQuestion = document.getElementById("riddle-question");
  const riddleOptions = document.getElementById("riddle-options");
  const riddleReveal = document.getElementById("riddle-reveal");
  const riddleReaction = document.getElementById("riddle-reaction");
  const riddlePunchline = document.getElementById("riddle-punchline");

  const dodgeStatus = document.getElementById("dodge-status");
  const yesBtn = document.getElementById("yes-btn");
  const noBtn = document.getElementById("no-btn");

  const copyNoteBtn = document.getElementById("copy-note-btn");
  const replayBtn = document.getElementById("replay-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  const soundToggle = document.getElementById("sound-toggle");
  const soundLabel = document.getElementById("sound-label");
  const muteLine1 = document.getElementById("sound-mute-line");
  const muteLine2 = document.getElementById("sound-mute-line-2");
  const confettiCanvas = document.getElementById("confetti-canvas");

  let currentRiddleIndex = 0;
  const selectedAnswers = new Array(RIDDLES.length).fill(null);
  let dodgeCount = 0;
  let soundEnabled = false;
  let audioCtx = null;
  let confettiAnimId = null;

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function playTone(freqs, duration = 0.14) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      const now = audioCtx.currentTime;
      freqs.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + duration + 0.02);
      });
    } catch (_) {
      // Ignore audio failures gracefully on restricted browsers
    }
  }

  function showStage(targetKey) {
    Object.entries(stages).forEach(([key, el]) => {
      if (key === targetKey) {
        el.hidden = false;
        el.classList.add("is-active");
      } else {
        el.hidden = true;
        el.classList.remove("is-active");
      }
    });

    if (targetKey !== "confess") {
      resetNoButtonPosition();
    }

    const activeHeading = stages[targetKey].querySelector("h1, h2");
    if (activeHeading) {
      activeHeading.setAttribute("tabindex", "-1");
      activeHeading.focus({ preventScroll: true });
    }
  }

  function renderRiddle() {
    const item = RIDDLES[currentRiddleIndex];
    const stepNum = currentRiddleIndex + 1;
    const total = RIDDLES.length;

    riddleCounter.textContent = `Teka-Teki ${stepNum} dari ${total}`;
    progressTrack.setAttribute("aria-valuenow", String(stepNum));
    progressFill.style.width = `${(stepNum / total) * 100}%`;

    riddleTag.textContent = item.category;
    riddleQuestion.textContent = item.question;

    riddleOptions.innerHTML = "";
    const chosenIdx = selectedAnswers[currentRiddleIndex];

    item.options.forEach((opt, optIdx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      if (chosenIdx === optIdx) {
        btn.classList.add("is-selected");
        btn.setAttribute("aria-pressed", "true");
      } else {
        btn.setAttribute("aria-pressed", "false");
      }
      btn.textContent = opt.label;
      btn.addEventListener("click", () => selectOption(optIdx));
      riddleOptions.appendChild(btn);
    });

    if (chosenIdx !== null) {
      const chosenOption = item.options[chosenIdx];
      riddleReaction.textContent = chosenOption.reaction;
      riddlePunchline.textContent = item.punchline;
      riddleReveal.hidden = false;
      nextRiddleBtn.disabled = false;
    } else {
      riddleReveal.hidden = true;
      nextRiddleBtn.disabled = true;
    }

    prevRiddleBtn.textContent = currentRiddleIndex === 0 ? "Kembali ke Pembuka" : "Sebelumnya";
    nextRiddleBtn.textContent =
      currentRiddleIndex === total - 1 ? "Lihat Pertanyaan Utama" : "Lanjut Teka-Teki Berikutnya";
  }

  function selectOption(optIdx) {
    selectedAnswers[currentRiddleIndex] = optIdx;
    playTone([523.25, 659.25], 0.16);
    renderRiddle();
  }

  function resetNoButtonPosition() {
    noBtn.classList.remove("is-dodging");
    noBtn.style.left = "";
    noBtn.style.top = "";
    noBtn.style.width = "";
  }

  function moveNoButtonAway(event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    const padding = 16;
    const btnRect = noBtn.getBoundingClientRect();
    const btnWidth = Math.max(btnRect.width, 124);
    const btnHeight = Math.max(btnRect.height, 48);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxX = Math.max(padding, vw - btnWidth - padding);
    const maxY = Math.max(padding, vh - btnHeight - padding);

    const yesRect = yesBtn.getBoundingClientRect();
    const safeBuffer = 14;

    let chosenX = padding;
    let chosenY = padding;

    for (let attempt = 0; attempt < 40; attempt++) {
      const candX = padding + Math.random() * (maxX - padding);
      const candY = padding + Math.random() * (maxY - padding);

      const overlapsYes = !(
        candX + btnWidth + safeBuffer < yesRect.left ||
        candX > yesRect.right + safeBuffer ||
        candY + btnHeight + safeBuffer < yesRect.top ||
        candY > yesRect.bottom + safeBuffer
      );

      const distMoved = Math.hypot(candX - btnRect.left, candY - btnRect.top);
      const enoughDistance = vw < 420 ? distMoved >= 55 : distMoved >= 90;

      if (!overlapsYes && enoughDistance) {
        chosenX = candX;
        chosenY = candY;
        break;
      }

      if (!overlapsYes) {
        chosenX = candX;
        chosenY = candY;
      }
    }

    noBtn.style.width = `${btnWidth}px`;
    noBtn.classList.add("is-dodging");
    noBtn.style.left = `${Math.round(chosenX)}px`;
    noBtn.style.top = `${Math.round(chosenY)}px`;

    const msgIndex = Math.min(dodgeCount, DODGE_MESSAGES.length - 1);
    dodgeStatus.textContent = DODGE_MESSAGES[msgIndex];
    dodgeCount += 1;

    playTone([392, 329.63], 0.12);
  }

  function clampNoButtonOnResize() {
    if (!noBtn.classList.contains("is-dodging")) return;
    const padding = 16;
    const rect = noBtn.getBoundingClientRect();
    const maxLeft = Math.max(padding, window.innerWidth - rect.width - padding);
    const maxTop = Math.max(padding, window.innerHeight - rect.height - padding);
    const clampedLeft = Math.min(Math.max(padding, rect.left), maxLeft);
    const clampedTop = Math.min(Math.max(padding, rect.top), maxTop);
    noBtn.style.left = `${Math.round(clampedLeft)}px`;
    noBtn.style.top = `${Math.round(clampedTop)}px`;
  }

  function launchConfetti() {
    if (prefersReducedMotion()) return;
    if (confettiAnimId) {
      cancelAnimationFrame(confettiAnimId);
      confettiAnimId = null;
    }

    const ctx = confettiCanvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    confettiCanvas.width = window.innerWidth * dpr;
    confettiCanvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#FF4D8D", "#D81B60", "#FF85B3", "#FFB830", "#FFD9E6"];
    const pieces = Array.from({ length: 72 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * 140,
      size: 6 + Math.random() * 7,
      vy: 2.2 + Math.random() * 2.8,
      vx: -1.4 + Math.random() * 2.8,
      rot: Math.random() * Math.PI * 2,
      vRot: -0.08 + Math.random() * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)],
      isHeart: Math.random() > 0.45
    }));

    const startTime = performance.now();
    const maxDuration = 4200;

    function drawHeart(x, y, size, rot, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      const s = size * 0.6;
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 0.7, -s * 1.4, 0, -s * 0.5);
      ctx.bezierCurveTo(s * 0.7, -s * 1.4, s * 1.4, -s * 0.2, 0, s);
      ctx.fill();
      ctx.restore();
    }

    function tick(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.isHeart) {
          drawHeart(p.x, p.y, p.size, p.rot, p.color);
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
          ctx.restore();
        }
      });

      if (elapsed < maxDuration) {
        confettiAnimId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        confettiAnimId = null;
      }
    }

    confettiAnimId = requestAnimationFrame(tick);
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    soundLabel.textContent = soundEnabled ? "Suara: Nyala" : "Suara: Mati";
    muteLine1.style.display = soundEnabled ? "none" : "block";
    muteLine2.style.display = soundEnabled ? "none" : "block";
    if (soundEnabled) {
      playTone([523.25, 659.25, 783.99], 0.16);
    }
  }

  async function copyMessageAndPrayer() {
    const textToCopy = [
      "Untuk Yaya:",
      "Yaya, aku nggak janji hidup bakal selalu mulus tanpa capek, tapi aku janji buat selalu ada di pihak kamu. Tetap jadi Yaya yang ceria dan apa adanya ya.",
      "",
      "Doa Terbaik untuk Yaya:",
      "- Semoga Yaya selalu diberi kesehatan jasmani dan hati yang tenang.",
      "- Semoga setiap langkah, usaha, dan mimpi baik Yaya selalu dimudahkan jalannya.",
      "- Semoga rezeki Yaya dan keluarga selalu dilapangkan dan dipenuhi keberkahan.",
      "- Semoga kita berdua bisa saling menjaga, saling sabar, dan bahagia bareng ke depannya. Aamiin."
    ].join("\n");

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const helper = document.createElement("textarea");
        helper.value = textToCopy;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      copyFeedback.textContent = "Kata-kata dan doa berhasil disalin ke clipboard!";
      playTone([659.25, 783.99], 0.15);
    } catch (_) {
      copyFeedback.textContent = "Clipboard diblokir browser, silakan salin teks langsung dari layar ya.";
    }
  }

  function resetAll() {
    currentRiddleIndex = 0;
    selectedAnswers.fill(null);
    dodgeCount = 0;
    dodgeStatus.textContent = "Pilih jawaban yang paling pas sama isi hati kamu ya.";
    copyFeedback.textContent = "";
    resetNoButtonPosition();
    showStage("intro");
  }

  // Event listeners
  soundToggle.addEventListener("click", toggleSound);

  startBtn.addEventListener("click", () => {
    playTone([523.25, 659.25], 0.14);
    renderRiddle();
    showStage("riddles");
  });

  prevRiddleBtn.addEventListener("click", () => {
    if (currentRiddleIndex === 0) {
      showStage("intro");
      return;
    }
    currentRiddleIndex -= 1;
    renderRiddle();
  });

  nextRiddleBtn.addEventListener("click", () => {
    if (currentRiddleIndex < RIDDLES.length - 1) {
      currentRiddleIndex += 1;
      renderRiddle();
      return;
    }
    playTone([587.33, 739.99, 880], 0.18);
    showStage("confess");
  });

  noBtn.addEventListener("pointerdown", moveNoButtonAway);
  noBtn.addEventListener("click", moveNoButtonAway);
  noBtn.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      moveNoButtonAway(event);
    }
  });

  yesBtn.addEventListener("click", () => {
    playTone([523.25, 659.25, 783.99, 1046.5], 0.25);
    showStage("celebration");
    launchConfetti();
  });

  copyNoteBtn.addEventListener("click", copyMessageAndPrayer);
  replayBtn.addEventListener("click", resetAll);
  window.addEventListener("resize", clampNoButtonOnResize);
})();
