# Eliza Maria — O caminho até Montpellier

Jogo narrativo 2D em pixel art com uma exposição digital em português brasileiro. A experiência funciona com HTML, CSS, JavaScript, Canvas e fontes locais. A arte do salão, os personagens e a tipografia de pixel foram desenhados para o projeto.

## Como abrir

Abra `index.html` no navegador e mantenha os arquivos na mesma pasta. Para servir os arquivos localmente, execute na pasta do projeto:

```sh
python3 -m http.server 3000
```

Acesse `http://localhost:3000`. A exposição pública também pode ser aberta diretamente em `http://localhost:3000/#exposicao`. As atividades funcionam sem internet. Os links para as referências biográficas levam a sites externos.

O jogo guarda o capítulo e as decisões no `localStorage` do navegador. Se o navegador limitar o armazenamento de arquivos abertos diretamente, use o servidor local. Entre em **Jogo** ou selecione **Continuar jogo** para retomar a partida. A opção **Reiniciar partida** fica no painel de orçamento durante o jogo e pede confirmação.

## Como jogar

- Use **WASD** ou as **setas** para caminhar. Pressione **E** perto de um personagem ou painel para interagir.
- No celular, use as setas na tela e o botão **Interagir**. Também é possível clicar ou tocar em um painel liberado para caminhar até ele e abrir a missão.
- A trilha dourada e a marca de exclamação indicam o objetivo atual. Use **Ir até o objetivo** para caminhar automaticamente ou **Abrir missão sem caminhar** para entrar direto pelo diário.
- Na primeira semana, encontre os quatro envelopes no salão. Organize os cartões em ordem, do nascimento aos estudos na UFBA, antes de escolher o formato da estação. O progresso dos cartões é salvo automaticamente.
- Depois de inaugurar a mostra, encontre Bia, João e Camila no salão. Responda às perguntas sobre a trajetória de Eliza Maria Ferreira Veras da Silva e veja seu progresso no diário. João acompanha você até o painel de Montpellier para ver a atividade das fichas. A exposição que você montou continua aberta para exploração.

## Matemática passo a passo

Cada estação separa a história da decisão de montagem. Compare os parênteses usando fichas. No balcão da gráfica, retire e devolva fichas de R$ 10 para testar o desconto. Use toque, clique ou setas e Enter ou Espaço. A dica da Lia e o cálculo por conta própria ficam disponíveis. Na estação da UFBA, selecione um mês para ver o total com cada tipo de juros. O gráfico, a tabela e as fórmulas ficam disponíveis na seção expansível. Antes de confirmar, alterne entre os formatos para ver o painel mudar na prévia e conferir quanto sobra ou falta no orçamento. O mapa impresso reúne a rota e as legendas num cartaz, o digital abre os pontos em uma tela interativa e o híbrido oferece as duas maneiras de explorar.

## Verificações

- Fluxos completos em Chromium no computador e em tela móvel emulada com toque e movimento reduzido. Incluem caminhada por teclado, interação por proximidade, deslocamento por toque e acesso às estações após a inauguração.
- Acesso direto à exposição, mapa interativo, mapa impresso, atividade dos parênteses com teclado e página de fontes. Teste adicional a 320 px com acesso externo bloqueado e navegação por teclado.
- Retomada do capítulo, dos cartões encontrados e das escolhas após recarregar a página. Montagem da rota e correção de um cartão fora de ordem. Prévia dos três mapas e dos respectivos saldos sem alterar as compras confirmadas.
- Validação do desconto de R$ 30,00 e do preço final de R$ 170,00. Gráfico e tabela de juros com montantes de R$ 207,00 e R$ 208,37.
- Caso de R$ 618,37, bloqueio por falta de R$ 18,37 e redução para R$ 568,37 com saldo de R$ 31,63.
- Revisão de uma proposta de juros simples para materiais da escola. O novo custo substituiu o antigo e a diferença de R$ 102,00 apareceu no orçamento.
- Inauguração com duas combinações de escolhas, conversas no salão com feedback e progresso salvo, demonstração dos parênteses para João, ordenação da linha do tempo, relatório, visita à exposição personalizada e reinício com confirmação.

Os mapas são ilustrações esquemáticas. A página **Fontes** documenta as referências e identifica os elementos fictícios do jogo. As fontes Open Sans têm a licença incluída na pasta `assets`.

## Mundo da escola

São seis áreas conectadas. O pátio liga o salão da feira, a biblioteca, a gráfica escolar, a sala de pesquisa e a oficina. Caminhe até uma porta e interaja, toque nela ou use os atalhos do **Mapa da escola**. A trilha dourada indica a próxima porta ou objeto da missão.

Os cartões da Bahia estão espalhados pelo salão, pátio, biblioteca e sala de pesquisa. As fichas de desconto ficam na gráfica, a comparação de juros acontece na sala de pesquisa e Ravi recebe a equipe na oficina. O jogo guarda a área atual e os locais já visitados.

## Som e história

Use **Ativar som** no jogo. O controle **Volume** permite ajustar a intensidade e mostra o nome da faixa. A experiência inclui três faixas instrumentais originais em MP3 e efeitos sintetizados para passos, portas, cartões, fichas e confirmações. A preferência de áudio é salva no navegador. As animações ambientais respeitam a configuração de movimento reduzido do dispositivo.

Encontre as fichas iluminadas nas seis áreas para reunir o **Caderno sobre Eliza**. Os registros cobrem a formação na Bahia, o trabalho docente, as bolsas, a pesquisa em Montpellier e o legado na UFBA. Cada registro traz referências. Todos também podem ser lidos na exposição, independentemente do progresso no jogo. Os personagens e objetos da escola são elementos ficcionais da feira.

## Imagens e créditos

A foto de Eliza Maria Ferreira Veras da Silva com o livro *Descolonizando Saberes* foi identificada no Noticiário da SBM de março de 2022, página 8. O retrato de blusa amarela vem do Instituto de Matemática e Estatística da UFBA, reproduzido na figura 1 do artigo de Gustavo Augusto Assis Faustino na Revista da ABPN, página 686. As imagens e os links das fontes estão na exposição.

O favicon e o logotipo usam uma ilustração em pixel art feita para a mostra a partir do primeiro retrato. A faixa decorativa faz referência aos bordados e artesanatos mencionados no perfil do Noticiário da SBM. A página **Créditos da mostra** lista a equipe e as fontes de imagem.
