# Horizonte

Jogo de quebra-cabeças de paisagens para navegadores de celular e computador.

## Jogar

Abra o link publicado. Escolha uma das 10 paisagens e uma quantidade: 20, 30, 40, 60, 80, 100, 150, 200, 300, 400, 500, 600, 750 ou 1000 peças.

Arraste uma peça para cima para levantá-la da bandeja. Deslize para os lados para percorrer a bandeja. As peças encaixam quando chegam perto do lugar correto; peças vizinhas podem ser conectadas fora do encaixe e movidas juntas. Você também pode tocar em uma peça e no seu lugar no tabuleiro. Use o zoom, a organização por cor e região, o filtro de bordas, a imagem de referência e as dicas. As setas laterais trocam páginas de 24 peças. As barras de rolagem ficam invisíveis, preservando os gestos, a roda do mouse e o teclado.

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
```

As verificações cobrem as 14 contagens em três proporções de imagem, encaixes correspondentes, reconstrução a partir da semente, limites de posição, 1.000 transições de XP, limites dos níveis, união e encaixe magnético de grupos, retomada das peças soltas, filtros e escolha diária determinística. No navegador com tela de 390 × 844, foram verificados arraste e união de duas peças, encaixe do grupo, retomada após recarga, XP na décima peça, bloqueio e equipamento das recompensas, conclusão e repetição do desafio diário sem duplicar bônus e filtros em uma partida de 1.000 peças. O arraste foi exercitado com ponteiro de mouse; os gestos de toque ainda precisam de uma verificação em celular físico.

## Imagens

Sete fotografias foram obtidas do Pexels. Autores e páginas originais estão na tela “Sobre as imagens” do jogo. Licença: https://www.pexels.com/license/

As três paisagens `alpine.png`, `tropical.png` e `sakura.png` foram criadas com a ferramenta integrada de geração de imagens da OpenAI, sem usar a API ou uma chave do usuário. As instruções finais usadas estão em `image-prompts.json`. Os arquivos finais estão em `dist/assets/` e são distribuídos junto deste projeto.

Esta versão é um jogo para navegador com layout para celular. Não inclui um pacote nativo para lojas Android ou iOS.
