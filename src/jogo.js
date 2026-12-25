// Liga as peças da Cobertura: níveis, regras, visual, textos e sons.
import { AULAS } from "./aulas.js";
import { iniciar } from "./base.js";
import { cena } from "./cena.js";
import { ENIGMAS } from "./enigmas.js";
import * as logica from "./logica.js";
import { NIVEIS, DIARIOS } from "./niveis.js";
import * as regras from "./regras.js";
import { Visual, img, pronto } from "./visual.js";

const fontes = Promise.all(["800 30px 'Sora Variable'", "700 30px 'Unbounded'"].map((f) => document.fonts.load(f))).catch(() => {});
const plural = (q, um, varios) => (q === 1 ? um : varios.replace("#", q));

iniciar({
  id: "cobertura",
  NIVEIS, ENIGMAS, DIARIOS, AULAS, regras, logica, Visual, cena,
  pronto: Promise.all([pronto, fontes]),
  anota: false,
  soPositivas: true,
  capitulos: [
    { nome: "Bairro", de: 0, ate: 7, texto: "Poucas antenas. Um prédio por vez resolve." },
    { nome: "Centro", de: 8, ate: 15, texto: "Às vezes um prédio só não basta: cruze o sinal de dois." },
    { nome: "Metrópole", de: 16, ate: 23, texto: "Seis antenas na cidade. Sempre há uma linha que dá para decidir." },
  ],
  licoes: {
    0: "Comece pela casa em destaque. Se travar, toque em Dica: ela mostra o porquê.",
    1: "Número alto quer dizer várias antenas por perto. Linha e coluna já usadas ficam escuras.",
    2: "A antena com cadeado já vem pronta. Toque num prédio para ver de onde vem cada sinal.",
    7: "Já sabe a casa, mas não a potência? Marque com o ponto o resto da linha e da coluna dela.",
    8: "Daqui em diante, compare dois prédios vizinhos: a diferença entre eles é a pista.",
    16: "Tabuleiro maior, seis antenas. Uma de potência 3 pode alcançar mais da metade da cidade.",
  },
  textos: {
    comeco: "Toque numa quadra e escolha a potência da antena.",
    repetida: "Duas antenas na mesma linha ou coluna.",
    fixa: "Aqui é um prédio: não cabe antena.",
    fim: "Cidade inteira com sinal.",
  },
  teclas: () => [
    { v: 0, nome: "Marcar como vazia", html: '<span class="ponto"></span>' },
    ...[1, 2, 3].map((v) => ({ v, nome: `Antena de potência ${v}`, html: `<span class="ant"><img src="${img["antena" + v].src}" alt=""><b>${v}</b></span>` })),
  ],
  atalho: (tecla) => (tecla >= "0" && tecla <= "3" ? +tecla : undefined),
  palavras: { pista: "o prédio", pistas: "os prédios", peca: () => "a antena" },
  pistaTexto: (p) => String(p),
  valorTexto: (v) => (v === 0 ? "marcada como vazia" : `antena de potência ${v}`),
  lerCasa(nivel, v, j) {
    const p = nivel.pistas[j];
    if (p === undefined) return v[j] === regras.VAZIO ? "Que sinal sobraria ou faltaria nos prédios se a antena ficasse aqui?" : "";
    const q = regras.chegam(nivel.n, v, j).length;
    return `${p === 0 ? "Nenhuma antena chega" : plural(p, "Uma antena chega", "# antenas chegam")} neste prédio. Por enquanto: ${q}.`;
  },
  sons: {
    colocar: (v) => (v > 0 ? [[150, 0, 0.12, 0.16, "triangle", 90], ...Array.from({ length: v }, (_, i) => [620 + i * 160, 0.12 + i * 0.13, 0.14, 0.09, "sine"])] : [[420, 0, 0.05, 0.06, "triangle"]]),
    apagar: () => [[320, 0, 0.14, 0.09, "triangle", 140]],
    tocar: (v) => (v > 0 ? Array.from({ length: v }, (_, i) => [620 + i * 160, i * 0.13, 0.13, 0.07, "sine"]) : [[380, 0, 0.04, 0.05, "triangle"]]),
    dica: () => [[660, 0, 0.14, 0.09], [990, 0.1, 0.2, 0.08]],
    vitoria: () => [440, 554, 659, 880, 1109, 1319].map((f, i) => [f, i * 0.11, 0.5, 0.1, "triangle"]),
  },
  demo: {
    nivel: { n: 4, pistas: { 5: 2, 11: 0, 14: 1 }, solucao: Array(16).fill(0) },
    v: [-1, 1, -1, -1, -1, -1, -1, -1, 2, -1, -1, -1, -1, -1, -1, -1],
    casas: [8, 1, 5, 11],
    tempo: 3.4,
    falas: [
      "Potência 2: o sinal anda até dois passos.",
      "Potência 1: só chega nas casas coladas.",
      "Duas antenas chegam neste prédio, por isso o 2.",
      "Neste não chega nenhuma: 0.",
    ],
  },
});
