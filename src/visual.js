// Cidade à noite: ondas de sinal, prédios que acendem e trânsito. Só desenha; as regras estão em regras.js.
import { Quadro, carregar, limitar, quique, sorteio, suave } from "./quadro.js";
import { alcance, chegam, distancia, linhaColuna, VAZIO } from "./regras.js";
import antena1 from "../assets/antena1.webp";
import antena2 from "../assets/antena2.webp";
import antena3 from "../assets/antena3.webp";
import caixa_dagua from "../assets/caixa_dagua.webp";
import casa from "../assets/casa.webp";
import parabolica from "../assets/parabolica.webp";
import predio_alto from "../assets/predio_alto.webp";
import predio_baixo from "../assets/predio_baixo.webp";

export const { img, pronto } = carregar({ antena1, antena2, antena3, caixa_dagua, casa, parabolica, predio_alto, predio_baixo });

const PREDIOS = ["predio_baixo", "casa", "predio_alto", "predio_baixo", "casa", "caixa_dagua", "predio_alto", "parabolica"];
const CICLO = 2.8;                          // segundos entre duas ondas da mesma antena
const SALTO = 0.17;                         // segundos para o sinal andar uma casa

export class Visual extends Quadro {
  constructor(...a) {
    super(...a);
    this.fonte = '"Sora Variable", sans-serif';
    this.nasceu = this.nivel.solucao.map(() => -9);
    this.luz = this.nivel.solucao.map(() => 0);
    this.pulso = null;
    const r = sorteio(41 + this.n);
    this.carros = Array.from({ length: this.n + 1 }, () => ({ via: 1 + Math.floor(r() * (this.n - 1)), deitado: r() > 0.5, fase: r(), vel: 0.035 + r() * 0.05, volta: r() > 0.5 }));
    this.predio = this.nivel.solucao.map(() => PREDIOS[Math.floor(r() * PREDIOS.length)]);
  }
  medir(larg, alt) {
    const n = this.n, c = Math.min((larg - 12) / n, (alt - 12) / (n + 0.34), 96);
    this.c = c; this.x0 = 6; this.y0 = 6 + c * 0.34;
    return this.dimensionar(n * c + 12, (n + 0.34) * c + 12);
  }
  casa(j) { return { x: this.x0 + (j % this.n) * this.c, y: this.y0 + Math.floor(j / this.n) * this.c, w: this.c, h: this.c }; }
  meio(j) { const r = this.casa(j); return [r.x + r.w / 2, r.y + r.h / 2]; }

  por(e) {
    super.por(e);
    e.v.forEach((x, j) => { if (x !== (this.antes?.v[j] ?? VAZIO)) this.nasceu[j] = this.t; });
    if (this.pulso && !(e.v[this.pulso.j] > 0 || this.nivel.pistas[this.pulso.j] !== undefined)) this.pulso = null;
  }
  animar(j) { this.pulso = { j, t0: this.calmo ? -99 : this.t }; }
  vitoria() { this.festa = this.t; this.pulso = null; }

  desenhar() {
    const { g, n, c, e, t } = this;
    // ruas
    g.fillStyle = "#13112e"; this.caixa(this.x0 - 4, this.y0 - 4, n * c + 8, n * c + 8, c * 0.2); g.fill();
    this.transito();
    const ocupada = new Set();
    e.v.forEach((x, j) => { if (x > 0) for (const k of linhaColuna(n, j)) ocupada.add(k); });
    for (let j = 0; j < n * n; j++) this.quadra(j, ocupada.has(j));
    this.cobertura();
    this.ondas();
    for (let j = 0; j < n * n; j++) this.conteudo(j);
    this.marcas();
    if (this.festa !== undefined) this.fogos(t - this.festa);
    this.andarParticulas();
  }

  transito() {
    const { g, n, c, t } = this;
    for (const k of this.carros) {
      const f = this.calmo ? k.fase : (k.fase + t * k.vel) % 1, d = (k.volta ? 1 - f : f) * n * c;
      const x = this.x0 + (k.deitado ? d : k.via * c), y = this.y0 + (k.deitado ? k.via * c : d);
      g.fillStyle = k.volta ? "#ff6f61" : "#ffe9b8";
      g.beginPath(); g.arc(x, y, Math.max(1.6, c * 0.028), 0, 7); g.fill();
    }
  }

  quadra(j, ocupada) {
    const { g, c, e } = this, { x, y } = this.casa(j), f = c * 0.045, pista = this.nivel.pistas[j], est = e.estados[j];
    this.luz[j] += ((est === "ok" ? 1 : 0) - this.luz[j]) * (this.calmo ? 1 : Math.min(1, this.dt * 6));
    g.fillStyle = pista !== undefined ? (est === "erro" ? "#5b2347" : "#3a3377") : e.v[j] > 0 ? "#575099" : ocupada ? "#211e4a" : "#353072";
    this.caixa(x + f, y + f, c - 2 * f, c - 2 * f, c * 0.13); g.fill();
    if (this.luz[j] > 0.02 && pista !== undefined) {
      g.globalAlpha = this.luz[j]; g.fillStyle = "#6a4a86"; g.fill(); g.globalAlpha = 1;
    }
    g.strokeStyle = "rgba(180,168,255,.14)"; g.lineWidth = 1; g.stroke();
  }

  // área coberta pela antena tocada, revelada passo a passo
  cobertura() {
    const p = this.pulso, { g, c, e, n } = this;
    if (!p || !(e.v[p.j] > 0)) return;
    for (const k of alcance(n, e.v, p.j)) {
      const a = suave((this.t - p.t0 - distancia(n, p.j, k) * SALTO) / 0.25);
      if (!a) continue;
      const { x, y } = this.casa(k), f = c * 0.045;
      g.globalAlpha = a;
      g.fillStyle = "rgba(255,126,110,.27)"; this.caixa(x + f, y + f, c - 2 * f, c - 2 * f, c * 0.13); g.fill();
      g.strokeStyle = "rgba(255,160,146,.85)"; g.lineWidth = 1.5; g.stroke();
      g.globalAlpha = 1;
    }
  }

  losango(x, y, r) { const g = this.g; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); }

  ondas() {
    if (this.calmo) return;
    const { g, c, n, e, t } = this, festa = this.festa !== undefined && t - this.festa < 4.5;
    g.save();
    this.caixa(this.x0 - 4, this.y0 - 4, n * c + 8, n * c + 8, c * 0.2); g.clip();
    g.lineJoin = "round";
    e.v.forEach((v, j) => {
      if (!(v > 0)) return;
      const [x, y] = this.meio(j), max = (v + 0.5) * c, forte = this.pulso?.j === j || festa, ciclo = festa ? 1.1 : forte ? 1.7 : CICLO;
      for (let k = 0; k < (forte ? 3 : 2); k++) {
        const f = ((t - Math.max(0, this.nasceu[j])) / ciclo + k / (forte ? 3 : 2)) % 1;
        if (t - this.nasceu[j] < f * ciclo) continue;       // a primeira onda parte do centro
        g.globalAlpha = (1 - f) * (forte ? 0.95 : 0.42);
        g.strokeStyle = forte ? "#ff9a8b" : "#a99bff"; g.lineWidth = c * (forte ? 0.05 : 0.032);
        this.losango(x, y, f * max); g.stroke();
      }
    });
    g.restore();
    g.globalAlpha = 1;
  }

  conteudo(j) {
    const { g, c, e, t, n } = this, { x, y } = this.casa(j), v = e.v[j], pista = this.nivel.pistas[j];
    this.cadeado(j, x + c * 0.18, y + c * 0.8, c * 0.2);
    const k = this.calmo ? 1 : quique((t - this.nasceu[j]) / 0.5);
    if (pista !== undefined) {
      const est = e.estados[j], q = e.sinais[j], foco = e.foco?.pistas.includes(j);
      this.sprite(img[this.predio[j]], x + c * 0.36, y + c * 0.54, c * 0.66, 0, 0.45 + 0.55 * this.luz[j]);
      if (this.luz[j] > 0.5) { g.globalAlpha = this.luz[j] * 0.35; g.fillStyle = "#ffd48a"; g.beginPath(); g.ellipse(x + c * 0.33, y + c * 0.88, c * 0.26, c * 0.06, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
      this.texto(pista, x + c * 0.74, y + c * 0.44, c * 0.46, est === "erro" ? "#ff8a7a" : est === "ok" ? "#ffe3a6" : "#fff", "#1a173c", c * 0.09, 800);
      const total = Math.max(pista, q), r = c * 0.043, passo = Math.min(c * 0.125, (c * 0.44) / Math.max(1, total));
      for (let i = 0; i < total; i++) {                     // bolinhas: sinais que já chegam
        g.beginPath(); g.arc(x + c * 0.74 + (i - (total - 1) / 2) * passo, y + c * 0.78, r, 0, 7);
        g.fillStyle = i < q ? (i >= pista ? "#ff4d3d" : "#ff8f7e") : "rgba(200,190,255,.3)"; g.fill();
      }
      if (foco) { g.strokeStyle = "#ffd23f"; g.lineWidth = 3.5; this.caixa(x + 3, y + 3, c - 6, c - 6, c * 0.12); g.stroke(); }
      return;
    }
    if (v === 0) { g.fillStyle = "#8a80d6"; g.beginPath(); g.arc(x + c / 2, y + c / 2, c * 0.07 * k, 0, 7); g.fill(); return; }
    if (v < 1) return;
    const ruim = e.repetidas.has(j), queda = this.calmo ? 0 : (1 - limitar((t - this.nasceu[j]) / 0.22)) * c * 0.7;
    if (ruim) { g.fillStyle = "rgba(230,60,50,.45)"; this.caixa(x + c * 0.045, y + c * 0.045, c * 0.91, c * 0.91, c * 0.13); g.fill(); }
    const alto = [0, 0.74, 0.96, 1.16][v] * c * Math.max(0.05, k);
    this.sprite(img["antena" + v], x + c * 0.44, y + c * 0.93 - alto / 2 - queda, alto, 0, 1, true);
    const bri = this.calmo ? 0.5 : 0.5 + 0.5 * Math.sin(t * 4 + j);
    g.globalAlpha = 0.25 + bri * 0.4; g.fillStyle = "#ff7466";
    g.beginPath(); g.arc(x + c * 0.44, y + c * 0.93 - alto * 0.955 - queda, c * (0.07 + bri * 0.03), 0, 7); g.fill(); g.globalAlpha = 1;
    const r = Math.max(9.5, c * 0.165);
    g.beginPath(); g.arc(x + c * 0.8, y + c * 0.78, r, 0, 7); g.fillStyle = ruim ? "#ff4d3d" : "#ff7466"; g.fill();
    g.strokeStyle = "#1a173c"; g.lineWidth = 2; g.stroke();
    this.texto(v, x + c * 0.8, y + c * 0.785, r * 1.3, "#1a173c", null, 0, 800);
  }

  marcas() {
    const { g, c, e, t, n } = this, contorno = (j, cor, l) => { const q = this.casa(j); g.strokeStyle = cor; g.lineWidth = l; this.caixa(q.x + 2.5, q.y + 2.5, c - 5, c - 5, c * 0.13); g.stroke(); };
    for (const j of e.foco?.casas ?? []) contorno(j, e.foco.erro ? "#ff4d3d" : `rgba(255,210,63,${this.calmo ? 1 : 0.6 + 0.4 * Math.sin(t * 5)})`, 4);
    if (e.sel >= 0) contorno(e.sel, "#fff", 3);
    const p = this.pulso;
    if (!p) return;
    if (this.nivel.pistas[p.j] !== undefined) {             // prédio tocado: mostra de onde vem cada sinal
      const [px, py] = this.meio(p.j);
      for (const a of chegam(n, e.v, p.j)) {
        const [ax, ay] = this.meio(a);
        g.strokeStyle = "rgba(255,154,139,.9)"; g.lineWidth = c * 0.045; g.lineCap = "round";
        g.setLineDash([c * 0.02, c * 0.14]); g.lineDashOffset = this.calmo ? 0 : -t * c * 1.1;
        g.beginPath(); g.moveTo(ax, ay); g.lineTo(px, py); g.stroke(); g.setLineDash([]);
      }
    } else if (e.v[p.j] > 0) {
      const v = e.v[p.j], q = this.casa(p.j);
      if (t - p.t0 > SALTO * v) this.etiqueta(`alcance ${v}`, q.x + c / 2, q.y - c * 0.2, Math.max(13, c * 0.2), "#ff7466", "#1a173c");
    }
  }

  fogos(k) {
    if (this.calmo || k > 4.2) return;
    const vez = Math.floor(k / 0.34);
    if (vez === this.vez) return;
    this.vez = vez;
    const r = sorteio(vez * 97 + 5), x = this.w * (0.12 + r() * 0.76), y = this.h * (0.1 + r() * 0.6), cor = ["#ff7466", "#ffd48a", "#b8a9ff", "#fff"][vez % 4];
    this.soltar(Array.from({ length: 22 }, (_, i) => { const a = i * 0.2856, q = this.c * (1.1 + r() * 0.9); return { x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, g: this.c * 1.1, r: this.c * 0.045, vida: 1.1, cor }; }));
  }
}
