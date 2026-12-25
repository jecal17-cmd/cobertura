import assert from "node:assert/strict";
import { test } from "node:test";
import { ler } from "../src/acervo.js";
import { ENIGMAS } from "../src/enigmas.js";
import { DIARIOS, NIVEIS } from "../src/niveis.js";
import { alcance, conferir, distancia } from "../src/regras.js";

// Conta soluções (para em 2) pondo uma antena por linha, em toda coluna livre e toda potência.
function contar({ n, pistas, dadas, solucao }) {
  const pronta = (r) => dadas.find((j) => Math.floor(j / n) === r);
  const ps = Object.entries(pistas).map(([j, p]) => [+j, p]), soma = ps.map(() => 0), usadas = new Set();
  let achou = 0;
  (function rec(r) {
    if (achou > 1) return;
    if (r === n) { if (ps.every(([, p], i) => soma[i] === p)) achou++; return; }
    for (let c = 0; c < n; c++) {
      const j = r * n + c;
      if (usadas.has(c) || pistas[j] !== undefined || (pronta(r) ?? j) !== j) continue;
      usadas.add(c);
      for (let pot = 1; pot <= 3; pot++) {
        if (pronta(r) === j && pot !== solucao[j]) continue;
        const pega = ps.map(([k]) => (distancia(n, j, k) <= pot ? 1 : 0));
        pega.forEach((x, i) => { soma[i] += x; });
        if (ps.every(([, p], i) => soma[i] <= p && soma[i] + (n - 1 - r) >= p)) rec(r + 1);
        pega.forEach((x, i) => { soma[i] -= x; });
      }
      usadas.delete(c);
    }
  })(0);
  return achou;
}

test("o alcance conta passos, sem diagonal", () => {
  const v = Array(9).fill(-1); v[4] = 1;
  assert.deepEqual(alcance(3, v, 4), [1, 3, 4, 5, 7]);
});

test("duas antenas na mesma linha são apontadas", () => {
  const v = Array(9).fill(-1); v[0] = 1; v[2] = 2;
  assert.deepEqual([...conferir({ n: 3, pistas: {} }, v).repetidas], [0, 2]);
});

// Enigmas depois da trilha: um a cada 25 (todos, com TUDO=1). As outras provas deles estão em enigmas.test.mjs.
const ENIGMA = ENIGMAS.flatMap(({ n, casas }, c) => casas.match(new RegExp(`.{${n * n}}`, "g")).map((t, q) => [`capítulo ${c + 1}, enigma ${q + 9}`, t, n])).filter((_, q) => process.env.TUDO || q % 25 === 7).map(([nome, t, n]) => [nome, ler(n, t)]);
const TODOS = [...NIVEIS.map((v, i) => [`nível ${i + 1}`, v]), ...DIARIOS.map((v, i) => [`diário ${i + 1}`, v]), ...ENIGMA];

test("toda solução gravada passa nas regras", () => {
  for (const [nome, nivel] of TODOS) assert.ok(conferir(nivel, nivel.solucao).ok, nome);
});

test("cada nível tem uma única solução (busca independente do gerador)", () => {
  for (const [nome, nivel] of TODOS) assert.equal(contar(nivel), 1, nome);
});

test("nenhum nível se repete", () => {
  assert.equal(new Set(TODOS.map(([, v]) => JSON.stringify([v.pistas, v.solucao]))).size, TODOS.length);
});
