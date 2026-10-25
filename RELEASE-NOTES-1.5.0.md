# Horizonte 1.5.0 — partida mais fluida no celular

- Bandeja com rolagem contínua em vez de blocos de 24 peças. Mesmo com 1.000 peças, apenas a região próxima da tela mantém botões e miniaturas desenhados.
- Selecionar uma peça mantém seu botão e a posição da bandeja. Filtros e região da bandeja são retomados ao reabrir a montagem.
- Deslizar a bandeja, levantar uma peça e cancelar o arraste têm resultados distintos. A peça levantada fica visível acima do dedo.
- O tabuleiro se desloca ao aproximar o arraste de suas bordas, respeitando os limites da imagem. Grupos já soltos podem ser movidos e desfeitos.
- Pinça mantém o ponto sob os dedos; duplo toque alterna a ampliação. Os botões de zoom têm transição breve, respeitando a preferência de reduzir movimento.
- Atalho Bordas, filtros combinados com contagem e ação Limpar. A bandeja passa a duas colunas com rolagem vertical na horizontal.
- Gravações periódicas são adiadas durante gestos ativos e rolagem. Ao voltar do segundo plano, o Android recupera a permissão de salvar e cancela gestos interrompidos.

A chave de progresso, geometria das peças, ordem salva, grupos, tempo, XP e recompensas permanecem compatíveis. Fotos, missões, passaporte e as 160 imagens continuam disponíveis.

Sete suítes JavaScript e a instrumentação do APK passaram, com eventos de toque reais enviados ao WebView no emulador Android. A avaliação em aparelhos físicos continua pendente; não há promessa de uma taxa de quadros específica. A conferência visual da rotação do APK ficou inconclusiva no emulador; a disposição horizontal foi conferida no navegador.

Instale `Horizonte-1.5.0.apk` por cima da versão anterior, sem desinstalar, para preservar o progresso. A assinatura e o identificador anteriores foram mantidos. O arquivo `SHA256SUMS.txt` acompanha o APK.
