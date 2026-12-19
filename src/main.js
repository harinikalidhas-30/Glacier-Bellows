(function (global) {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const sectorLabel = document.getElementById("sectorLabel");
  const warmthValue = document.getElementById("warmthValue");
  const warmthBar = document.getElementById("warmthBar");
  const pressureValue = document.getElementById("pressureValue");
  const pressureBar = document.getElementById("pressureBar");
  const objectivePill = document.getElementById("objectivePill");
  const stormPill = document.getElementById("stormPill");
  const hintText = document.getElementById("hintText");
  const tutorialBanner = document.getElementById("tutorialBanner");
  const tutorialTitle = document.getElementById("tutorialTitle");
  const tutorialText = document.getElementById("tutorialText");
  const tutorialToggleBtn = document.getElementById("tutorialToggleBtn");

  const titleOverlay = document.getElementById("titleOverlay");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const levelClearOverlay = document.getElementById("levelClearOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const victoryOverlay = document.getElementById("victoryOverlay");

  const clearTitle = document.getElementById("clearTitle");
  const clearStats = document.getElementById("clearStats");
  const loseTitle = document.getElementById("loseTitle");
  const loseReason = document.getElementById("loseReason");
  const victoryStats = document.getElementById("victoryStats");

  function showOnlyOverlay(target) {
    [titleOverlay, pauseOverlay, levelClearOverlay, gameOverOverlay, victoryOverlay].forEach((el) => {
      el.classList.toggle("hidden", el !== target);
    });
  }

  const engine = new global.GlacierEngine(canvas, {
    onHud(hud) {
      sectorLabel.textContent = hud.sectorName;
      hintText.textContent = hud.hint;
      warmthValue.textContent = `${hud.warmth}%`;
      warmthBar.style.width = `${hud.warmth}%`;
      pressureValue.textContent = `${hud.pressure}%`;
      pressureBar.style.width = `${hud.pressure}%`;
      objectivePill.textContent = hud.exitUnlocked
        ? "Pod Unlocked!"
        : `Plates: ${hud.platesActive}/${hud.platesTotal}`;
      stormPill.classList.toggle("hidden", !hud.stormActive && !hud.gustWarning);
      if (hud.stormActive) {
        stormPill.textContent = "GUST ACTIVE";
      } else if (hud.gustWarning) {
        stormPill.textContent = "WIND INCOMING";
      }
      if (hud.tutorial && engine.state === "PLAYING") {
        tutorialTitle.textContent = hud.tutorial.title;
        tutorialText.textContent = hud.tutorial.text;
        tutorialBanner.classList.remove("hidden");
      } else {
        tutorialBanner.classList.add("hidden");
      }
    },
    onStateChange(state, info) {
      if (state !== "PLAYING") {
        tutorialBanner.classList.add("hidden");
      }
      if (state === "TITLE") {
        showOnlyOverlay(titleOverlay);
      } else if (state === "PLAYING") {
        showOnlyOverlay(null);
      } else if (state === "PAUSED") {
        showOnlyOverlay(pauseOverlay);
      } else if (state === "LEVEL_CLEAR") {
        clearTitle.textContent = `${info.levelName} Complete`;
        clearStats.textContent = `Cleared in ${info.levelTime.toFixed(1)}s with ${info.warmth}% Suit Warmth remaining.`;
        showOnlyOverlay(levelClearOverlay);
      } else if (state === "GAME_OVER") {
        loseTitle.textContent = info.loseInfo.title;
        loseReason.textContent = info.loseInfo.reason;
        showOnlyOverlay(gameOverOverlay);
      } else if (state === "VICTORY") {
        victoryStats.textContent = `Both alpine sectors cleared in ${info.totalTime.toFixed(1)}s (${info.restarts} restarts).`;
        showOnlyOverlay(victoryOverlay);
      }
    }
  });

  // UI Buttons
  document.getElementById("startCampaignBtn").addEventListener("click", () => {
    engine.startCampaign(0);
    showOnlyOverlay(null);
  });
  document.getElementById("startLevel2Btn").addEventListener("click", () => {
    engine.startCampaign(1);
    showOnlyOverlay(null);
  });
  document.getElementById("resumeBtn").addEventListener("click", () => engine.togglePause());
  document.getElementById("pauseRestartBtn").addEventListener("click", () => {
    engine.restartLevel();
    showOnlyOverlay(null);
  });
  document.getElementById("backToTitleBtn").addEventListener("click", () => {
    engine.state = "TITLE";
    showOnlyOverlay(titleOverlay);
  });
  document.getElementById("nextLevelBtn").addEventListener("click", () => {
    engine.loadLevel(1, true);
    showOnlyOverlay(null);
  });
  document.getElementById("replayLevelBtn").addEventListener("click", () => {
    engine.restartLevel();
    showOnlyOverlay(null);
  });
  document.getElementById("retryBtn").addEventListener("click", () => {
    engine.restartLevel();
    showOnlyOverlay(null);
  });
  document.getElementById("loseMenuBtn").addEventListener("click", () => {
    engine.state = "TITLE";
    showOnlyOverlay(titleOverlay);
  });
  document.getElementById("playAgainBtn").addEventListener("click", () => {
    engine.startCampaign(0);
    showOnlyOverlay(null);
  });
  document.getElementById("victoryMenuBtn").addEventListener("click", () => {
    engine.state = "TITLE";
    showOnlyOverlay(titleOverlay);
  });

  const muteBtn = document.getElementById("muteBtn");
  document.getElementById("dismissTutorialBtn").addEventListener("click", () => {
    global.GlacierTutorial.dismissCurrent();
    tutorialBanner.classList.add("hidden");
  });
  tutorialToggleBtn.addEventListener("click", () => {
    const enabled = global.GlacierTutorial.toggleEnabled();
    tutorialToggleBtn.style.opacity = enabled ? "1" : "0.45";
    if (!enabled) tutorialBanner.classList.add("hidden");
  });
  muteBtn.addEventListener("click", () => {
    const muted = global.GlacierAudio.toggleMute();
    muteBtn.textContent = muted ? "🔇" : "🔊";
  });
  document.getElementById("restartBtn").addEventListener("click", () => {
    if (engine.state !== "TITLE") {
      engine.restartLevel();
      showOnlyOverlay(null);
    }
  });
  document.getElementById("pauseBtn").addEventListener("click", () => engine.togglePause());

  // Keyboard input
  window.addEventListener("keydown", (e) => {
    engine.keys.add(e.code);
    if (e.code === "Space") {
      e.preventDefault();
      engine.triggerJump();
    } else if (e.code === "KeyE" && !e.repeat) {
      engine.triggerBellowsInteract();
    } else if (e.code === "KeyF") {
      engine.triggerExhale();
    } else if (e.code === "KeyR" && engine.state !== "TITLE") {
      engine.restartLevel();
      showOnlyOverlay(null);
    } else if (e.code === "KeyP" || e.code === "Escape") {
      engine.togglePause();
    } else if (e.code === "KeyM") {
      const muted = global.GlacierAudio.toggleMute();
      muteBtn.textContent = muted ? "🔇" : "🔊";
    } else if (e.code === "KeyX") {
      global.GlacierTutorial.dismissCurrent();
      tutorialBanner.classList.add("hidden");
    } else if (e.code === "KeyH") {
      const enabled = global.GlacierTutorial.toggleEnabled();
      tutorialToggleBtn.style.opacity = enabled ? "1" : "0.45";
      if (!enabled) tutorialBanner.classList.add("hidden");
    }
  });

  window.addEventListener("keyup", (e) => {
    engine.keys.delete(e.code);
  });

  // Mouse aim & bellows input
  function updateMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    engine.mouse.x = (e.clientX - rect.left) * scaleX;
    engine.mouse.y = (e.clientY - rect.top) * scaleY;
  }

  canvas.addEventListener("mousemove", updateMousePos);
  canvas.addEventListener("mousedown", (e) => {
    updateMousePos(e);
    if (e.button === 0) {
      engine.mouse.leftDown = true;
      engine.triggerExhale();
    } else if (e.button === 2) {
      engine.mouse.rightDown = true;
    }
  });
  window.addEventListener("mouseup", (e) => {
    if (e.button === 0) engine.mouse.leftDown = false;
    if (e.button === 2) engine.mouse.rightDown = false;
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // Main loop
  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    engine.update(dt);
    engine.render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})(window);
