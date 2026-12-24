// Aulas do tutorial: tabuleiros e falas. Não importa nada, para os testes lerem direto.
//
// Cada aula: id, nome, resumo, `antes` (0 = básica, antes da primeira partida; N = aparece antes do nível N + 1),
// `nivel` (n, pistas, solucao, dicas), `v` (como o tabuleiro começa, -1 é vazio) e `passos`. Tipos de passo:
//   toque: casa                    a pessoa toca na casa marcada (com `procure`, ela precisa achar a casa sozinha)
//   ponha: [casa, valor]           escolhe o valor da casa; `erros` explica cada engano, com um `exemplo` de tabuleiro se ajudar
//   conta: [casa, opções, certa]   prevê um número
//   anote: [casa, valores]         escreve anotações
//   marque: { casas, valor }       marca várias casas com o mesmo valor
//   leia: true                     só lê; `casas` e `pistas` ficam em destaque
//   livre: true                    termina o tabuleiro sozinha, com o botão "Me ajude"
// Em qualquer passo: `fala`, `certo` (o que dizer depois), `errado`, `pistas` em destaque, `so` (pistas visíveis),
// `v` (troca o tabuleiro), `casas` (outras casas em destaque), `depois` (casas que aparecem após o acerto),
// `anima` (casa animada após o acerto, -1 para nenhuma; o normal é a casa preenchida), `mostra` (casa animada
// depois da festa de um tabuleiro livre) e `cruza` (nenhuma pista sozinha decide: os testes conferem).
export const AULAS = [
  {
    id: "sinal", antes: 0, nome: "O sinal", resumo: "Até onde cada potência chega",
    nivel: { n: 4, pistas: { 11: 1 }, solucao: [0, 0, 0, 1, 0, 2, 0, 0, 3, 0, 0, 0, 0, 0, 1, 0] },
    v: [-1, -1, -1, -1, -1, 2, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1],
    passos: [
      { fala: "Toque na antena para ver até onde o sinal dela vai.", toque: 5, tempo: 1100,
        certo: "Potência 2: o sinal anda até 2 passos. Não vale andar na diagonal." },
      { fala: "Este prédio quer o sinal de 1 antena. Conte os passos até ele: que potência vai aqui?", ponha: [8, 3], pistas: [11],
        v: [-1, -1, -1, 1, -1, 2, -1, -1, -1, -1, -1, -1, -1, -1, 1, -1],
        erros: { 1: "Potência 1 só chega às casas coladas.", 2: "Faltou 1 passo para chegar ao prédio." },
        errado: "Aqui vai uma antena. Falta a potência.", certo: "3 passos, potência 3. O prédio acendeu." },
    ],
  },
  {
    id: "linhas", antes: 0, nome: "Uma por linha", resumo: "E uma por coluna também",
    nivel: { n: 3, pistas: { 8: 1 }, solucao: [0, 1, 0, 0, 0, 1, 1, 0, 0] },
    v: [-1, 1, -1, -1, -1, 1, -1, -1, -1],
    passos: [
      { fala: "Cada linha e cada coluna tem uma antena só. As casas escuras já não podem. Onde fica a última?", toque: 6, procure: true,
        errado: "Nessa linha ou coluna já existe uma antena.", certo: "Linha livre e coluna livre: é aqui." },
      { fala: "O prédio quer 1 antena e já recebe a de cima. Que potência não chega até ele?", ponha: [6, 1], pistas: [8],
        errado: "O sinal chegaria ao prédio, e ele ficaria com 2.", certo: "O número é exato: nem mais, nem menos." },
    ],
  },
  {
    id: "zero", antes: 0, nome: "Prédio 0", resumo: "O melhor lugar para começar",
    nivel: { n: 4, pistas: { 0: 0, 5: 0 }, solucao: [0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0], dicas: [[13, [5]], [2, [0]], [8, [0]]] },
    v: [-1, 0, -1, -1, 0, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1],
    passos: [
      { fala: "Nenhuma antena chega ao prédio 0, então não há antena colada nele. Marque as duas casas com o ponto.", marque: { casas: [6, 9], valor: 0 }, pistas: [5],
        errado: "Use o ponto, nas casas marcadas.", certo: "O ponto é um lembrete seu: aqui não há antena." },
      { fala: "Olhe a segunda linha. Onde a antena dela ainda cabe?", toque: 7, procure: true, errado: "Procure na segunda linha uma casa sem ponto.", certo: "Só sobrou esta." },
      { fala: "Que potência ela tem, se o sinal não pode chegar ao prédio 0?", ponha: [7, 1], pistas: [5],
        errado: "O prédio está a 2 passos. Esse sinal chegaria lá.", certo: "Potência 1: para um passo antes." },
      { fala: "Faltam três antenas. Use os dois prédios 0 e a regra da linha e da coluna.", livre: true, certo: "Cidade resolvida com dois prédios." },
    ],
  },
  {
    id: "vez", antes: 0, nome: "Sua vez", resumo: "Uma cidade pequena, sem ajuda",
    nivel: { n: 4, pistas: { 1: 2, 2: 0, 3: 1, 7: 1, 11: 2 }, solucao: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 3], dicas: [[0, [2]], [5, [2]], [10, [2]], [15, [3]]] },
    v: Array(16).fill(-1),
    passos: [
      { fala: "Agora é com você. Comece pelo prédio 0 e veja onde cabe a antena da primeira linha.", livre: true, certo: "Você já sabe jogar. Agora, a cidade de verdade." },
    ],
  },
  {
    id: "cruzar", antes: 8, nome: "Cruzar dois prédios", resumo: "Quando um sozinho não decide",
    nivel: { n: 4, pistas: { 2: 1, 6: 3 }, solucao: [0, 2, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 2, 0] },
    v: [-1, 2, -1, -1, -1, -1, -1, 1, 1, -1, -1, -1, -1, -1, -1, -1],
    passos: [
      { fala: "O prédio 3 já recebe duas antenas e quer mais uma. Ele está a 2 passos da casa marcada: potência 2 ou 3.", leia: true, casas: [14], pistas: [6] },
      { fala: "O prédio 1 já tem a antena dele e está a 3 passos. Que potência serve para os dois?", ponha: [14, 2], pistas: [2, 6], cruza: true,
        erros: { 1: "Com 1, o prédio 3 fica sem a terceira antena.", 3: "Com 3, o sinal chega também ao prédio 1." },
        errado: "Aqui vai uma antena. Falta a potência.", certo: "Um prédio disse o mínimo. O outro, o máximo." },
    ],
  },
];
