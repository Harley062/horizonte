# Horizonte para Android

Aplicativo Android com o jogo completo empacotado localmente. Não carrega o site publicado: HTML, módulos, fontes e 160 imagens acompanham o APK. O identificador é `com.horizonte.paisagens`, versão 1.5.0 (código 9), Android 7.0/API 24 ou superior, com Android System WebView atualizado. Não há código nativo específico de uma arquitetura; o mesmo APK atende ARM e x86.

O aplicativo mantém a identidade Horizonte UI v2, peças de 20 a 1.000, embaralhamento, XP em blocos de dez, grupos, mapas, filtros e temas. A versão 1.1 acrescenta peças maiores na bandeja, desfazer movimentos soltos, recolher peças e controlar a vibração. O progresso usa o armazenamento privado do WebView e permanece após fechar e abrir. Instale sobre a versão 1.0, sem desinstalar: a assinatura, o identificador e a origem do armazenamento foram preservados. Desinstalar o aplicativo apaga os dados locais.

A versão 1.2 acrescenta fotos locais com orientação EXIF, três destinos com paisagens extras nos níveis 2–4, sons ambientes sintetizados e volume próprio, cronômetro opcional, rotação em partidas separadas, tutorial interativo e pinça ancorada. Instale sobre a versão 1.0 ou 1.1. A suíte adventure verifica a atualização 1.1 → 1.2, foto pelo seletor, partida de 1.000 peças, eventos reais de dois toques, bônus de rotação, desbloqueio e transferência com foto.

A versão 1.3.0 incorpora a interface publicada no commit web `91774e76fa99408bd509436598f8e1dbd90edb2a`: início com paisagens em destaque, nível no cabeçalho, ação de jogar ao alcance do polegar, montagem em verde escuro e bandeja clara. Ajustes usam as abas Jogar, Som e Progresso, com a ação de fechar fixa. O módulo de apresentação preserva os elementos, eventos e armazenamento existentes. Pode ser instalada sobre a versão 1.2.0 usando a mesma assinatura.

Em Ajustes > Progresso, salve ou abra um arquivo JSON para transferir manualmente a jornada entre site e APK. O seletor de documentos do Android usa apenas o arquivo escolhido, sem permissão geral de armazenamento. A importação exige conferência, valida até 4 MB, mantém o maior XP e a partida mais avançada e guarda uma cópia para desfazer. Não há sincronização automática por conta.

## Construir

Com JDK 17, SDK Android 36, Gradle 8.14.3 e a licença do SDK já aceita. No Windows, coloque o checkout em um caminho sem acentos, conforme a exigência do plugin Android:

```powershell
./build.ps1 -WithTests
```

O script copia `../dist/`, incluindo a identidade visual, e compila o APK release assinado. Depois da primeira compilação, os recursos também estão em `app/src/main/assets/`. A chave privada está em `.signing/horizonte.jks`; a senha é protegida pelo Windows DPAPI para este usuário em `.signing/password.dpapi`. Esses arquivos não acompanham a distribuição. Preserve a chave e a senha original para assinar atualizações compatíveis. Não substitua a chave de uma versão já instalada.

O caminho de SDK é local e fica em `local.properties`. O Gradle também pode ser aberto no Android Studio. A saída é `app/build/outputs/apk/release/app-release.apk`. A instrumentação é compilada em um APK de teste separado, que não deve ser entregue como o jogo.

## Implementação

O conteúdo local é servido pelo [WebViewAssetLoader](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content), com origem HTTPS estável e MIME explícito para `.mjs`. O aplicativo não solicita a permissão INTERNET. Links de créditos podem abrir o navegador externo quando tocados. O botão Voltar fecha o painel ou retorna às paisagens; girar a tela preserva o WebView. As margens nativas acomodam as barras de sistema e recortes da tela.

A assinatura é verificada com [apksigner](https://developer.android.com/tools/apksigner). A instrumentação verifica recursos offline, fontes, início e retomada, embaralhamento, nove peças sem XP e o bônus na décima, além de persistência após recriar a Activity. Os testes são executados em emulador isolado; não substituem testes com o dedo em aparelhos físicos.

A suíte `comfort` do mesmo runner verifica a atualização 1.0 → 1.1 com dez peças e 50 XP, transferência pelo seletor de documentos, arquivo inválido, prévia, combinação sem duplicação, restauração, tamanho maior e movimentos por eventos de toque com desfazer e recolhimento. O ContentProvider usado para arquivos de teste existe apenas no APK separado de instrumentação. A versão entregue não contém esse provedor.

A suíte `interface` verifica a atualização 1.2.0 → 1.2.1 com dez peças e 50 XP, recursos offline, jornada no cabeçalho, abas acessíveis, posição estável do rodapé, configurações de peças e som, exportação nativa pela aba Progresso, botão Voltar, montagem sem transbordar a tela, embaralhamento e preferências após reiniciar. As capturas de teste ficam no diretório externo privado do aplicativo, com alternativa no cache caso o armazenamento externo esteja indisponível.

A versão 1.3 entrega100 imagens locais, busca e seletor de temas, passaporte, missões diárias e da jornada e conclusão em cartão. A suíte journal verifica a migração da versão 1.2.1 com dez encaixes/50XP, as imagens offline, objetivos, resgates e exportação/importação sem duplicar recompensas. build.ps1 aceita -GameSource para compilar uma cópia imutável do dist correspondente ao commit publicado.

A versão 1.3.1 adapta a montagem à altura visível, usa bandeja lateral na horizontal e agrupa opções secundárias. A suíte responsive verifica a atualização da 1.3.0, rotações reais, preservação do zoom e seleção, 1.000 peças, ajustes e controles dentro da tela.

A versão 1.3.2 inclui 160 imagens offline e filtro Novidades com 60 adições. A suíte library verifica preservação da 1.3.1, decodificação de todas as fotos, seleção e montagem de imagens novas, passaporte e transferência do progresso.


## Versão 1.4.0

Início com retomada, preparação separada da paisagem, 14 quantidades, retomada sem embaralhar a ordem salva e entrada com recuperação de falhas. O salvamento usa a mesma chave horizonte-v1 e a mesma origem HTTPS local. Instale sobre a versão anterior sem desinstalar.

Para reutilizar uma assinatura original guardada fora do repositório: ./build.ps1 -WithTests -SigningDirectory <pasta-da-assinatura>. A pasta deve conter horizonte.jks e password.dpapi deste usuário Windows. Nenhuma chave ou senha acompanha o GitHub.

A suíte atual é selecionada com o argumento de instrumentação -e suite flow. Ela verifica a atualização de 1.3.2, retomada, dificuldades independentes, 14 quantidades, rotação da tela, falha de gravação, modo temporário e recuperação explícita. flow-seed prepara apenas dados sintéticos antes da atualização, em um emulador isolado. As demais suítes documentam versões anteriores e seus seletores antigos.


## Versão 1.5.0

Bandeja virtual contínua, filtros e posição retomáveis, pinça ancorada, duplo toque, arraste com cancelamento e recuperação da gravação no retorno da Activity. A suíte mobile injeta toques com TOOL_TYPE_FINGER, verifica partidas de 1.000 peças com janela de renderização limitada, rotação, arraste real, pinça sem encaixe acidental, gravações adiadas e salvamento após callbacks de pausa/retomada. Os registros e limites estão em ../mobile-validation.md.
