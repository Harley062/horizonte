# Horizonte

## Versão 1.5.0 — gestos e bandeja no celular

A partida passa a usar rolagem contínua com renderização apenas das peças próximas da tela, seleção sem reconstrução e retomada na região da bandeja salva. Bordas fica a um toque; filtros de cor/região mostram quantas peças restam e podem ser limpos juntos.

Arrastar para levantar uma peça é separado de deslizar a bandeja. O tabuleiro se move nas bordas durante o arraste e mantém a câmera dentro da imagem. Pinça ancorada, duplo toque e botões de zoom com transição breve convivem com teclado, peças maiores e movimento reduzido. Grupos já soltos podem ser deslocados e desfeitos. Checkpoints são adiados durante gestos; o retorno do Android recupera a gravação.

A chave de progresso e os campos anteriores permanecem compatíveis. A propriedade opcional session.tray conserva filtros e uma âncora na ordem salva, inclusive na transferência manual. Os testes e limites desta etapa estão em mobile-validation.md. Execute também node interaction-checks.mjs; a suíte Android atual é selecionada por -e suite mobile.

O APK 1.5.0 usa código 9 e a assinatura original. As notas estão em RELEASE-NOTES-1.5.0.md e os arquivos de distribuição ficam na seção Releases do GitHub.


## Versão 1.4.0 — início, preparação e retomada

Esta atualização parte do commit 012ba64 da versão principal 1.3.2, com 160 imagens, fotos próprias, rotação, câmera, missões, passaporte e transferência manual de progresso. Os wireframes aprovados estão em docs/wireframes/.

O início destaca uma tentativa em andamento e permite consultar todas as demais. Escolher uma imagem abre sua preparação; trocar a dificuldade preserva os outros espaços de partida. As seis escolhas rápidas convivem com o seletor completo de 14 quantidades. Recomeçar exige confirmação.

A entrada prepara os recursos antes de substituir a sessão. Cancelamentos e erros de imagem preservam a tentativa anterior. Retomar conserva a ordem da bandeja, os grupos, o tempo, a câmera e a modalidade exata, inclusive desafios diários e rotação.

O armazenamento mantém a chave horizonte-v1 e acrescenta metadados opcionais de tentativa e geometria, preservados também no arquivo de transferência. A conclusão registra último encaixe, XP, conquistas e passaporte no mesmo estado final. Registros legados completos não recebem bônus retroativos. Datas de criação desconhecidas não são inventadas.

A aba gravadora é coordenada com Web Locks. Outra aba pode consultar e escolher explicitamente jogar temporariamente; não sobrescreve silenciosamente o progresso. Sem esse recurso, a interface oferece o modo temporário. Falhas de leitura e formatos futuros nunca autorizam substituir os dados originais. Uma falha de gravação mantém o último estado confirmado e as alterações em memória; o aviso permanece até a recuperação.

O site e o Android compartilham os arquivos de dist/. O projeto Android está em android/, versão 1.4.0 (código 8), com o mesmo identificador com.horizonte.paisagens e a mesma origem de armazenamento. As assinaturas e senhas ficam fora do repositório. O APK de distribuição está na seção Releases do GitHub; os arquivos de teste não fazem parte dele.

Site: https://paisagens-puzzle-qu.mintylarch12.chatgpt.site/

Código e versões: https://github.com/Harley062/horizonte

### Abrir esta entrega

Na pasta desta implementação, execute python -m http.server 8768 --bind 127.0.0.1 e abra http://127.0.0.1:8768/preview.html. A prévia permite inspecionar celular, tela menor, orientação horizontal e tablet. O app sem moldura está em /dist/.

### Verificação do fluxo

Execute node flow-checks.mjs, além das cinco verificações já existentes. As amostras em qa-fixtures/ são dados sintéticos para testar importação, retomada de 32/100 peças com grupos e conclusão da última peça. Não contêm progresso real. Evidências e comparação com os wireframes estão em qa-evidence/ e design-qa.md. Os arquivos de prévia e QA ficam fora de dist/ e não fazem parte do aplicativo servido em produção.



## Versão 1.3.2 — 160 imagens para descobrir

A biblioteca ganhou 60 imagens livres: 20 paisagens, 20 animais, 10 flores e 10 de outros temas. No total, são 50 paisagens, 50 animais, 30 flores e 30 imagens de cidades, espaço, fundo do mar e cores e formas. As 100 anteriores continuam presentes, com seus IDs e posições internos preservados. As três paisagens de nível continuam com a progressão original; todas as 60 adições estão livres desde o início.

O seletor de tema inclui Novidades (60). As imagens novas aparecem primeiro na galeria de temas misturados, sem trocar os índices das partidas salvas. A busca reconhece nome, tema, local e tags. Todas as 160 imagens aceitam as 14 quantidades de 20 a 1.000 peças e acompanham o APK para jogar offline. Créditos e links originais estão em Sobre as imagens.

O passaporte passou a 160 cartões. Carimbos, partidas, XP e resgates anteriores são mantidos, inclusive a recompensa do passaporte já recebida. O layout adaptável e limpo da versão 1.3.1 continua em uso. A assinatura Android e a origem de armazenamento são as mesmas.

## Versão 1.3.1 — telas adaptáveis e mais limpas

O jogo acompanha a altura visível, a largura da janela e as mudanças de orientação. A montagem distribui o espaço entre cabeçalho, tabuleiro, controles e peças, sem medidas fixas para o tabuleiro. Em telas horizontais baixas a bandeja passa para a lateral. Redimensionar preserva o centro da câmera, o zoom e a peça selecionada. As áreas seguras da tela são respeitadas.

No início, a imagem e a biblioteca recebem destaque. No celular, a quantidade de peças aparece apenas na barra de jogar. Destinos, fotos, passaporte, missões e desafio diário ficam agrupados em Mais para explorar. Os temas usam um seletor único. O mapa fica em Organizar. Janelas longas rolam por dentro e mantêm o botão de fechar visível.

Verificações de layout: 320×480, 390×844, 568×320, 932×430, 768×1024, 1024×600 e 1440×900 no navegador; no APK, atualização 1.3.0, rotação real, seleção/zoom, mapa, referência, ajustes e 1.000 peças. A fluidez em celulares físicos ainda precisa ser avaliada.

## Versão 1.3 — uma coleção de 100 imagens

A biblioteca atual reúne 30 paisagens, 30 animais, 20 flores e 20 imagens de outros temas: cinco cidades/arquitetura, cinco de espaço, cinco de fundo do mar e cinco de cores e formas. São 97 imagens livres desde o início e três paisagens extras liberadas nos níveis 2–4. Todas aceitam as 14 quantidades de 20 a 1.000 peças. A galeria mistura os temas para mostrar a variedade logo nas primeiras imagens; o seletor de temas informa as quantidades e a busca ignora acentos e maiúsculas.

O passaporte reúne os 100 cartões e aproveita as conclusões anteriores. Os carimbos evoluem pela quantidade máxima concluída: Descoberta (20+), Explorador (100+), Viajante (500+) e Mestre (1.000). Primeiro carimbo e conclusão com rotação ficam registrados para as novas conclusões. As fotos próprias continuam disponíveis separadamente.

Há três missões diárias e seis missões da jornada. O progresso é acompanhado durante a montagem, mas o XP extra só é recebido ao tocar em Resgatar. Cada missão tem uma recompensa única; exportar, importar ou reabrir mantém os resgates. As missões da jornada não expiram. As diárias variam entre dez encaixes, concluir uma imagem, montar peças em duas imagens e formar um par conectado no tabuleiro. O XP de encaixes permanece em blocos de dez. A conclusão agora apresenta um cartão da imagem, o carimbo e um atalho para as recompensas.

O APK Android 1.3.0 usa o mesmo identificador, assinatura e origem HTTPS local das versões anteriores. Instale por cima, sem desinstalar, para preservar os dados. Fontes, módulos e todas as 100 imagens acompanham o APK. O arquivo de progresso também inclui passaporte, missões e resgates.

As fotografias adicionais do Pexels têm autores e páginas originais registrados nos módulos new-scenes.mjs, animal-scenes.mjs, flower-scenes.mjs e variety-scenes.mjs, e aparecem em Sobre as imagens. Há 97 fotografias Pexels e três paisagens geradas com IA que já faziam parte do jogo.

Verificações desta versão: node checks.mjs; node comfort-checks.mjs; node adventure-checks.mjs; node journal-checks.mjs; node catalog-checks.mjs. Os testes cobrem IDs, arquivos, créditos, proporções, XP em blocos, busca, contagem por categoria, carimbos, objetivos, resgates e combinação de backups sem duplicação. O APK é verificado em emulador; a avaliação em celulares físicos continua necessária.

As seções abaixo documentam a base do jogo e a evolução das versões anteriores.

Jogo de quebra-cabeças de paisagens para navegadores de celular e computador.

## Identidade visual

O app consome o pacote **Horizonte UI v2**, criado no chat “Crie a identidade visual do jogo”: jade, menta e âmbar, títulos em Outfit, interface em Manrope e novo ícone ilustrado. As fontes são locais e suas licenças OFL acompanham a distribuição em `dist/horizonte-ui/fonts/`.

`dist/horizonte-ui/theme.css` importa os valores e os componentes fornecidos. A ordem das folhas é `style.css`, `horizonte-ui/theme.css`, `mobile.css` e `horizonte-ui/app.css`. O último arquivo aplica a identidade aos controles recentes — mapa, filtros, bandeja e painéis — enquanto `mobile.css` mantém as dimensões, a navegação e os gestos. O tabuleiro desenhado em canvas também lê as cores do tema. Ícones de aba e de tela inicial usam os recursos do mesmo pacote.

Os valores originais em JSON e TypeScript estão em `dist/horizonte-ui/`. Alterações de identidade podem ser concentradas nesse tema, preservando a lógica das peças, XP e armazenamento das partidas.

## Jogar

Abra o link publicado. Escolha uma das 10 paisagens e uma quantidade: 20, 30, 40, 60, 80, 100, 150, 200, 300, 400, 500, 600, 750 ou 1000 peças.

As peças disponíveis na bandeja são embaralhadas ao começar uma nova tentativa. Retomar preserva a ordem salva. Em Organizar, “Embaralhar” mistura novamente as peças. Os encaixes, grupos e posições já montados continuam salvos. A bandeja não exibe números que revelem a posição correta da imagem; grupos conectados mostram apenas a quantidade de peças juntas.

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
node adventure-checks.mjs
```

As verificações cobrem as 14 contagens em três proporções de imagem, encaixes correspondentes, reconstrução a partir da semente, limites de posição, 1.000 transições de XP, limites dos níveis, união e encaixe magnético de grupos, retomada das peças soltas, filtros e escolha diária determinística. No navegador com tela de 390 × 844, foram verificados arraste e união de duas peças, encaixe do grupo, retomada após recarga, XP na décima peça, bloqueio e equipamento das recompensas, conclusão e repetição do desafio diário sem duplicar bônus e filtros em uma partida de 1.000 peças. O arraste foi exercitado com ponteiro de mouse; os gestos de toque ainda precisam de uma verificação em celular físico.

A revisão de usabilidade acrescentou verificações de zoom confortável, restauração da câmera e geometria após rotação. Foram inspecionadas telas de 320 × 568, 390 × 844, 430 × 932, 844 × 390 e 1280 × 900. Nos fluxos móveis foram exercitados encaixe por seleção e toque, arraste com mouse, filtros combinados, ajuda, consulta de imagem, imagem suave, mapa, troca de páginas, personalização, pausa e retomada de uma partida de 1.000 peças após recarga. Nenhum erro ou aviso apareceu no console durante esses fluxos. A área útil real também depende das barras do navegador e das margens seguras do aparelho.

Na versão 1.1, foram exercitados no navegador os tamanhos maiores em 320 × 568, 390 × 844 e 844 × 390, desfazer e recolher sem mudar encaixes ou XP, exportação, importação, arquivo inválido e restauração. O arquivo realmente exportado pelo Android foi importado pelo navegador, preservando 50 XP e dez encaixes. No emulador Android 16, a atualização do APK 1.0 para 1.1 preservou os dados; os testes também verificaram leitura e escrita pelo seletor de documentos, conferência, combinação sem duplicar XP, restauração e arraste por eventos de toque com desfazer e recolhimento. Ainda falta validação em aparelhos físicos.

## Imagens

Dez fotografias foram obtidas do Pexels, incluindo as três paisagens extras dos destinos. Autores e páginas originais estão na tela “Sobre as imagens” do jogo. Licença: https://www.pexels.com/license/

As três paisagens `alpine.png`, `tropical.png` e `sakura.png` foram criadas com a ferramenta integrada de geração de imagens da OpenAI, sem usar a API ou uma chave do usuário. As instruções finais usadas estão em `image-prompts.json`. Os arquivos finais estão em `dist/assets/` e são distribuídos junto deste projeto.

O jogo para navegador também é empacotado no aplicativo Android Horizonte 1.2.0 para instalação direta, com os mesmos recursos locais. A publicação em lojas Android e iOS é uma etapa separada.


## Novidades da versão 1.2

- Embaralhamento reforçado: todas as peças disponíveis mudam de posição na ordem geral da bandeja, ao iniciar, retomar ou embaralhar (quando há pelo menos duas). Os encaixes e grupos continuam preservados.
- Pinça com dois dedos usa a posição inicial do gesto como âncora, permite aproximar e deslocar ao mesmo tempo e continua o movimento com um dedo sem encaixar por acidente. As peças ficam elevadas acima do dedo durante o arraste.
- A montagem usa uma camada reaproveitada para as peças encaixadas, um caminho de contornos preparado uma vez e um cache de até 96 miniaturas. O cache de imagens também é limitado. Isso reduz reconstruções de formas e recortes a cada movimento em puzzles de 1.000 peças.
- Minhas fotos: até três imagens JPEG, PNG ou WebP de até 20 MB, redimensionadas para até 1.600 px e recomprimidas em JPEG. No Android, a leitura usa apenas o documento escolhido e corrige a orientação EXIF; não requer acesso geral à galeria. As fotos ficam locais, acompanham o arquivo de progresso e podem ser removidas após confirmação. Remover uma foto apaga suas montagens e preserva o XP.
- Destinos: Montanhas, Praias e Florestas mostram a conclusão de três paisagens por capítulo. Uma foto extra é liberada em cada destino, nos níveis 2, 3 e 4. As dez paisagens originais permanecem livres e a conquista Volta ao mundo continua se referindo a elas. O desafio diário mantém sua seleção original entre as dez, preservando partidas existentes.
- Sons ambientes sintetizados localmente: chuva, mar e floresta, com volume independente. São desligados ao pausar, ir ao início ou colocar o aplicativo em segundo plano. O cronômetro visual pode ser ocultado, sem alterar a medição para estatísticas.
- Rotação opcional nas novas partidas, em incrementos de 90 graus. Os modos normal e com rotação guardam partidas separadas. Peças giradas precisam voltar à orientação correta antes de encaixar ou formar grupos. O bônus de conclusão é de 3 XP por peça, e o XP de blocos continua em 50 a cada dez encaixes.
- Tutorial interativo: selecionar, encaixar no contorno destacado, aproximar e abrir Organizar. Pode ser encerrado e repetido em Ajustes > Aprender jogando. Usuários das versões anteriores mantêm a ajuda como já vista.

Fotos extras: [Silêncio dos fiordes — Ömer Gülen](https://www.pexels.com/photo/a-snowy-mountain-range-with-a-lake-in-the-background-20219263/), [Ilha escondida — Andres Campos](https://www.pexels.com/photo/aerial-view-of-tropical-island-with-vibrant-foliage-36160064/), [Refúgio das águas — alleksana](https://www.pexels.com/photo/amazing-waterfall-in-green-tropical-rainforest-4407569/).

Validação 1.2: os três scripts de verificações passaram. No navegador, foram exercitados tutorial completo, foto pelo seletor, partida de 1.000 peças com rotação, sons e cronômetro, embaralhamento com zero posições visíveis repetidas, remoção confirmada da foto e transferência de uma foto realmente exportada pelo Android. Foram inspecionadas as telas 320 × 568, 390 × 844 e 844 × 390, sem rolagem horizontal, e não houve erros ou avisos no console. No emulador Android 16, passaram os testes do APK assinado, treze imagens offline, dez peças e 50 XP preservados na atualização 1.1 → 1.2, conclusão normal e com rotação, desbloqueio por nível, seletor de fotos, mil peças, pinça com dois toques, exportação/importação com foto, retomada e tutorial. A fluidez e o áudio ainda precisam de avaliação em celulares físicos, especialmente modelos com pouca memória.
