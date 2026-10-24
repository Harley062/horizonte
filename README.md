# Horizonte

Jogo de quebra-cabeças de paisagens para navegadores de celular e computador.

## Identidade visual

O app consome o pacote **Horizonte UI v2**, criado no chat “Crie a identidade visual do jogo”: jade, menta e âmbar, títulos em Outfit, interface em Manrope e novo ícone ilustrado. As fontes são locais e suas licenças OFL acompanham a distribuição em `dist/horizonte-ui/fonts/`.

`dist/horizonte-ui/theme.css` importa os valores e os componentes fornecidos. A ordem das folhas é `style.css`, `horizonte-ui/theme.css`, `mobile.css` e `horizonte-ui/app.css`. O último arquivo aplica a identidade aos controles recentes — mapa, filtros, bandeja e painéis — enquanto `mobile.css` mantém as dimensões, a navegação e os gestos. O tabuleiro desenhado em canvas também lê as cores do tema. Ícones de aba e de tela inicial usam os recursos do mesmo pacote.

Os valores originais em JSON e TypeScript estão em `dist/horizonte-ui/`. Alterações de identidade podem ser concentradas nesse tema, preservando a lógica das peças, XP e armazenamento das partidas.

## Jogar

Abra o link publicado. Escolha uma das 10 paisagens e uma quantidade: 20, 30, 40, 60, 80, 100, 150, 200, 300, 400, 500, 600, 750 ou 1000 peças.

As peças disponíveis na bandeja são embaralhadas ao começar ou retomar uma partida. Em Organizar, “Embaralhar” mistura novamente as peças. Os encaixes, grupos e posições já montados continuam salvos. A bandeja não exibe números que revelem a posição correta da imagem; grupos conectados mostram apenas a quantidade de peças juntas.

Arraste uma peça para cima para levantá-la da bandeja. Deslize para os lados para percorrer a bandeja. As peças encaixam quando chegam perto do lugar correto; peças vizinhas podem ser conectadas fora do encaixe e movidas juntas. Você também pode tocar em uma peça e no seu lugar no tabuleiro. Use o zoom, a organização por cor e região, o filtro de bordas, a imagem de referência e as dicas. As setas laterais trocam páginas de 24 peças. As barras de rolagem ficam invisíveis, preservando os gestos, a roda do mouse e o teclado.

## Uso no celular

Na versão 1.1, “Ajustes e progresso” permite escolher peças maiores na bandeja e controlar a vibração separadamente dos sons. O botão Desfazer recupera os últimos movimentos de peças soltas; os encaixes e o XP ficam preservados. Em Organizar, “Recolher peças soltas” devolve peças e grupos à bandeja e também pode ser desfeito. O histórico de desfazer cobre até 20 movimentos da partida aberta.

## Levar o progresso para outro aparelho

Em “Ajustes e progresso”, use “Salvar progresso em arquivo”. Abra o site ou o aplicativo no outro aparelho, escolha “Trazer progresso de outro aparelho” e selecione esse JSON. A tela de conferência mostra nível, XP, paisagens concluídas e partidas em andamento antes de combinar os dados. O Android usa seu seletor de documentos, sem exigir acesso geral aos arquivos.

A combinação mantém o maior XP, conquistas e as partidas mais avançadas; não soma pontuações de cópias da mesma jornada. Os ajustes locais de som, vibração e tamanho são preservados. Uma partida reiniciada não é substituída por um registro antigo já concluído. A opção “Desfazer a última importação” restaura a cópia anterior deste aparelho. Arquivos inválidos são recusados sem alterar as partidas. A transferência é manual e funciona offline; não há sincronização por conta.

## Layout da montagem

O início mostra a paisagem e as quantidades principais sem uma longa apresentação. O botão fixo inferior permite escolher entre as 14 quantidades e começar ou retomar a partida.

Na montagem, os controles ficam fora do tabuleiro. Imagem, Mapa e Organizar abrem painéis; os filtros ativos ficam indicados no botão Organizar. A referência também pode aparecer suavemente atrás das peças. O mapa mostra a região visível e permite ir diretamente a outra parte da paisagem.

As peças ocupam duas linhas em telas altas e uma linha em telas menores. Com o celular deitado, a bandeja passa para a lateral e permite rolagem vertical. As ações principais têm áreas de toque de pelo menos 44 px; as setas da bandeja em retrato ampliam a área de toque sem ocupar espaço adicional. Quebra-cabeças grandes começam ampliados para facilitar os encaixes. O zoom e a região ficam salvos com a partida; girar a tela mantém a região central. “Ver o tabuleiro inteiro” retorna à visão geral.

## Jornada

- 50 XP a cada bloco de 10 peças encaixadas. A barra de XP fica parada entre os blocos.
- Bônus de conclusão de 2 XP por peça da paisagem.
- Meta diária de 20 encaixes, com recompensa de 50 XP uma vez por dia.
- Desafio diário com paisagem e quantidade próprias. A primeira conclusão do dia rende mais 100 XP; repetir o desafio mantém somente os bônus normais.
- Cada nível exige mais experiência: 100 XP para chegar ao nível 2 e mais 50 XP por nível seguinte.
- Recompensas de nível: Mesa Areia no nível 2, Moldura Dourada no 3, Mesa Noturna no 4 e Moldura Madeira no 5. Medalhas nos níveis 5, 10 e 20. Os estilos são equipados na tela da jornada.
- Seis conquistas e coleção das 10 paisagens.
- Progresso, experiência, estilos e posições de peças e grupos soltos salvos no armazenamento local do navegador. Partidas da versão inicial são preservadas. Cada aparelho e navegador tem seu próprio progresso.

## Executar localmente

Requer Python 3. No diretório deste projeto:

```text
python -m http.server 4173 --directory dist
```

Abra http://localhost:4173 no navegador. Para acessar pelo celular na mesma rede, utilize o endereço local do computador e autorize a rede privada caso o sistema peça. O jogo não requer servidor de aplicação nem conta de API. Os arquivos devem ser servidos por HTTP ou HTTPS, pois usam módulos JavaScript.

## Verificação

```text
node checks.mjs
node comfort-checks.mjs
```

As verificações cobrem as 14 contagens em três proporções de imagem, encaixes correspondentes, reconstrução a partir da semente, limites de posição, 1.000 transições de XP, limites dos níveis, união e encaixe magnético de grupos, retomada das peças soltas, filtros e escolha diária determinística. No navegador com tela de 390 × 844, foram verificados arraste e união de duas peças, encaixe do grupo, retomada após recarga, XP na décima peça, bloqueio e equipamento das recompensas, conclusão e repetição do desafio diário sem duplicar bônus e filtros em uma partida de 1.000 peças. O arraste foi exercitado com ponteiro de mouse; os gestos de toque ainda precisam de uma verificação em celular físico.

A revisão de usabilidade acrescentou verificações de zoom confortável, restauração da câmera e geometria após rotação. Foram inspecionadas telas de 320 × 568, 390 × 844, 430 × 932, 844 × 390 e 1280 × 900. Nos fluxos móveis foram exercitados encaixe por seleção e toque, arraste com mouse, filtros combinados, ajuda, consulta de imagem, imagem suave, mapa, troca de páginas, personalização, pausa e retomada de uma partida de 1.000 peças após recarga. Nenhum erro ou aviso apareceu no console durante esses fluxos. A área útil real também depende das barras do navegador e das margens seguras do aparelho.

Na versão 1.1, foram exercitados no navegador os tamanhos maiores em 320 × 568, 390 × 844 e 844 × 390, desfazer e recolher sem mudar encaixes ou XP, exportação, importação, arquivo inválido e restauração. O arquivo realmente exportado pelo Android foi importado pelo navegador, preservando 50 XP e dez encaixes. No emulador Android 16, a atualização do APK 1.0 para 1.1 preservou os dados; os testes também verificaram leitura e escrita pelo seletor de documentos, conferência, combinação sem duplicar XP, restauração e arraste por eventos de toque com desfazer e recolhimento. Ainda falta validação em aparelhos físicos.

## Imagens

Sete fotografias foram obtidas do Pexels. Autores e páginas originais estão na tela “Sobre as imagens” do jogo. Licença: https://www.pexels.com/license/

As três paisagens `alpine.png`, `tropical.png` e `sakura.png` foram criadas com a ferramenta integrada de geração de imagens da OpenAI, sem usar a API ou uma chave do usuário. As instruções finais usadas estão em `image-prompts.json`. Os arquivos finais estão em `dist/assets/` e são distribuídos junto deste projeto.

O jogo para navegador também é empacotado no aplicativo Android Horizonte 1.1.0 para instalação direta, com os mesmos recursos locais. A publicação em lojas Android e iOS é uma etapa separada.
