// Resolve como uma pessoa começando: olha um prédio por vez e pergunta quais linhas ainda podem mandar sinal até ele.
// Se este resolvedor chega ao fim, ninguém precisa imaginar a cidade inteira para avançar.
import { chegam, conferir, distancia } from "../src/regras.js";

export const CAPITULOS_SUAVES = 7;                          // último nível de "um prédio por vez" (Bairro)
export const FOLGA = [1, 1, 1, 1];                          // prédios a mais nos primeiros níveis
export const pistaDe = ({ n, solucao }, j) => (solucao[j] > 0 ? undefined : chegam(n, solucao, j).length);
export const simpatia = (p) => (p === 0 ? 9 : p === 1 ? 5 : -p);   // prédio 0 é o mais fácil de ler

export function resolver({ n, pistas }) {
  // opções de cada linha: em que casa fica a antena e com que potência
  let op = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => r * n + c).filter((j) => pistas[j] === undefined).flatMap((j) => [1, 2, 3].map((v) => [j, v])));
  const usou = new Map(), dicas = [], feitas = new Set();
  let passos = 0;
  const ps = Object.entries(pistas).map(([j, p]) => [+j, p]).sort((x, y) => simpatia(y[1]) - simpatia(x[1]));
  const chega = ([j, v], k) => distancia(n, j, k) <= v;

  const tirar = (r, vale, pista) => {
    const fica = op[r].filter(vale);
    if (fica.length === op[r].length) return false;
    for (const [j] of op[r]) if (pista !== undefined) usou.set(j, (usou.get(j) ?? new Set()).add(pista));
    op[r] = fica;
    return true;
  };
  function linhas() {                                       // uma antena por linha e por coluna
    let mudou = true;
    while (mudou) {
      mudou = false;
      const cols = op.map((o) => new Set(o.map(([j]) => j % n)));
      for (let r = 0; r < n; r++) {
        if (cols[r].size === 1) { const [c] = cols[r]; for (let q = 0; q < n; q++) if (q !== r && tirar(q, ([j]) => j % n !== c)) mudou = true; }
      }
      for (let c = 0; c < n; c++) {
        const quais = op.map((o, r) => r).filter((r) => op[r].some(([j]) => j % n === c));
        if (quais.length === 1 && tirar(quais[0], ([j]) => j % n === c)) mudou = true;
      }
    }
    op.forEach((o) => { if (o.length === 1 && !feitas.has(o[0][0])) { feitas.add(o[0][0]); dicas.push([o[0][0], [...(usou.get(o[0][0]) ?? [])].sort((a, b) => a - b)]); } });
  }
  function aplicar(k, p) {                                  // linhas que certamente chegam, que podem chegar e que não chegam
    const certas = op.map((o) => o.every((x) => chega(x, k))), podem = op.map((o) => o.some((x) => chega(x, k)));
    const min = certas.filter(Boolean).length, max = podem.filter(Boolean).length;
    let mudou = false;
    for (let r = 0; r < n; r++) if (podem[r] && !certas[r]) {
      if (p === min && tirar(r, (x) => !chega(x, k), k)) mudou = true;
      else if (p === max && tirar(r, (x) => chega(x, k), k)) mudou = true;
    }
    return mudou;
  }

  linhas();
  for (let i = 0; i < ps.length; i++) if (aplicar(...ps[i])) { passos++; linhas(); i = -1; }
  const falta = op.reduce((s, o) => s + o.length - 1, 0);
  if (!falta) {
    const v = Array(n * n).fill(0);
    op.forEach(([[j, x]]) => { v[j] = x; });
    if (!conferir({ n, pistas }, v).ok) throw new Error("chegou a uma solução errada");
  }
  return { falta, passos, dicas };
}
