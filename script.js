(() => {
  "use strict";

  const RIDDLES = [
    {
      category: "Pemanasan Dulu",
      question: "Cecak apa yang bisa bikin orang hampir mati?",
      options: [
        {
          label: "Cecak yang jatuh dari plafon pas lagi makan",
          reaction: "Aduh bukan yang serem begitu maksudnya, Yaya:"
        },
        {
          label: "Cecak napas tiap lihat senyum kamu",
          reaction: "Waduh ketebak deh🤣:"
        }
      ],
      punchline: "Cecak napas pas lihat senyum manisnya Yaya. Receh banget ya? Sabar, masih ada lagi."
    },
    {
      category: "Tebak-Tebakan Hewan",
      question: "Kucing apa yang paling romantis sedunia?",
      options: [
        {
          label: "Kucing Persia yang dikasih pita pink",
          reaction: "Gemes sih, tapi bukan kucing yang itu:"
        },
        {
          label: "Kucingta padamu",
          reaction: "Ciee udah mulai senyum-senyum sendiri nih:"
        }
      ],
      punchline: "Kucingta padamu, Yaya. Boleh kok kalau mau bilang garing, asal bacanya sambil senyum."
    },
    {
      category: "Tebak-Tebakan Langit",
      question: "Awan apa yang paling bikin hati tenang dan seneng?",
      options: [
        {
          label: "Awan cerah pas lagi nggak ada kerjaan",
          reaction: "Bener juga sih, tapi versi aku yang ini:"
        },
        {
          label: "Awanna be with you",
          reaction: "Nah lho, masuk lagi kan recehannya:"
        }
      ],
      punchline: "Awanna be with you, Yaya. Soalnya tiap ngobrol sama kamu, hari rasanya langsung adem."
    },
    {
      category: "Tebak-Tebakan Waktu",
      question: "Kamu tahu nggak bedanya kamu sama jam 12:00 siang?",
      options: [
        {
          label: "Kalau jam 12:00 waktunya makan siang",
          reaction: "Iya sih laper, tapi bukan itu jawabannya:"
        },
        {
          label: "Kalau jam 12:00 kesiangan, kalau kamu kesayangan",
          reaction: "Seratus buat Yaya, udah jago nebak nih:"
        }
      ],
      punchline: "Kalau jam 12:00 itu kesiangan, kalau Yaya itu kesayangan. Udah paling bener itu."
    },
    {
      category: "Tebak-Tebakan Terakhir",
      question: "Mobil apa yang paling bikin kepikiran dan agak pusing?",
      options: [
        {
          label: "Mobil yang kejebak macet pas tanggal tua",
          reaction: "Itu mah bikin pusing beneran, kalau yang ini beda:"
        },
        {
          label: "Mobilang sayang, tapi masih nunggu status",
          reaction: "Nah pas banget nih nyambungnya:"
        }
      ],
      punchline: "Mobilang sayang, tapi kamu belum jadi pacarku. Nah sekarang, aku mau nanya langsung aja ya..."
    }
  ];

  const DODGE_MESSAGES = [
    "Eits, tombol 'Engga!' nya grogi tuh, dipencet malah kabur!",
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

  const introMusicHint = document.getElementById("intro-music-hint");
  const introMusicBtn = document.getElementById("intro-music-btn");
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
  const copyFeedback = document.getElementById("copy-feedback");

  const musicToggleBtn = document.getElementById("music-toggle-btn");
  const musicToggleLabel = document.getElementById("music-toggle-label");
  const bgMusic = document.getElementById("bg-music");
  const ambientCanvas = document.getElementById("ambient-canvas");
  const confettiCanvas = document.getElementById("confetti-canvas");

  let currentRiddleIndex = 0;
  const selectedAnswers = new Array(RIDDLES.length).fill(null);
  let dodgeCount = 0;
  let musicUnlocked = false;
  let confettiAnimId = null;

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function unlockIntroStart() {
    if (musicUnlocked) return;
    musicUnlocked = true;
    introMusicBtn.hidden = true;
    startBtn.hidden = false;
    introMusicHint.textContent = "Musik sudah nyala. Sekarang kamu bisa lanjut baca pelan-pelan.";
  }

  function updateMusicUI(playing) {
    musicToggleBtn.setAttribute("aria-pressed", String(playing));
    musicToggleLabel.textContent = playing ? "Jeda: Monokrom" : "Putar: Monokrom";
    if (playing) {
      unlockIntroStart();
    }
  }

  async function startMusicFromIntro() {
    if (!bgMusic) return;
    try {
      await bgMusic.play();
      updateMusicUI(true);
    } catch (_) {
      introMusicHint.textContent = "Browser menahan audio otomatis, coba ketuk tombol Putar Musik sekali lagi ya.";
    }
  }

  async function toggleMusic() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      try {
        await bgMusic.play();
        updateMusicUI(true);
      } catch (_) {
        updateMusicUI(false);
      }
    } else {
      bgMusic.pause();
      updateMusicUI(false);
    }
  }

  function initAmbientHearts() {
    if (!ambientCanvas || prefersReducedMotion()) return;
    const ctx = ambientCanvas.getContext("2d");
    if (!ctx) return;

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ambientCanvas.width = window.innerWidth * dpr;
      ambientCanvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const palette = [
      "rgba(255, 77, 141, 0.22)",
      "rgba(216, 27, 96, 0.16)",
      "rgba(255, 133, 179, 0.28)",
      "rgba(255, 255, 255, 0.45)"
    ];

    const floaters = Array.from({ length: 16 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: 6 + Math.random() * 8,
      vy: 0.28 + Math.random() * 0.42,
      vx: -0.2 + Math.random() * 0.4,
      rot: Math.random() * Math.PI * 2,
      vRot: -0.008 + Math.random() * 0.016,
      color: palette[Math.floor(Math.random() * palette.length)]
    }));

    function drawSoftHeart(x, y, size, rot, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      const s = size * 0.55;
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 0.7, -s * 1.4, 0, -s * 0.5);
      ctx.bezierCurveTo(s * 0.7, -s * 1.4, s * 1.4, -s * 0.2, 0, s);
      ctx.fill();
      ctx.restore();
    }

    function step() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      floaters.forEach((f) => {
        f.y -= f.vy;
        f.x += f.vx;
        f.rot += f.vRot;
        if (f.y < -20) {
          f.y = window.innerHeight + 20;
          f.x = Math.random() * window.innerWidth;
        }
        drawSoftHeart(f.x, f.y, f.size, f.rot, f.color);
      });
      requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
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

    prevRiddleBtn.hidden = currentRiddleIndex === 0;
    prevRiddleBtn.textContent = "Sebelumnya";
    nextRiddleBtn.textContent =
      currentRiddleIndex === total - 1 ? "Lihat Pertanyaan Utama" : "Lanjut Teka-Teki Berikutnya";
  }

  function selectOption(optIdx) {
    selectedAnswers[currentRiddleIndex] = optIdx;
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
      copyFeedback.textContent = "Kata-katanya berhasil disalin!";
    } catch (_) {
      copyFeedback.textContent = "Clipboard diblokir browser, silakan salin teks langsung dari layar ya.";
    }
  }

  // Event listeners
  initAmbientHearts();
  introMusicBtn.addEventListener("click", startMusicFromIntro);
  musicToggleBtn.addEventListener("click", toggleMusic);
  if (bgMusic) {
    bgMusic.addEventListener("play", () => updateMusicUI(true));
    bgMusic.addEventListener("pause", () => updateMusicUI(false));
  }

  startBtn.addEventListener("click", () => {
    if (!musicUnlocked) return;
    renderRiddle();
    showStage("riddles");
  });

  prevRiddleBtn.addEventListener("click", () => {
    if (currentRiddleIndex === 0) {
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
    showStage("celebration");
    launchConfetti();
  });

  copyNoteBtn.addEventListener("click", copyMessageAndPrayer);
  window.addEventListener("resize", clampNoButtonOnResize);
})();
