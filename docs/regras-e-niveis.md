# Cobertura: regras e níveis

## Regra

1. Há exatamente uma antena em cada linha e em cada coluna.
2. Cada antena tem potência 1, 2 ou 3: é o alcance em passos, sem andar na diagonal.
3. O número no prédio diz quantas antenas chegam até ele. Prédio nunca tem antena.

## Raciocínios que o jogo ensina

| Nome | Ideia |
|---|---|
| Zona morta | Prédio 0: nenhuma antena pode estar perto, e as mais distantes têm potência limitada. |
| Lotação | Número alto numa região apertada obriga antenas próximas ou fortes. |
| Diferença | Dois prédios vizinhos com números diferentes: alguma antena alcança um e não o outro. |
| Troca | Perto e fraca ou longe e forte: a mesma pista aceita as duas, e só outra pista desempata. |

## Nenhum nível exige chute

A garantia do jogo: **em qualquer momento da partida existe pelo menos uma casa que se decide pelo que está à vista**. Não é preciso supor um valor para ver no que dá, nem guardar possibilidades de cabeça.

Isso é verificado por `src/logica.js`, que só aceita uma jogada quando todas as outras opções caem por um motivo que cabe numa frase. São quatro raciocínios, do mais simples ao mais trabalhoso:

| Técnica | Raciocínio | Motivo |
|---|---|---|
| 1 | Linha e coluna | Só sobrou uma casa livre na faixa, e o prédio diz a potência. |
| 2 | Olhar um prédio | O sinal sobraria ou faltaria num prédio. |
| 3 | Cruzar dois prédios, ou marcar com o ponto | Dois prédios decidem juntos. Ou já se sabe a casa, mas não a potência, e o resto da linha e da coluna dela é fechado. |
| 4 | Juntar vários | É preciso contar também as antenas que ainda faltam. |

Quem joga fora da ordem pode chegar a um ponto em que a dica só consegue descartar uma casa, porque nenhuma potência serve ali. Nenhum nível depende disso.

O mesmo arquivo escreve as dicas do jogo. Por isso a dica explica o porquê em qualquer ponto da partida, e não só na ordem em que o programa resolveria.

`npm test` confere, em todos os níveis e desafios do dia, que:

- o tabuleiro sai do começo ao fim só com essas jogadas;
- em momentos sorteados da partida sempre há uma jogada com motivo, e ela está certa;
- nenhum motivo descarta a resposta certa.

Antes da versão 0.3.0 não era assim. O gerador media a dificuldade enxergando de uma vez todas as consequências de uma pista, coisa que gente não faz. Pela régua nova, só 7 dos 24 níveis e nenhum desafio do dia passavam. No nível 9 havia só quatro prédios para 25 casas.

## Como a dificuldade cresce

`tools/plano.mjs` define a medida de cada nível, e `tools/ajustar.mjs` procura as pistas e as casas prontas que chegam mais perto dela:

- **Antenas prontas:** mais no começo do capítulo, menos no fim. Aparecem com um cadeado.
- **Teto:** o raciocínio mais difícil que o nível pode pedir.
- **Treino:** o raciocínio que o nível precisa pedir ao menos uma vez.
- **Aperto:** em quantos momentos pode haver um lugar só para olhar.
- **Peso das pistas:** parte das jogadas tem de depender de pista, para o jogo não virar só "não repita".

A solução de cada nível nunca muda, então quem tem partida salva continua de onde parou. Os campos `tecnica`, `passos` e `aperto` de cada nível guardam o que saiu.

## Mil enigmas por dificuldade

Cada capítulo é uma dificuldade e tem mil enigmas:

- **1 a 8, a trilha** (`src/niveis.js`): ensinam um raciocínio de cada vez, seguindo o plano acima.
- **9 a 1000** (`src/enigmas.js`): gerados por `tools/gerar_enigmas.mjs`, na medida dos últimos níveis da trilha.

O gerador sorteia uma solução, escolhe casas prontas e pistas, e só aceita o que sai inteiro com lógica visível e fica perto do plano (`LIMITE`, em `tools/plano.mjs`). Depois põe em ordem pelo esforço: a soma dos raciocínios pedidos, com peso maior para os difíceis e para os momentos com um lugar só para olhar. Cada bloco de 50 começa mais leve e termina mais difícil, e cada bloco começa um pouco acima do anterior.

Nenhuma solução se repete no jogo inteiro.

Quando termina a trilha de um capítulo, a pessoa escolhe: subir de dificuldade ou ficar. Se fica, o jogo segue naquele capítulo até o 1000.

`npm test` resolve todos os enigmas do começo ao fim só com jogadas que se explicam. Numa amostra, confere ainda a solução única por outro algoritmo e momentos sorteados da partida. Com `TUDO=1 npm test`, essas provas valem para todos.

O progresso é salvo pelo número do enigma. Por isso o arquivo entregue não pode mudar de ordem: para aumentar, só acrescentando no fim.

## Tutorial

As aulas ficam em `src/aulas.js`. Cada uma ensina uma dedução num tabuleiro pequeno, na ordem em que o jogo precisa dela. `npm test` confere, contra todos os tabuleiros possíveis, que cada resposta pedida é a única que serve com o que está à vista, e que as aulas de cruzamento precisam mesmo das duas pistas.

## Garantia de solução única

O gerador compara o tabuleiro com todos os possíveis. Depois, `npm test` confere tudo de novo com outro algoritmo, escrito à parte.

## Gerar níveis novos

```bash
pip install numpy
python3 tools/gerar_niveis.py src/niveis.js
node tools/ajustar.mjs
node tools/gerar_enigmas.mjs    # só antes de entregar: troca todos os enigmas de lugar
npm test
```

Para outra leva, troque a semente em `random.Random(2026)`. Para mudar a medida dos níveis, altere `tools/plano.mjs`. Para mudar a quantidade, altere as linhas `c1`, `c2`, `c3` no fim do arquivo.
