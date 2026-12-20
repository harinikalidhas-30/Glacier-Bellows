(function (global) {
  "use strict";

  const TUTORIAL_STEPS = {
    move: {
      id: "move",
      title: "Walk & Explore",
      text: "Use W A S D or Arrow Keys to walk across the frozen ground. Mind your momentum on glossy ice!"
    },
    jump: {
      id: "jump",
      title: "Jumping",
      text: "Press Space to Jump! Jumping lets you clear low hazards and leap safely across gaps."
    },
    bellows: {
      id: "bellows",
      title: "Operate Bellows & Air Compression",
      text: "Approach a Bellows Assembly and press E repeatedly to compress its air bladder and fill the pressure gauge."
    },
    airflow: {
      id: "airflow",
      title: "Airflow Activates Mechanisms",
      text: "Full air pressure sends airflow into the linked Hearth, raising its temperature. Keep airflow active until the Hearth objective is complete."
    },
    crevasse: {
      id: "crevasse",
      title: "Crossing Crevasses Safely",
      text: "Watch out for deep Crevasses! Press Space to jump over open cracks, and cross Cracked Ice quickly before it shatters."
    },
    blocks: {
      id: "blocks",
      title: "Rune Plates & Extraction",
      text: "Aim with the Mouse and Exhale (Left Click or F) to slide Glacier Blocks onto Rune Plates and unlock the Exit Pod."
    }
  };

  class TutorialManager {
    constructor() {
      this.enabled = true;
      this.seen = new Set();
      this.dismissed = new Set();
      this.activeStep = null;
      this.timer = 0;
    }

    reset() {
      this.seen.clear();
      this.dismissed.clear();
      this.activeStep = null;
      this.timer = 0;
    }

    trigger(stepId, duration = 9) {
      if (!this.enabled) return false;
      if (this.seen.has(stepId) || this.dismissed.has(stepId)) return false;
      const step = TUTORIAL_STEPS[stepId];
      if (!step) return false;

      this.seen.add(stepId);
      this.activeStep = step;
      this.timer = duration;
      return true;
    }

    dismissCurrent() {
      if (this.activeStep) {
        this.dismissed.add(this.activeStep.id);
        this.activeStep = null;
        this.timer = 0;
      }
    }

    toggleEnabled() {
      this.enabled = !this.enabled;
      if (!this.enabled) {
        this.activeStep = null;
        this.timer = 0;
      }
      return this.enabled;
    }

    update(dt) {
      if (!this.activeStep) return false;
      this.timer -= dt;
      if (this.timer <= 0) {
        this.activeStep = null;
        this.timer = 0;
        return true;
      }
      return false;
    }
  }

  global.GlacierTutorial = new TutorialManager();
})(window);
