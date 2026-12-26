# Cobertura

Ache as antenas pelo sinal que chega em cada prédio.

Protótipo jogável de um quebra-cabeça de lógica da Bentevi Apps. Regra fixa, dedução pura, sem chute: todo tabuleiro tem uma única solução.

![Tela inicial, tutorial e partida](docs/telas/telas.png)

![Animação do jogo](docs/telas/animacao.gif)

## Como se joga

1. Há exatamente uma antena em cada linha e em cada coluna.
2. Cada antena tem potência 1, 2 ou 3: é o alcance em passos, sem andar na diagonal.
3. O número no prédio diz quantas antenas chegam até ele. Prédio nunca tem antena.

O protótipo tem 3000 enigmas, mil em cada uma das 3 dificuldades (4×4 a 6×6), e 60 desafios do dia. Os 8 primeiros de cada dificuldade formam a trilha que ensina; depois dela, a pessoa escolhe subir ou ficar. Nenhum enigma exige chute. A dica mostra onde olhar, explica por que cada opção cai e só então preenche. Há também desfazer, som e salvamento automático no aparelho.

Na primeira partida, o jogo ensina jogando: 4 aulas básicas e 1 mais adiante (cruzar dois prédios). Dá para pular, e o botão **Como jogar** reabre qualquer aula.

O jogo abre com a vinheta da Bentevi Apps, a mesma dos outros apps da casa: inteira na primeira abertura do dia, curta nas outras; um toque pula. A música é própria (piano elétrico, baixo e sino) e traz o som do lugar: noite na cidade, com grilos e um carro que passa. Os volumes ficam em **Ajustes**, e **Mais jogos** mostra os outros jogos da casa.

## Jogar agora

**No Android:** baixe [cobertura.apk](https://github.com/jecal17-cmd/cobertura/raw/apk/cobertura.apk) pelo celular e abra. Detalhes em [docs/android.md](docs/android.md).

**No computador:** baixe `dist/index.html` e abra com dois cliques. É um arquivo só, com imagens e fontes dentro, e funciona sem internet.

## Mexer no código

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo.

```bash
npm install
npm run dev      # abre em http://localhost:8000 e remonta a cada mudança; recarregue a página
npm run build    # gera dist/index.html
npm test         # confere regras, solução única, tutorial e que nenhum nível exige chute
```

## Onde fica cada coisa

```
index.html             estrutura das telas
src/
  android.js           extras do app Android
  jogo.js              ponto de partida: capítulos, lições, teclas, sons, demonstração
  textos.js            nome, chamada e regras exibidas
  aulas.js             tutorial: tabuleiros e falas de cada aula
  cena.js              o que se mexe na tela inicial
  tema.css             cores e fontes
  regras.js            as regras do jogo, sem nada de tela
  visual.js            desenho e animação do tabuleiro (canvas)
  niveis.js            trilha e desafios do dia, gerados; não edite à mão
  enigmas.js           os outros enigmas de cada dificuldade, gerados; não edite à mão
  acervo.js            endereço de cada enigma e leitura do formato compacto
  base.js              telas, partida, desfazer, salvamento
  tutorial.js          conduz as aulas
  logica.js            por que cada opção não serve: a dica e a prova de que não há chute
  deducao.js           parte comum da lógica
  tabuleiro.js         casas, teclas e escolha da dica, usados pela partida e pelo tutorial
  abertura.js          liga a cena ao cenário da tela inicial
  vinheta.js           abertura Bentevi Apps (vinheta-motor.js é o motor de todos os apps da casa)
  jogos.js             painel "Mais jogos"
  som.js               toques, música com som ambiente e volumes
  marca.css            cores e letra da marca Bentevi
  quadro.js estilo.css
tools/
  montar.mjs           junta tudo em dist/index.html (ou em www/, para o app)
  gerar_niveis.py      gera e gradua os níveis
  plano.mjs            medida de cada nível: casas prontas, raciocínio permitido, folga
  ajustar.mjs          escolhe as pistas que seguem o plano sem exigir chute
  gerar_enigmas.mjs    completa cada dificuldade até mil enigmas
  trilha.py            compõe a música e o som ambiente
  recortar.py          recorta a folha de sprites
  icones_android.py    ícone do app
  testar_apk.mjs       instala o APK por cima do anterior, faz o tutorial e joga uma partida
android/               projeto do app Android
tests/                 testes automáticos
arte/                  imagens originais do Gemini
docs/                  produto, regras e níveis, arte, próximos passos
```

## Mudanças comuns

| Quero mudar | Onde |
|---|---|
| Cores e fontes | src/tema.css |
| Textos das regras e nome | src/textos.js |
| Aulas do tutorial | src/aulas.js (o começo do arquivo explica cada campo) |
| Lições e nomes dos capítulos | src/jogo.js |
| Ritmo das ondas | `CICLO` e `SALTO` em src/visual.js |
| Quais prédios aparecem | `PREDIOS` em src/visual.js |
| Potência máxima | `P` em tools/gerar_niveis.py e as teclas em src/jogo.js |

## Documentação

- [Produto](docs/produto.md): para quem é, mercado, dinheiro, métricas e riscos
- [Regras e níveis](docs/regras-e-niveis.md): regra formal, raciocínios e como a dificuldade é medida
- [App Android](docs/android.md): instalar, gerar APK novo e publicar na Play
- [Arte](docs/arte.md): pedidos feitos ao Gemini e recorte
- [Próximos passos](docs/proximos-passos.md)
- [CLAUDE.md](CLAUDE.md): contexto para continuar o projeto no Claude Code

O código está visível, mas sem licença aberta: todos os direitos reservados. As fontes são livres (SIL Open Font License).
