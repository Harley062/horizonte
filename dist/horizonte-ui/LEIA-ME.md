# Horizonte UI v2

Tema visual pronto para a estilização do Horizonte existente. A evolução usa títulos em Outfit, interface em Manrope, jade, menta e âmbar, botões com relevo discreto e um novo emblema ilustrado.

## Aplicar no jogo atual

1. Copie esta pasta para `dist/horizonte-ui/`, ao lado de `style.css`.
2. No `index.html`, carregue o tema depois da folha atual:

```html
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="horizonte-ui/theme.css">
```

O tema já estiliza as classes atuais do jogo: cabeçalho, marca, botões, opções de peças, galeria, desafio diário, XP, tabuleiro, bandeja de peças, conquistas, recompensas e diálogos. Não precisa trocar as classes do HTML. Preserve a estrutura das subpastas para que fontes e imagens carreguem.

Para o ícone da aba:

```html
<link rel="icon" href="horizonte-ui/assets/app-icon-192.png" type="image/png">
<meta name="theme-color" content="#153E36">
```

## O que consumir

| Arquivo | Uso |
| --- | --- |
| `theme.css` | Entrada para estilizar o jogo existente. |
| `tokens.css` | Cores, tipografia, espaçamentos, cantos, sombras e animação. |
| `components.css` | Classes reutilizáveis `.hz-button`, `.hz-card`, `.hz-chip`, `.hz-badge`, `.hz-input` e `.hz-progress`. |
| `tokens.json` | Valores resolvidos para outras ferramentas ou plataformas. |
| `theme.ts` | Os mesmos valores em um objeto TypeScript tipado. |
| `assets/` | Emblema com fundo transparente e ícones em PNG. |
| `fonts/` | Fontes locais e suas licenças. Sem dependência de serviço externo em tempo de execução. |
| `preview/` | Capturas reais do tema aplicado à cópia local do jogo. |

## Componentes novos

```html
<button class="hz-button">Começar a montar</button>
<button class="hz-button hz-button--secondary">Continuar</button>
<button class="hz-button hz-button--reward">Ver conquista</button>
<button class="hz-button" disabled>Indisponível</button>
<button class="hz-button" aria-busy="true">Preparando...</button>
<button class="hz-chip" aria-pressed="true">20 peças</button>
<span class="hz-badge hz-badge--reward">+50 XP</span>
<progress class="hz-progress" value="14" max="20" aria-label="14 de 20 peças"></progress>
```

O estilo reage a `disabled`, `aria-busy`, `aria-pressed`, `aria-invalid` e ao foco por teclado. O código do app continua responsável por atualizar esses atributos e valores. `.hz-progress--xp` usa âmbar para diferenciar XP de montagem.

## Orientações visuais

- Ação principal: jade com texto claro. Acentos de recompensa: âmbar com texto verde escuro.
- Texto normal: floresta. Texto secundário: cinza esverdeado. Evite texto âmbar sobre o fundo claro.
- Imagens de paisagens continuam protagonistas. O emblema ilustrado serve para marca e ícone.
- Controles principais: 48 px ou mais. Corpo: 14 a 16 px. Rótulos curtos: 12 px.
- Movimento discreto, com alternativa para quem prefere reduzir animações.
- Temas de tabuleiro desbloqueados (areia e noite) mantêm variantes próprias.

## Compatibilidade e prévia

Preparado a partir do HTML/CSS do Horizonte disponível em 23/10/2026. Como o jogo continua sendo desenvolvido no outro chat, classes novas podem precisar de pequenos ajustes.

O pacote foi aplicado a uma cópia local para conferir o resultado. O jogo publicado e os arquivos da implementação original permanecem sob controle daquele projeto.

## Créditos dos recursos

Manrope e Outfit: Google Fonts, licenças OFL incluídas.

- https://fonts.google.com/specimen/Manrope
- https://fonts.google.com/specimen/Outfit

As novas imagens foram criadas com o gerador integrado de imagens. Os prompts completos estão em `prompts.txt`. As paisagens vistas nas capturas pertencem ao jogo existente e mantêm os créditos daquele projeto.
