---
title: "Abrir e salvar"
description: "Como abrir desenhos e fotos, salvar arquivos .capy e trabalhar com vários desenhos abertos."
related: ["files/new", "files/export", "transform/move-transform", "start/undo"]
---

Os comandos desta página ficam no menu **Arquivo**. Em Esboço, abra-o pelo
**Menu principal** na barra de título.

## Abrir um desenho ou uma foto

Você pode abrir desenhos `.capy` e fotos nos formatos OpenEXR, TIFF, PNG, WebP, BMP, JPEG, GIF, HEIF e AVIF. Cada um abre em sua própria aba.

Arquivos do Photoshop (`.psd`, `.psb`), do Clip Studio (`.clip`) e do Procreate (`.procreate`) abrem como desenhos com camadas.

Faça uma das seguintes ações:

- Escolha **Arquivo > Abrir…**. Você pode escolher vários arquivos, exceto no Linux.
- Pressione **Ctrl+O**.
- Em Pintura e Foto, selecione **Abrir…** na barra Comandos.
- No editor web ou no Linux, arraste arquivos para o nome do desenho ou para as abas na barra de título.
- Se você instalou o editor web como aplicativo, abra um arquivo compatível com {appName} pelo sistema.

## Depois de abrir um arquivo de outro app

Se algo mudar ou for ignorado ao abrir um único arquivo com camadas, o relatório de importação aparece automaticamente. Escolha **Arquivo > Relatório de importação…** para vê-lo novamente.

Se o relatório mostrar uma imagem salva, selecione **Comparar** para vê-la sobre o desenho. **Usar imagem achatada** substitui as camadas importadas pela imagem salva. Você pode desfazer essa troca em uma etapa.

Veja [quais camadas e efeitos mudam na importação](/pt-BR/known-gaps/).

## Fotos

Uma foto é aberta como um novo desenho com uma camada de pintura com o nome do arquivo. O desenho mantém o tamanho original da foto, o perfil de cores e, por padrão, a profundidade de bits.

- Um GIF ou WebP animado abre no primeiro quadro.
- Uma foto pode ter até 32768 pixels de cada lado.
- Uma foto CMYK sem perfil de cor abre com o perfil US Web Coated CMYK.
- Não é possível abrir fotos HEIF e AVIF em HDR.

Com a opção **Fotos sem perfil** definida como **Perguntar** em
[Preferências](/pt-BR/docs/preferences/), uma foto sem perfil de cor abre a caixa de
diálogo **Escolher interpretação da imagem**.

## Importar imagens como camadas

Você pode adicionar imagens a um desenho como novas camadas.

Faça uma das seguintes ações:

- Escolha **Arquivo > Importar imagem como camada…**.
- Pressione **Ctrl+Shift+O**.
- Arraste imagens até a tela ou até uma linha do painel **Camadas**.

Cada imagem se torna uma [camada de objeto](/pt-BR/docs/layers/types/) com o nome do arquivo, acima da camada selecionada, com [alças de transformação](/pt-BR/docs/transform/move-transform/) para posicioná-la. Uma imagem maior que a tela é reduzida para caber.

Não é possível importar um arquivo `.capy`. No editor web, uma imagem pode ter até 512 MiB.

## Salvar

Faça uma das seguintes ações:

- Escolha **Arquivo > Salvar**.
- Pressione **Ctrl+S**.
- Em Pintura e Foto, selecione **Salvar** na barra de ferramentas Comandos.

### Salvar em Desenhos

**Salvar** mantém estes desenhos em **Desenhos**.

- Desenhos novos.
- Fotos e outros arquivos trazidos com **Importar** em **Desenhos**.
- Arquivos do Photoshop, Clip Studio e Procreate abertos com **Arquivo > Abrir…**.
- Arquivos `.capy` e fotos abertos com **Arquivo > Abrir…** em um navegador sem seletor de arquivos para salvar, como o Firefox ou o Safari.

No editor web, os desenhos de **Desenhos** ficam no navegador por padrão.

Escolha **Arquivo > Salvar uma cópia…** para criar um arquivo `.capy` separado. Os próximos
salvamentos continuam em **Desenhos**. No Firefox e no Safari, a cópia é baixada.

### Salvar arquivos abertos do disco

Esses passos valem nos aplicativos para computador e dispositivos móveis e nos navegadores com seletor de arquivos para salvar, como o Chrome e o Edge no computador.

- Em um arquivo `.capy` aberto, **Salvar** atualiza o arquivo que você abriu. O Chrome e o Edge podem pedir permissão na primeira vez que você salvar.
- Se você abrir uma foto com **Arquivo > Abrir…**, **Salvar** pede uma pasta e um nome para um novo
  arquivo `.capy` na primeira vez. Os próximos salvamentos atualizam esse `.capy`. O arquivo da foto
  original fica intacto.

Escolha **Arquivo > Salvar como…** para salvar em outro arquivo `.capy`. Se você salvar
pelo seletor de arquivos, **Salvar** passa a atualizar o novo arquivo.

![O menu Arquivo.](shot:files/file-menu)

**Salvar** não está disponível enquanto um recorte ou uma transformação está aberto.

## O que um arquivo .capy guarda

Um arquivo `.capy` mantém cada camada com sua máscara e ajustes, as imagens de origem incorporadas dos objetos e as texturas de Papel importadas, os filtros, as seleções e guias salvas, o espaço de cor, a profundidade de bits e a mistura, e os dados EXIF, XMP e IPTC de uma foto. Não mantém o histórico de desfazer, a visualização nem a seleção ativa.

## Desenhos somente para visualização

Um arquivo `.capy` que {appName} não pode editar, incluindo um arquivo de um formato mais recente incompatível ou um arquivo danificado, abre em um diálogo em vez de uma aba.

Selecione **Copy Original File…** para salvar o arquivo `.capy` original ou
**Export Preview Image…** para salvar a prévia em PNG. No editor web, cada botão inicia um
download.

## Abas de desenho

![Três abas de desenho na barra de título, uma marcada como não salva.](shot:files/drawing-tabs)

A barra de título mostra uma aba para cada desenho aberto. Com um só desenho
aberto, ela mostra em vez disso o nome e o tamanho do desenho.

Selecione uma aba para passar ao desenho dela ou use estas teclas:

| Para | Editor web | Linux |
| --- | --- | --- |
| Mostrar o desenho anterior | **Alt+Page Up** | **Ctrl+Page Up** ou **Ctrl+Shift+Tab** |
| Mostrar o próximo desenho | **Alt+Page Down** | **Ctrl+Page Down** ou **Ctrl+Tab** |
| Abrir a lista Desenhos | **Ctrl+Alt+D** | **Ctrl+Shift+A** |

No editor web, arraste uma aba para o lado para reordenar as abas.

Um ● antes do nome indica alterações não salvas. Quando a barra de título é
estreita, as abas viram um único botão que abre a lista Desenhos.

Cada aba mantém seu histórico de desfazer, visualização e seleção. As abas não fazem parte de um espaço de trabalho.

## Desenhos…

![A lista Desenhos com três desenhos.](shot:files/drawings-list)

Você pode ver todos os desenhos abertos em uma lista.

Faça uma das seguintes ações:

- Escolha **Arquivo > Desenhos…** ou **Janela > Desenhos…**.
- No editor web, clique com o botão direito em uma aba.

Selecione uma linha para passar ao desenho dela, arraste a alça à esquerda para
reordenar ou selecione **×** para fechar o desenho. A ordem das abas tem seus
próprios **Desfazer ordem das abas** e **Refazer ordem das abas** na parte de
baixo da lista.

## Fechar um desenho

Faça uma das seguintes ações:

- Escolha **Arquivo > Fechar**.
- Pressione **Ctrl+W**. No editor web, pressione **Ctrl+Alt+W**.
- Selecione **×** na aba do desenho.

Se o desenho tiver alterações não salvas, uma caixa de diálogo pergunta "Salvar
alterações em “*nome*”?", com **Cancelar**, **Descartar alterações** e **Salvar**.

Quando você fecha o último desenho, o editor web abre um novo desenho em branco.
No Linux, a janela fecha.

## Reabrir depois de reiniciar

Todos os desenhos abertos, salvos ou não, reabrem na próxima vez que você inicia
o {appName}, cada um com seu histórico de desfazer, visualização, seleção e
última exportação. Fechar o {appName} não pede para salvar.

No editor web, apagar os dados do site exclui os desenhos não salvos.

Depois que o {appName} fecha inesperadamente, os desenhos reabertos mostram
"(recuperado)" depois do nome até você salvá-los.

## Nova janela

No Windows, no macOS, no Linux e no iPad, **Arquivo > Nova janela**
(**Ctrl+Shift+N**) abre outra janela com seus próprios desenhos.
