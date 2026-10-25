# Validação da versão 1.4.0

## Resultado

As seis suítes JavaScript passaram e o APK release assinado passou pela atualização de 1.3.2 para 1.4.0 em um emulador Android 16 isolado. Os dados usados são sintéticos; nenhum progresso de um aparelho do usuário foi alterado.

## APK

- Aplicativo: `com.horizonte.paisagens`.
- Versão: `1.4.0`, código `8`; anterior `1.3.2`, código `7`.
- SDK mínimo 24; alvo 36.
- Certificado SHA-256, igual ao APK anterior: `16005b8bd8bea6b55e65fe98bc2d2fe59ac157b59e94c634a1c9e2a3cfaed8da`.
- APK SHA-256: `0694bc1edb6f5b797e99bc51f14875436857d7f7ba766206b90bc108c20d4b34`.
- Os 206 arquivos do runtime em `dist/` foram comparados byte a byte com os recursos empacotados no APK e são idênticos.
- APK sem chave de assinatura, senha, fixtures ou provedor da instrumentação. O APK de teste é separado e não é distribuído.
- A compilação foi realizada em um diretório sem acentos, como exige o plugin Android neste Windows. O script usa a assinatura original por `-SigningDirectory`, sem copiá-la para o projeto.

## Teste da atualização

1. Instalado o APK 1.3.2 assinado original em um emulador exclusivo de teste.
2. A suíte `flow-seed` registrou uma tentativa antiga com 32/100 peças, 150 XP, ordem invertida, grupo solto de duas peças e 760 segundos.
3. Instalado o novo APK com `adb install -r`, sem desinstalar o anterior.
4. Executada a suíte de instrumentação `flow` contra o APK release instalado.

Resultado da instrumentação: `PASS`, `INSTRUMENTATION_CODE: -1`.

Foram verificados catálogo offline de 160 imagens, fontes locais, Web Locks disponível no WebView, retomada exata com grupos/ordem/tempo/XP, identidade da tentativa, 14 quantidades, dificuldade independente de 300 peças, rotação real entre retrato e paisagem e controles dentro da tela. O botão Voltar nativo foi verificado na preparação e na falha de entrada.

A falha de escrita foi injetada no armazenamento do emulador. A tentativa anterior permaneceu intacta. O modo temporário foi escolhido explicitamente; mesmo após o armazenamento voltar a funcionar, novas montagens nessa aba não foram gravadas automaticamente. A ação explícita de tentar salvar recuperou a gravação. Ao recriar a Activity, o cartão de retomada apresentou novamente 32/100 peças.

A primeira captura foi descartada por estar encoberta por um aviso de System UI do emulador. O teste de captura exige foco da janela do jogo e espera a composição antes de registrar a tela. Capturas reais do emulador: `qa-evidence/android-1.4.0/flow-home.png`, `flow-preparation.png`, `flow-game.png` e `flow-save-failure.png`.

## Verificações JavaScript

Passaram `checks.mjs`, `comfort-checks.mjs`, `adventure-checks.mjs`, `journal-checks.mjs`, `catalog-checks.mjs` e `flow-checks.mjs`. A revisão visual do navegador e suas limitações estão em `design-qa.md`.

## Limites

O teste Android foi executado em emulador, com WebView atualizado. Fluidez de arraste, áudio e vibração em aparelhos físicos ainda precisam de avaliação. Esta execução verificou o novo fluxo e a atualização; não voltou a executar todas as suítes históricas, cujos seletores correspondem às versões anteriores da interface. A transferência manual conserva seus testes JavaScript; o seletor nativo de exportação não foi exercitado novamente nesta versão.
