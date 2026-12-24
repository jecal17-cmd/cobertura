import assert from "node:assert/strict";
import { test } from "node:test";
import { AULAS } from "../src/aulas.js";
import { NIVEIS } from "../src/niveis.js";
import { maisSimples } from "../src/deducao.js";
import * as logica from "../src/logica.js";
import { chegam, conferir } from "../src/regras.js";

const contarPasso = (nivel, v, j) => chegam(nivel.n, v, j).length;

// Todas as cidades que obedecem às regras e às pistas do nível: uma antena por linha, em colunas diferentes.
function todas(nivel) {
  const { n } = nivel, v = Array(n * n).fill(0), saida = [];
  (function rec(r, usadas) {
    if (r === n) { if (conferir(nivel, v).ok) saida.push([...v]); return; }
    for (let c = 0; c < n; c++) {
      const j = r * n + c;
      if (usadas.includes(c) || nivel.pistas[j] !== undefined) continue;
      for (const x of [1, 2, 3]) { v[j] = x; rec(r + 1, [...usadas, c]); }
      v[j] = 0;
    }
  })(0, []);
  return saida;
}

const sujeito = (v, s) => v.every((x, j) => x === -1 || s[j] === x);
const opcoes = (nivel, v, j) => new Set(todas(nivel).filter((s) => sujeito(v, s)).map((s) => s[j]));

// Refaz cada aula como o jogo faz e devolve o tabuleiro antes de cada passo.
function* passos(aula) {
  let v = [...aula.v];
  for (const p of aula.passos) {
    if (p.v) v = [...p.v];
    yield [p, [...v], `${aula.id}: ${p.fala}`];
    if (p.ponha) v[p.ponha[0]] = p.ponha[1];
    if (p.marque) for (const j of p.marque.casas) v[j] = p.marque.valor;
    for (const [j, x] of Object.entries(p.depois ?? {})) v[j] = x;
    if (p.livre) v = [...aula.nivel.solucao];
  }
}

test("cada aula começa num tabuleiro possível e com solução certa", () => {
  for (const aula of AULAS) {
    assert.ok(conferir(aula.nivel, aula.nivel.solucao).ok, aula.id);
    for (const [, v, nome] of passos(aula)) assert.ok(sujeito(v, aula.nivel.solucao), nome);
  }
});

test("tudo que o tutorial pede sai por dedução", () => {
  for (const aula of AULAS) for (const [p, v, nome] of passos(aula)) {
    if (p.ponha) {
      // vale o que está à vista: só as pistas mostradas naquele passo
      const visiveis = { ...aula.nivel, pistas: p.so ? Object.fromEntries(p.so.map((j) => [j, aula.nivel.pistas[j]])) : aula.nivel.pistas };
      assert.deepEqual([...opcoes(visiveis, v, p.ponha[0])], [p.ponha[1]], nome);
      for (const e of Object.keys(p.erros ?? {})) assert.notEqual(+e, p.ponha[1], nome);
    }
    if (p.livre) assert.equal(todas(aula.nivel).filter((s) => sujeito(v, s)).length, 1, nome);
    if (p.cruza) for (const k of p.pistas) assert.ok(opcoes({ ...aula.nivel, pistas: { [k]: aula.nivel.pistas[k] } }, v, p.ponha[0]).size > 1, nome + " devia precisar das duas pistas");
    if (p.anote) {
      const [casa, quais] = p.anote, visiveis = { ...aula.nivel, pistas: Object.fromEntries(p.so.map((j) => [j, aula.nivel.pistas[j]])) };
      assert.deepEqual([...opcoes(visiveis, v, casa)].sort(), quais, nome);
    }
    if (p.conta) assert.equal(contarPasso(aula.nivel, v, p.conta[0]), p.conta[2], nome);
    for (const j of p.pistas ?? []) assert.ok(aula.nivel.pistas[j] !== undefined, nome);
    assert.ok(p.fala.length <= 125 && (p.certo ?? "").length <= 125, nome + " é longa demais para a tela de 360 px");
  }
});

test("as aulas têm nomes próprios e entram antes de níveis que existem", () => {
  assert.equal(new Set(AULAS.map((a) => a.id)).size, AULAS.length);
  for (const a of AULAS) assert.ok(a.antes >= 0 && a.antes < NIVEIS.length, a.id);
});

test("a ajuda do tutorial consegue explicar cada aula até o fim", () => {
  for (const aula of AULAS) for (const [p, inicio, nome] of passos(aula)) if (p.livre) {
    const v = [...inicio];
    for (let o; (o = maisSimples(logica.jogadas(aula.nivel, v))); ) for (const j of o.marcar ?? [o.casa]) v[j] = o.valor;
    aula.nivel.solucao.forEach((x, j) => assert.ok(v[j] === x || logica.dispensa(x), nome));
  }
});
