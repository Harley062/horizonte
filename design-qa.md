# Horizonte — revisão do fluxo implementado

final result: passed

Escopo: Início → preparação da paisagem → entrada na partida, retomada, recomeço e falhas de salvamento. Entrega local baseada no commit `012ba64` da versão 1.3.2. A biblioteca de 160 imagens e os recursos existentes foram preservados. Não houve publicação nem geração de APK.

## Achados

Não restam achados P0, P1 ou P2 acionáveis no fluxo e nos tamanhos inspecionados. O resultado se refere a esta etapa; não constitui certificação de todos os recursos do jogo ou de aparelhos Android físicos.

| Prioridade anterior | Local / evidência | Correção aplicada | Evidência posterior |
| --- | --- | --- | --- |
| P2 | Cabeçalho do início: Coleção concorria com os controles; barra inferior tinha contraste insuficiente. | Largura automática na navegação, texto branco explícito no botão e nome da paisagem visível. | `qa-evidence/qa-comparison-home.png` |
| P2 | Tutorial sobreposto ao cabeçalho da partida. | Instrução inserida no fluxo da tela; encerramento continua acessível. | `qa-evidence/partida-390-final.png`; nova entrada e encerramento pelo navegador final. |
| P2 | Preparação apresentava retomada duplicada e instruções redundantes. | Uma ação principal contextual; botão legado oculto; ajuda redundante retirada quando há progresso. | `qa-evidence/qa-comparison-preparation.png` |
| P2 | Preparação em tela pequena exigia rolar para encontrar a ação principal. | Rodapé fixo com espaço reservado no conteúdo; tratamento específico para orientação horizontal. | `qa-evidence/11-preparacao-320.png`, `qa-evidence/13-preparacao-horizontal.png` |
| P2 | Foco programático criava uma moldura visual no título. | Remoção da moldura apenas nos títulos focados programaticamente; foco de controles mantido. | `qa-evidence/qa-comparison-preparation.png` |
| P1 | Após fechar a aba gravadora, tentar novamente podia permanecer no conflito anterior. | Reaquisição da gravação e releitura do perfil antes de escolher novamente a tentativa, quando não há alterações locais pendentes. | Repetição no navegador: falha → fechar gravadora → tentar novamente → início com 32/100 peças preservadas. |

Na inspeção final dos contratos, o modo temporário também passou a bloquear gravações por todos os caminhos do armazenamento, incluindo mudanças de ajustes. Novas montagens nessa mesma aba mantêm o modo temporário. Só a ação explícita de tentar salvar pode sair desse modo. A regressão está coberta em `flow-checks.mjs`.

## Referência, captura e normalização

Referência visual aprovada: `docs/wireframes/01-inicio-escolher-ou-retomar.png`, `02-preparacao-paisagem.png` e `03-entrada-partida-e-falhas.png`. Cada prancha tem **1586 × 992 pixels**. Foram abertas e comparadas com as capturas reais, em imagens conjuntas.

Implementação: `http://127.0.0.1:8767/preview.html`, com o jogo real em um iframe de **390 × 844 pixels CSS**, sem moldura de aparelho. A entrega está aberta em `http://127.0.0.1:8768/preview.html?width=390&height=844`, em uma origem de revisão separada.

As telas desenhadas nas pranchas são ilustrativas e têm proporções diferentes entre si. Os recortes preservam sua proporção original e são normalizados para largura de 390 pixels; não foram esticados para simular correspondência pixel a pixel. Recortes `(esquerda, topo, direita, base)`:

| Estado | Prancha e recorte da referência | Captura real, 390 × 844 | Comparação conjunta |
| --- | --- | --- | --- |
| Início com retomada | 01: `(641,100,1112,893)` | `qa-evidence/inicio-retomada-final.png` | `qa-evidence/qa-comparison-home.png` |
| Preparação, 100 peças e 32 encaixadas | 02: `(579,99,1007,894)` | `qa-evidence/preparacao-390-final.png` | `qa-evidence/qa-comparison-preparation.png` |
| Partida retomada, após “Ver o tabuleiro inteiro” | 03: `(578,89,1007,799)` | `qa-evidence/partida-390-final.png` | `qa-evidence/qa-comparison-game.png` |
| Entrada com falha de gravação | 03: `(1059,89,1497,799)` | `qa-evidence/falha-390-final.png` | `qa-evidence/qa-comparison-failure.png` |

O navegador informou viewport externo de 1280 × 720 e densidade 1. Algumas capturas nativas vieram em 1265 × 712 pixels; foram normalizadas para o viewport externo antes do recorte, a partir dos limites medidos do iframe. Para cobrir seus 844 pixels de altura, foram combinadas capturas do topo e da base. Os arquivos `*-bounds.json` registram os limites usados. Não houve redimensionamento do conteúdo do app por CSS para caber artificialmente na captura.

As comparações conjuntas têm 840 × 950 pixels. O recorte focado `qa-evidence/qa-foco-controles.png` (840 × 420) permite ler quantidade, seleção e progresso. A visão de entrega `qa-evidence/fluxo-implementado.png` reúne três capturas reais reduzidas e identificadas.

## Revisão das superfícies visuais

| Superfície | Resultado da comparação |
| --- | --- |
| Tipografia | Outfit nos títulos e Manrope nos controles, fontes locais da identidade existente. Hierarquia, pesos e quebras mantêm a leitura; título da preparação e ação principal não são truncados. A referência é um wireframe, portanto não se afirma equivalência de antialiasing ou família tipográfica da imagem gerada. |
| Espaçamento e composição | Margens de 20 pixels no celular, seis quantidades em grade 3 × 2 e progresso agrupado antes da ação. Rodapé fixo mantém continuar/recomeçar alcançáveis. No tablet, imagem e controles formam duas colunas. Sem sobreposição dos controles persistentes nos tamanhos verificados. |
| Cores e estados | Tokens jade, menta, âmbar e superfícies claras existentes. Seleção e ação principal usam jade com texto branco; falha e modo temporário têm aviso textual persistente. O verde substitui os tons neutros do wireframe de forma coerente com a marca. |
| Imagens e ícones | Fotografias reais da biblioteca, proporção preservada e recorte de capa nas miniaturas. Lago esmeralda usa o mesmo recurso existente na preparação e no tabuleiro. Ícones do sistema já adotado pelo jogo. Nenhuma fotografia do wireframe foi substituída por desenho em CSS ou imagem de interface rasterizada. |
| Conteúdo e ações | “Continuar montagem”, “Ver partidas em andamento”, “Ver todas as quantidades”, “Recomeçar” e as três escolhas da falha estão presentes. “Salvo neste navegador” só aparece após gravação confirmada; modo temporário informa que as alterações estão apenas na aba. Datas desconhecidas de partidas antigas não são inventadas. |

Diferenças esperadas ao aplicar o desenho ao produto existente: busca e filtros da biblioteca de 160 imagens continuam no início; missões, fotos e passaporte ficam em “Mais para explorar”. O tabuleiro conserva a câmera e o zoom confortável do jogo, com ação para ver tudo. A falha antes de entrar usa a fotografia como contexto em vez de simular uma partida ativa sob um modal. Todas as três saídas do wireframe permanecem explícitas. O tempo varia durante os testes; 32/100 peças é o estado comparável.

## Interações verificadas no navegador

Os dados usados em importação e retomada são sintéticos, contidos em `qa-fixtures/`. Nenhum progresso real do usuário foi usado ou alterado.

- Primeiro acesso → escolha → preparação → entrada → tabuleiro jogável.
- Importação pela interface de uma partida antiga: 32/100 peças, ordem salva, grupos soltos e tempo preservados na retomada.
- Troca para 300 peças e criação de outra tentativa, preservando a de 100 peças.
- Seletor completo das 14 quantidades, incluindo opções fora das seis escolhas rápidas.
- Voltar e avançar no navegador, retornando ao início e à tentativa correta.
- Segunda aba impedida de gravar; entrada com “Tentar novamente”, “Jogar só nesta aba” e “Voltar”.
- Entrada temporária com aviso persistente; recuperação após fechar a aba gravadora.
- Última peça de uma partida de 20 peças encaixada por teclado; tela de conclusão e XP preservados após recarregar, sem bônus duplicado.
- Nova montagem na origem final 8768; encerramento do tutorial; retorno e recarga mostram a tentativa salva.

Tamanhos inspecionados: 390 × 844, 320 × 568, 844 × 390, 768 × 1024 e 1280 × 720. Capturas adicionais de preparação pequena, horizontal e tablet estão em `qa-evidence/`. A captura tablet final mede 768 × 1024.

Acessibilidade observada: controles com nomes acessíveis, diálogos com título associado, ação de retorno nomeada, seleção das quantidades anunciada, instrução acessível no canvas e montagem por setas/Enter. A revisão não equivale a auditoria completa com leitor de tela, ampliação de texto e hardware físico.

## Verificações automatizadas

Passaram: `node checks.mjs`, `node comfort-checks.mjs`, `node adventure-checks.mjs`, `node journal-checks.mjs`, `node catalog-checks.mjs` e `node flow-checks.mjs`. Também passaram a verificação de sintaxe do módulo principal e `git diff --check`.

As novas verificações cobrem identidade exata por modalidade/data, retomada da ordem e dos grupos, migração sem mutar o original, geometria transferível, conclusão única, bônus diário e de rotação, falha de gravação preservando o último estado, formato inválido sem sobrescrita, conflito entre abas e modo temporário sem gravação implícita.

## Limites e refinamentos posteriores

- P3: testar sensação de arrastar, vibração, rotação física e atualização sobre um APK instalado em aparelho real. Esta etapa não gerou um pacote Android.
- O navegador de teste registrou, em algumas criações de aba, um erro de `MutationObserver.observe` sem arquivo ou pilha de origem. Os observadores do app estão protegidos contra alvo ausente, e uma instrumentação temporária da janela não capturou o erro. Isso sugere uma origem externa à janela, mas não a comprova. Os fluxos executaram normalmente; não se afirma ausência total de mensagens no console. A instrumentação temporária foi removida da entrega.
- A importação foi testada pela interface e a transferência tem teste automatizado de ida e volta. A espera pelo evento de download no navegador integrado não retornou um arquivo verificável; a saída real de exportação por esse navegador não foi certificada nesta revisão. A ponte Android permanece no projeto, sem teste de APK nesta etapa.
- Comparação de wireframe avalia hierarquia, conteúdo, estados e composição. Não há alegação de correspondência pixel a pixel com as pranchas ilustrativas.

## Checklist de entrega

- [x] Fluxo principal funcional e retomada real.
- [x] Estados de falha e modo temporário explícitos.
- [x] Dados legados e recompensas verificados.
- [x] Comparações visuais de referência e navegador abertas no mesmo quadro.
- [x] Revisão focada dos controles e tamanhos alternativos.
- [x] Correções P0/P1/P2 verificadas novamente.
- [x] Prévia local disponível; arquivos de revisão fora de `dist/`.

final result: passed
