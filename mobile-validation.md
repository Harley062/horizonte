# Revisão da partida — versão 1.5.0

Resultado: passed.

## Entrega

Bandeja contínua com janela de renderização, seleção sem reconstruir o botão, filtros e âncora por tentativa, arbitragem entre rolagem e arraste, prévia acima do dedo, deslocamento do tabuleiro nas bordas, limites da câmera, zoom com animação curta e duplo toque. As peças, sua geometria e o motor de recompensas mantêm os contratos anteriores.

O armazenamento continua em `horizonte-v1`, com `flowVersion: 1`. A propriedade opcional `session.tray` contém bordas, cor, região e ID da primeira peça visível. Arquivos antigos continuam válidos, e o formato de transferência permanece na versão 1. O posicionamento da bandeja usa a ordem salva, sem embaralhar a retomada.

## Testes

Passaram `checks.mjs`, `comfort-checks.mjs`, `adventure-checks.mjs`, `journal-checks.mjs`, `catalog-checks.mjs`, `flow-checks.mjs` e `interaction-checks.mjs`. Sintaxe do módulo principal e `git diff --check` também passaram.

As verificações novas cobrem intenção do toque nos dois eixos, conservação do ponto de zoom, limites da câmera, direção do deslocamento nas bordas, acesso a todas as peças com janela limitada a 1.000 peças e transferência de filtros/âncora sem mudar ordem ou XP.

O APK anterior 1.4.0 foi instalado em um emulador Android 16 exclusivo. Uma tentativa sintética com 32/100 peças, 150 XP, grupo de duas peças, ordem invertida e 760 segundos foi preparada antes da instalação da atualização, sem desinstalar. A suíte `mobile` foi repetida com fixtures limpas durante a correção dos gestos; o resultado final foi `PASS`, `INSTRUMENTATION_CODE: -1`.

A instrumentação envia `MotionEvent` com `TOOL_TYPE_FINGER` pelo Android. Foram verificados:

- Deslize horizontal nativo sem selecionar nem encaixar peças.
- Identidade do botão e posição de rolagem preservadas ao selecionar.
- Bordas, combinação de cor/região com o painel aberto e limpeza dos filtros.
- Partida de 1.000 peças, acesso além da peça 500 e menos de 25 botões/canvases montados nessa região.
- Retomada na região salva da bandeja; rotação real para duas colunas e retorno ao retrato.
- Arraste de toque com encaixe correto e persistido, seguido de cancelamento sem encaixar ou perder a peça.
- Pinça de dois dedos sem encaixe acidental e sem gravação de checkpoints durante o gesto.
- Duplo toque para ampliar.
- Callbacks nativos de pausa e retomada da Activity, seguidos de novo zoom efetivamente gravado no armazenamento.
- Preservação de 32 peças, grupos, ordem e 150 XP na tentativa original.

## Revisão visual e correções

Referência: a interface existente da versão 1.4.0, com identidade Outfit/Manrope e tokens jade/menta. A mudança de composição dos controles foi solicitada nesta etapa; não há alegação de correspondência pixel a pixel com os wireframes anteriores.

Capturas reais aceitas do emulador em `qa-evidence/mobile-1.5.0/`: `mobile-100.png`, `mobile-filters.png` e `mobile-game.png`, em 1080 × 2400 pixels. A captura nativa horizontal mostrou uma superfície anterior à recomposição e foi excluída da entrega. A evidência horizontal aceita é `browser-landscape.png`, com os limites em `browser-landscape-bounds.json`, proveniente da prévia real em 844 × 390 pixels CSS. `controls-comparison.png` reúne recortes dos controles anteriores e atuais, normalizados pela mesma largura e sem esticar as imagens.

O navegador também foi usado em 390 × 844, 320 × 568 e 844 × 390 pixels CSS, com a prévia real em `http://127.0.0.1:8769/preview.html`. Foram inspecionados o rolamento além da 24ª peça, a seleção mantendo o intervalo visível e o filtro rápido. A bandeja e os controles permaneceram acessíveis em tela pequena e na horizontal. Fontes, cores, imagens reais e ícones existentes foram preservados; ações mantêm nomes acessíveis e alvos de pelo menos 44 pixels CSS. O tratamento de movimento reduzido é respeitado no zoom e na navegação por botões.

Durante a validação, o cancelamento de uma rolagem podia deixar uma seleção residual. A correção preserva a seleção anterior ao gesto e bloqueia o clique residual até uma nova ação. Um teste de arraste inicialmente usava um tipo de ferramenta desconhecido; a suíte foi corrigida para representar um dedo, e o fluxo completo foi repetido. Também foi corrigida a recuperação da trava de gravação no retorno do Android, verificada por uma alteração de câmera persistida após pausa/retomada.

## Limites

Os testes de toque ocorreram em emulador, com WebView atualizado. Ainda falta avaliar sensação de arraste, consumo, áudio, vibração e taxa de quadros em aparelhos físicos. A matemática do deslocamento nas bordas tem verificação automatizada; não houve medição de desempenho físico desse recurso.

A rotação do APK passou nas verificações de dimensões e mudança do eixo da bandeja da suíte funcional, mas a conferência visual nativa horizontal ficou inconclusiva: houve imagem anterior à recomposição, falhas da interface do Android e, nas tentativas posteriores, indisponibilidade do emulador. Não se certifica a aparência da rotação no Android a partir dessa captura. A disposição horizontal foi inspecionada e capturada no navegador. A confirmação visual em um aparelho Android permanece pendente.

A janela de renderização recebeu ainda um limite absoluto de 32 peças para dimensões transitórias anormais, verificado em teste com viewport exageradamente grande. Essa proteção não altera os intervalos normais de peças exercitados nos testes de toque. A versão final mantém o mesmo CSS de composição aprovado no teste funcional.

O navegador integrado mantém uma mensagem intermitente de `MutationObserver.observe` sem origem, já documentada na revisão 1.4.0. A inicialização e os fluxos do jogo foram verificados, mas não se certifica ausência total de mensagens no console. O seletor nativo de exportação não foi repetido; a transferência conserva os testes de ida e volta, agora incluindo os campos da bandeja.

Não foram usados dados reais de jogadores nas amostras, nos testes ou nas capturas. A chave de assinatura continua fora do repositório e do APK.
