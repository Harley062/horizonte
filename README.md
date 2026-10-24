# Horizonte

Jogo de quebra-cabeças de paisagens para navegadores de celular e computador.

## Jogar

Abra o link publicado. Escolha uma das 10 paisagens e uma quantidade: 20, 30, 40, 60, 80, 100, 150, 200, 300, 400, 500, 600, 750 ou 1000 peças.

Toque em uma peça da bandeja e no seu lugar no tabuleiro. No computador, também é possível arrastar a peça. Use o zoom, o filtro de bordas, a imagem de referência e as dicas. As setas laterais trocam páginas de 24 peças; a bandeja também desliza.

## Jornada

- 50 XP a cada bloco de 10 peças encaixadas. A barra de XP fica parada entre os blocos.
- Bônus de conclusão de 2 XP por peça da paisagem.
- Meta diária de 20 encaixes, com recompensa de 50 XP uma vez por dia.
- Cada nível exige mais experiência: 100 XP para chegar ao nível 2 e mais 50 XP por nível seguinte.
- Seis conquistas e coleção das 10 paisagens.
- Progresso, experiência e partidas salvos no armazenamento local do navegador. Cada aparelho e navegador tem seu próprio progresso.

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

As verificações cobrem as 14 contagens em três proporções de imagem, encaixes correspondentes, reconstrução a partir da semente, limites de posição, 1.000 transições de XP e limites dos níveis. A interface foi verificada no navegador com uma partida de 20 peças concluída, retomada após recarga e uma partida de 1.000 peças, incluindo zoom e filtro de bordas.

## Imagens

Sete fotografias foram obtidas do Pexels. Autores e páginas originais estão na tela “Sobre as imagens” do jogo. Licença: https://www.pexels.com/license/

As três paisagens `alpine.png`, `tropical.png` e `sakura.png` foram criadas com a ferramenta integrada de geração de imagens da OpenAI, sem usar a API ou uma chave do usuário. As instruções finais usadas estão em `image-prompts.json`. Os arquivos finais estão em `dist/assets/` e são distribuídos junto deste projeto.

Esta versão é um jogo para navegador com layout para celular. Não inclui um pacote nativo para lojas Android ou iOS.
