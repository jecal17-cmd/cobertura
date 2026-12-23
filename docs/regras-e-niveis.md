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

## Como a dificuldade é medida

O gerador resolve cada tabuleiro como uma pessoa resolveria: tenta avançar com uma pista por vez, somada às linhas e colunas. Só quando isso não rende nada ele cruza duas, e depois três. O maior número de pistas cruzadas de uma vez é o **grau** do nível; a quantidade de avanços é o número de **passos**. Dentro do capítulo, os níveis vão do menor para o maior número de passos.

| Capítulo | Níveis | Tabuleiro | Grau |
|---|---|---|---|
| Bairro | 1 a 8 | 4×4 e 5×5 | 1 |
| Centro | 9 a 16 | 5×5 | 2 |
| Metrópole | 17 a 24 | 6×6 | 2, e 3 nos dois últimos |

Os dois primeiros níveis são escolhidos para ensinar, com pistas de sobra.

Limite da medida: o programa enxerga todas as consequências de uma pista de uma vez, e gente não. Dois níveis de mesmo grau podem parecer bem diferentes para quem joga.

## Garantia de solução única

O gerador compara o tabuleiro com todos os possíveis. Depois, `npm test` confere tudo de novo com outro algoritmo, escrito à parte.

## Gerar níveis novos

```bash
pip install numpy
python3 tools/gerar_niveis.py src/niveis.js
npm test
```

Para outra leva, troque a semente em `random.Random(2026)`. Para mudar a quantidade ou o grau, altere as linhas `c1`, `c2`, `c3` no fim do arquivo.
