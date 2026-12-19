(function (global) {
  "use strict";

  const TILE_SIZE = 48;

  class ArtRenderer {
    constructor() {
      this.stars = Array.from({ length: 95 }, () => ({
        x: Math.random() * 960,
        y: Math.random() * 576,
        r: 0.6 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8
      }));
    }

    drawBackdrop(ctx, width, height, time, stormActive) {
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, stormActive ? "#0b1429" : "#060b18");
      sky.addColorStop(1, stormActive ? "#13233f" : "#0b1830");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // Twinkling starfield
      for (const s of this.stars) {
        const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.fillStyle = `rgba(215, 240, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cosmic aurora ribbon
      ctx.save();
      ctx.globalAlpha = stormActive ? 0.16 : 0.24;
      const auroraGrad = ctx.createLinearGradient(0, 20, width, 180);
      auroraGrad.addColorStop(0, "#19d3da");
      auroraGrad.addColorStop(0.5, "#6b5ce7");
      auroraGrad.addColorStop(1, "#3ef2b0");
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, 90);
      for (let x = 0; x <= width; x += 60) {
        const y = 75 + Math.sin(x * 0.008 + time * 0.7) * 24 + Math.cos(x * 0.015 - time * 0.4) * 12;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawTile(ctx, tile, gx, gy, time, crackedTimers) {
      const x = gx * TILE_SIZE;
      const y = gy * TILE_SIZE;
      const s = TILE_SIZE;

      if (tile === "CREVASSE") {
        ctx.fillStyle = "rgba(3, 6, 15, 0.86)";
        ctx.fillRect(x, y, s, s);
        ctx.strokeStyle = "rgba(84, 174, 255, 0.16)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
        return;
      }

      if (tile === "WALL") {
        const grad = ctx.createLinearGradient(x, y, x, y + s);
        grad.addColorStop(0, "#243b61");
        grad.addColorStop(1, "#13223b");
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, s, s);

        // Snow cap ridge
        ctx.fillStyle = "#b9e8ff";
        ctx.beginPath();
        ctx.moveTo(x + 2, y + 12);
        ctx.lineTo(x + s * 0.35, y + 4);
        ctx.lineTo(x + s * 0.68, y + 11);
        ctx.lineTo(x + s - 2, y + 6);
        ctx.lineTo(x + s - 2, y + 2);
        ctx.lineTo(x + 2, y + 2);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(130, 210, 255, 0.25)";
        ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
        return;
      }

      if (tile === "ICE") {
        const grad = ctx.createLinearGradient(x, y, x + s, y + s);
        grad.addColorStop(0, "#68d8f0");
        grad.addColorStop(1, "#3ba5cc");
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, s, s);

        // Specular ice streaks
        ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 8, y + 14);
        ctx.lineTo(x + 22, y + 6);
        ctx.moveTo(x + 24, y + 38);
        ctx.lineTo(x + 40, y + 26);
        ctx.stroke();

        ctx.strokeStyle = "rgba(180, 244, 255, 0.3)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
        return;
      }

      if (tile === "CRACKED") {
        const key = `${gx},${gy}`;
        const timer = crackedTimers.get(key) || 0;
        const shake = timer > 0 ? Math.sin(time * 40) * 1.5 : 0;

        ctx.fillStyle = timer > 0 ? "#7cb8d4" : "#5695b8";
        ctx.fillRect(x + shake, y + shake, s, s);
        ctx.strokeStyle = "#162c47";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 6 + shake, y + 8 + shake);
        ctx.lineTo(x + 24 + shake, y + 24 + shake);
        ctx.lineTo(x + 16 + shake, y + 42 + shake);
        ctx.moveTo(x + 24 + shake, y + 24 + shake);
        ctx.lineTo(x + 42 + shake, y + 18 + shake);
        ctx.stroke();
        return;
      }

      if (tile === "FROZEN_BARRIER") {
        ctx.fillStyle = "#1e3c5c";
        ctx.fillRect(x, y, s, s);
        const crystal = ctx.createLinearGradient(x, y, x + s, y + s);
        crystal.addColorStop(0, "#a8f5ff");
        crystal.addColorStop(1, "#38b6ff");
        ctx.fillStyle = crystal;
        ctx.beginPath();
        ctx.moveTo(x + s * 0.5, y + 4);
        ctx.lineTo(x + s - 6, y + s * 0.45);
        ctx.lineTo(x + s * 0.65, y + s - 5);
        ctx.lineTo(x + 8, y + s - 7);
        ctx.lineTo(x + 6, y + s * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        return;
      }

      // Default FLOOR (packed alpine snow-stone)
      ctx.fillStyle = (gx + gy) % 2 === 0 ? "#182b49" : "#162742";
      ctx.fillRect(x, y, s, s);
      ctx.strokeStyle = "rgba(120, 195, 240, 0.08)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
    }

    drawPlate(ctx, plate, time) {
      const cx = plate.gx * TILE_SIZE + TILE_SIZE / 2;
      const cy = plate.gy * TILE_SIZE + TILE_SIZE / 2;
      const pulse = 0.85 + 0.15 * Math.sin(time * 4);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      ctx.fillStyle = plate.active ? "rgba(92, 242, 167, 0.25)" : "rgba(92, 225, 230, 0.14)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = plate.active ? "#5cf2a7" : `rgba(92, 225, 230, ${0.7 * pulse})`;
      ctx.stroke();

      ctx.beginPath();
      ctx.rect(cx - 7, cy - 7, 14, 14);
      ctx.strokeStyle = plate.active ? "#b4ffda" : "#7ce8ff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    drawBrazier(ctx, brazier, time) {
      const cx = brazier.gx * TILE_SIZE + TILE_SIZE / 2;
      const cy = brazier.gy * TILE_SIZE + TILE_SIZE / 2;

      ctx.save();
      // Heat / melt aura
      const radius = brazier.stoked ? brazier.meltRadius : 72;
      const aura = ctx.createRadialGradient(cx, cy, 6, cx, cy, radius);
      aura.addColorStop(0, brazier.stoked ? "rgba(255, 168, 64, 0.42)" : "rgba(255, 130, 64, 0.18)");
      aura.addColorStop(1, "rgba(255, 130, 64, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Base tripod
      ctx.fillStyle = "#2f3d52";
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#8ca6c9";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Flame core
      const flameSize = brazier.stoked ? 11 + Math.sin(time * 12) * 2.5 : 6 + Math.sin(time * 6) * 1;
      ctx.fillStyle = brazier.stoked ? "#ffd166" : "#ff8c42";
      ctx.beginPath();
      ctx.arc(cx, cy, flameSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawExitPod(ctx, exit, unlocked, time) {
      const cx = exit.gx * TILE_SIZE + TILE_SIZE / 2;
      const cy = exit.gy * TILE_SIZE + TILE_SIZE / 2;

      ctx.save();
      const pulse = 1 + 0.08 * Math.sin(time * 5);
      ctx.beginPath();
      ctx.arc(cx, cy, 20 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = unlocked ? "rgba(92, 242, 167, 0.25)" : "rgba(255, 92, 124, 0.16)";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = unlocked ? "#5cf2a7" : "#ff5c7c";
      ctx.stroke();

      // Inner beacon diamond
      ctx.fillStyle = unlocked ? "#b6ffdc" : "#ff9fb2";
      ctx.beginPath();
      ctx.moveTo(cx, cy - 11);
      ctx.lineTo(cx + 11, cy);
      ctx.lineTo(cx, cy + 11);
      ctx.lineTo(cx - 11, cy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawBlock(ctx, block) {
      const x = block.x - block.size / 2;
      const y = block.y - block.size / 2;
      const s = block.size;

      ctx.save();
      const grad = ctx.createLinearGradient(x, y, x + s, y + s);
      grad.addColorStop(0, "#b8f4ff");
      grad.addColorStop(1, "#4aa8d8");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, s, s);

      ctx.strokeStyle = "#e8fbff";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);

      // Inner bevel
      ctx.strokeStyle = "rgba(15, 45, 75, 0.35)";
      ctx.strokeRect(x + 7, y + 7, s - 14, s - 14);
      ctx.restore();
    }

    drawShard(ctx, shard, time) {
      if (shard.collected) return;
      const bob = Math.sin(time * 4 + shard.x) * 3;
      ctx.save();
      ctx.translate(shard.x, shard.y + bob);
      ctx.fillStyle = "#ffbe55";
      ctx.shadowColor = "#ff9f43";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(8, 0);
      ctx.lineTo(0, 10);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawWisp(ctx, wisp, time) {
      ctx.save();
      ctx.translate(wisp.x, wisp.y);
      ctx.rotate(time * 2.4);

      ctx.fillStyle = "rgba(167, 139, 250, 0.25)";
      ctx.beginPath();
      ctx.arc(0, 0, wisp.radius + 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#c084fc";
      ctx.strokeStyle = "#f3e8ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * wisp.radius, Math.sin(a) * wisp.radius);
        ctx.lineTo(Math.cos(a + 0.4) * (wisp.radius * 0.45), Math.sin(a + 0.4) * (wisp.radius * 0.45));
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawPlayer(ctx, player, time) {
      ctx.save();
      ctx.translate(player.x, player.y);

      // Bellows nozzle pointing toward aimAngle
      ctx.save();
      ctx.rotate(player.aimAngle);
      ctx.fillStyle = "#7ce8ff";
      ctx.fillRect(8, -4, 14, 8);
      ctx.fillStyle = "#e8f6ff";
      ctx.fillRect(19, -5, 4, 10);
      ctx.restore();

      // Suit body
      ctx.fillStyle = player.hurtTimer > 0 && Math.floor(time * 20) % 2 === 0 ? "#ff6b81" : "#eaf6ff";
      ctx.beginPath();
      ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#38bdf8";
      ctx.stroke();

      // Visor
      const vx = Math.cos(player.aimAngle) * 4;
      const vy = Math.sin(player.aimAngle) * 4;
      ctx.fillStyle = "#0b1e36";
      ctx.beginPath();
      ctx.arc(vx, vy, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#5ce1e6";
      ctx.beginPath();
      ctx.arc(vx + 1.5, vy - 1.5, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  global.GlacierArt = new ArtRenderer();
  global.TILE_SIZE = TILE_SIZE;
})(window);
