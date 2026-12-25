// Medida de cada nível: a ajuda diminui e o raciocínio cresce, um passo por vez.
//   dadas     casas prontas no começo
//   teto      raciocínio mais difícil permitido: 1 linha e coluna, 2 olhar um prédio, 3 cruzar dois
//             prédios ou marcar com o ponto, 4 juntar vários
//   treina    raciocínio que o nível precisa exigir (0: nenhum em especial)
//   comPista  parte mínima das jogadas que depende de pista, para não virar só "não repita"
//   largura, aperto, folga    em até `aperto` momentos pode haver menos de `largura` casas decidíveis; para isso
//                             entram até `folga` pistas a mais
//   pistas, alta              acima disso, há pistas demais ou pistas altas demais
import { valorDaPista } from "../src/regras.js";

export const pistaDe = ({ n, solucao }, j) => (solucao[j] > 0 ? undefined : valorDaPista(n, solucao, j));
export const simpatia = (p) => (p === 0 ? 9 : p === 1 ? 5 : -p);   // prédio 0 é o mais fácil de ler
export const podeDar = (nivel, j) => nivel.solucao[j] > 0;

const DADAS = [0, 0, 1, 1, 1, 0, 1, 0,  1, 1, 1, 0, 0, 0, 0, 0,  2, 1, 1, 1, 0, 0, 0, 0];
const TETO = [2, 2, 2, 2, 2, 2, 3, 3,  3, 3, 3, 3, 4, 4, 4, 4,  3, 3, 4, 4, 4, 4, 4, 4];
const base = (n) => ({ pistas: { 4: 7, 5: 10, 6: 13 }[n], alta: 3 });
export const TENTATIVAS = (n) => ({ 4: 300, 5: 200, 6: 120 })[n];
export const planoNivel = (i) => ({
  ...base(i < 2 ? 4 : i < 16 ? 5 : 6), dadas: DADAS[i], teto: TETO[i], treina: TETO[i] > 2 ? TETO[i] : 0, comPista: 0.7,
  largura: 2, aperto: [0, 0, 0, 1, 1, 1, 2, 2][i % 8], folga: 2,
});
export const planoDiario = ({ n }) => ({ ...base(n), dadas: n === 6 ? 1 : 0, teto: 4, treina: 4, comPista: 0.7, largura: 2, aperto: 2, folga: 2 });

// Para tools/gerar_enigmas.mjs: nota máxima de um enigma (0 é o plano à risca) e como sortear uma solução.
export const LIMITE = 0;
export const novaSolucao = (n, { sorte, embaralha }) => {
  const v = Array(n * n).fill(0);
  embaralha([...Array(n).keys()]).forEach((coluna, linha) => { v[linha * n + coluna] = 1 + Math.floor(sorte() * 3); });
  return v;
};
