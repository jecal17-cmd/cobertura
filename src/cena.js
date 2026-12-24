// O que se mexe na tela inicial da Cobertura: sinal nas torres, estrelas e um avião. Coordenadas do cenário (900 × 1600).
import { sorteio } from "./quadro.js";

const TORRES = [[188, 608, 108, 0], [744, 701, 128, 0.9], [346, 727, 58, 1.7], [632, 830, 58, 2.3], [784, 1061, 40, 0.5]];
const r = sorteio(12), ESTRELAS = Array.from({ length: 34 }, () => [r() * 900, 40 + r() * 460, 1.6 + r() * 2.2, r() * 6, 0.6 + r() * 1.6]);

export function cena(g, t) {
  for (const [x, y, tam, fase, vel] of ESTRELAS) {
    if (Math.hypot(x - 290, y - 192) < 85) continue;        // não passa por cima da lua
    g.fillStyle = `rgba(255,240,225,${0.15 + 0.75 * Math.abs(Math.sin(t * vel * 0.6 + fase))})`;
    g.beginPath(); g.arc(x, y, tam, 0, 7); g.fill();
  }
  // estrela cadente
  const c = t % 9;
  if (c < 0.9) {
    const s = c / 0.9, x = 820 - s * 420, y = 90 + s * 190, l = g.createLinearGradient(x, y, x + 120, y - 54);
    l.addColorStop(0, `rgba(255,244,230,${Math.sin(Math.PI * s)})`); l.addColorStop(1, "rgba(255,244,230,0)");
    g.strokeStyle = l; g.lineWidth = 4; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 120, y - 54); g.stroke();
  }
  // avião com luz piscando
  const a = (t * 26) % 1300 - 150, b = 470 - a * 0.05;
  g.fillStyle = "rgba(210,200,255,.75)"; g.beginPath(); g.arc(a, b, 2.6, 0, 7); g.fill();
  if (t % 1.2 < 0.18) { g.fillStyle = "rgba(255,90,80,.95)"; g.beginPath(); g.arc(a - 7, b + 1, 4.5, 0, 7); g.fill(); }
  // cada torre solta ondas
  for (const [x, y, alc, fase] of TORRES) {
    const pisca = 0.5 + 0.5 * Math.sin(t * 3 + fase * 3);
    const h = g.createRadialGradient(x, y, 1, x, y, alc * 0.32);
    h.addColorStop(0, `rgba(255,120,104,${0.45 + pisca * 0.5})`); h.addColorStop(1, "rgba(255,120,104,0)");
    g.fillStyle = h; g.beginPath(); g.arc(x, y, alc * 0.32, 0, 7); g.fill();
    for (let k = 0; k < 3; k++) {
      const s = (t * 0.34 + k / 3 + fase) % 1;
      g.strokeStyle = `rgba(255,154,139,${0.85 * (1 - s) * Math.min(1, s * 6)})`; g.lineWidth = 2 + alc * 0.022;
      for (const lado of [0, Math.PI]) { g.beginPath(); g.arc(x, y, alc * (0.2 + s), lado - 0.95, lado + 0.95); g.stroke(); }
    }
  }
}
