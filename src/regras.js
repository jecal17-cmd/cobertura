// Regras puras da Cobertura: sem tela, sem estado. Usadas pelo jogo e pelos testes.
// Valores: -1 em aberto, 0 marcada como vazia, 1 a 3 antena com essa potência.
export const VAZIO = -1;

export const distancia = (n, a, b) => Math.abs(Math.floor(a / n) - Math.floor(b / n)) + Math.abs((a % n) - (b % n));
export const alcance = (n, v, j) => (v[j] > 0 ? v.map((_, k) => k).filter((k) => distancia(n, j, k) <= v[j]) : []);
export const chegam = (n, v, j) => v.map((_, k) => k).filter((k) => v[k] > 0 && distancia(n, j, k) <= v[k]);

// Número que um prédio mostraria nesta casa.
export const valorDaPista = (n, solucao, j) => chegam(n, solucao, j).length;

export function linhaColuna(n, j) {
  const r = Math.floor(j / n), c = j % n, s = [];
  for (let k = 0; k < n; k++) {
    if (k !== c) s.push(r * n + k);
    if (k !== r) s.push(k * n + c);
  }
  return s;
}

export function conferir({ n, pistas }, v) {
  const repetidas = new Set(), antenas = v.map((_, j) => j).filter((j) => v[j] > 0);
  for (const a of antenas) if (linhaColuna(n, a).some((k) => v[k] > 0)) repetidas.add(a);
  const completo = antenas.length >= n, estados = {}, sinais = {};
  for (const [j, p] of Object.entries(pistas)) {
    const q = chegam(n, v, +j).length;
    sinais[j] = q;
    estados[j] = q > p || (completo && q < p) ? "erro" : q === p ? "ok" : "aberta";
  }
  return { repetidas, estados, sinais, completo, ok: antenas.length === n && !repetidas.size && Object.values(estados).every((e) => e === "ok") };
}

// Casa com pista é prédio e nunca recebe antena; casa que já vem pronta não muda.
export const editavel = ({ pistas, dadas }, j) => pistas[j] === undefined && !dadas?.includes(j);
