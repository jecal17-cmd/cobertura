// Lógica que dá para ver no tabuleiro: diz por que cada opção não serve e quais jogadas já se explicam.
// Nunca supõe uma antena para testar o que acontece depois. O jogo usa para as dicas; os testes, para provar
// que nenhum nível exige chute. Sem tela.
import { faixa } from "./deducao.js";
import { distancia, VAZIO } from "./regras.js";

const POTENCIAS = [1, 2, 3];
const unicos = (l) => [...new Set(l.filter((k) => k !== undefined))];

// Por que uma antena de potência `x` não pode ficar em `j`? Devolve { texto, obvio?, pista? } ou null.
function criarMotivo(nivel, v) {
  const { n, pistas } = nivel, predios = Object.entries(pistas).map(([k, p]) => [+k, p]);
  const lin = (j) => Math.floor(j / n), col = (j) => j % n, antenas = v.map((_, j) => j).filter((j) => v[j] > 0);
  const linhas = new Set(antenas.map(lin)), colunas = new Set(antenas.map(col));
  const recebe = new Map(predios.map(([k]) => [k, antenas.filter((a) => distancia(n, a, k) <= v[a]).length]));
  const cheio = (p) => (p === 0 ? "o sinal chegaria ao prédio 0" : p === 1 ? "o prédio 1 já tem a antena dele" : `o prédio ${p} já tem as ${p} antenas dele`);

  // O que se vê de cara: prédio, linha ou coluna ocupada, ponto, ou sinal que passaria da conta.
  function direto(j, x) {
    if (pistas[j] !== undefined) return { texto: "é um prédio", curto: "prédio", obvio: true };
    if (linhas.has(lin(j))) return { texto: "a linha já tem antena", curto: "antena na mesma linha", obvio: true };
    if (colunas.has(col(j))) return { texto: "a coluna já tem antena", curto: "antena na mesma coluna", obvio: true };
    if (v[j] === 0) return { texto: "está com o ponto", curto: "ponto", obvio: true };
    for (const [k, p] of predios) if (distancia(n, j, k) <= x && recebe.get(k) + 1 > p) return { pista: k, texto: cheio(p) };
    return null;
  }
  const opcoes = v.map((_, j) => POTENCIAS.filter((x) => !direto(j, x)));
  // Das linhas (e das colunas) que ainda esperam antena, fora a da casa j: quantas podem e quantas com certeza mandam sinal ao prédio.
  const guarda = new Map();
  function esperam(k, j) {
    const chave = k * 64 + j;
    if (!guarda.has(chave)) guarda.set(chave, contar(k, j));
    return guarda.get(chave);
  }
  function contar(k, j) {
    const conta = [true, false].map((deitada) => {
      let podem = 0, certas = 0;
      for (let i = 0; i < n; i++) {
        if ((deitada ? linhas : colunas).has(i) || i === (deitada ? lin(j) : col(j))) continue;
        let sim = 0, nao = 0;
        for (let q = 0; q < n; q++) {
          if (q === (deitada ? col(j) : lin(j))) continue;
          const casa = deitada ? i * n + q : q * n + i, d = distancia(n, casa, k);
          for (const x of opcoes[casa]) if (d <= x) sim++; else nao++;
        }
        if (sim) podem++;
        if (sim && !nao) certas++;
      }
      return { podem, certas };
    });
    return { podem: Math.min(conta[0].podem, conta[1].podem), certas: Math.max(conta[0].certas, conta[1].certas) };
  }
  const motivo = (j, x) => {
    const d = direto(j, x);
    if (d) return d;
    for (const [k, p] of predios) {
      const chega = distancia(n, j, k) <= x, ja = recebe.get(k) + (chega ? 1 : 0), { podem, certas } = esperam(k, j);
      if (ja + podem < p) return { pista: k, texto: chega ? `faltaria antena para o prédio ${p}` : `o prédio ${p} precisa do sinal desta antena` };
      if (ja + certas > p) return { pista: k, dupla: true, texto: `o prédio ${p} ficaria com sinal demais, contando as antenas que ainda faltam` };
    }
    return null;
  };
  motivo.opcoes = opcoes;                                   // potências que não caem de cara, casa por casa
  return motivo;
}

export function jogadas(nivel, v) {
  const { n, pistas } = nivel, motivo = criarMotivo(nivel, v), saida = [];
  const guarda = new Map(), por = (j, x) => { const c = j * 4 + x; if (!guarda.has(c)) guarda.set(c, motivo(j, x)); return guarda.get(c); };
  const serve = (j) => POTENCIAS.filter((x) => !por(j, x));
  for (let k = 0; k < 2 * n; k++) {
    const linha = k < n, i = linha ? k : k - n, casas = faixa(n, linha, i);
    if (casas.some((j) => v[j] > 0)) continue;
    const cabe = casas.filter((j) => serve(j).length);
    if (cabe.length !== 1) continue;
    const j = cabe[0], xs = serve(j);
    const outras = casas.filter((q) => q !== j).map((casa) => { const ms = POTENCIAS.map((x) => por(casa, x)); return { casa, ...(ms.find((m) => m.obvio) ?? ms.find((m) => !m.dupla) ?? ms[0]) }; });
    const fora = POTENCIAS.filter((x) => !xs.includes(x)).map((valor) => ({ valor, ...por(j, valor) }));
    const base = { casa: j, faixa: { linha, numero: i + 1, casas }, outras };
    if (xs.length === 1) {
      const usadas = unicos([...outras, ...fora].map((m) => m.pista)), escondidas = outras.filter((m) => !m.obvio).length;
      const dupla = [...outras, ...fora].some((m) => m.dupla);
      saida.push({ ...base, tecnica: dupla || usadas.length > 2 ? 4 : usadas.length === 2 && escondidas ? 3 : escondidas ? 2 : 1, peso: usadas.length * 4 + escondidas, valor: xs[0], pistas: usadas, fora });
    } else {                                                // sabe-se a casa, ainda não a potência: a outra faixa dela fica fechada
      const cruz = faixa(n, !linha, linha ? j % n : Math.floor(j / n)).filter((q) => q !== j && motivo.opcoes[q].length);
      if (cruz.length) saida.push({ ...base, tecnica: 3, peso: 20 + cruz.length, marcar: cruz, valor: 0, pistas: unicos(outras.map((m) => m.pista)), fora: [] });
    }
  }
  // último recurso da dica (5): descartar uma casa onde nenhuma potência serve. Nenhum nível depende disso
  v.forEach((_, j) => {
    if (!motivo.opcoes[j].length || serve(j).length) return;
    const fora = POTENCIAS.map((valor) => ({ valor, ...por(j, valor) })), usadas = unicos(fora.map((m) => m.pista));
    saida.push({ tecnica: 5, peso: usadas.length, casa: j, marcar: [j], valor: 0, pistas: usadas, fora });
  });
  return saida;
}
export const motivos = criarMotivo;
export const dispensa = (x) => x === 0;
