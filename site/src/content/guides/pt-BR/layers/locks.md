---
title: "Bloqueios de camada"
description: "Os quatro bloqueios de camada e o que cada um impede."
related: ["layers/settings", "layers/panel", "layers/merging", "transform/move-transform"]
---

Os bloqueios impedem que partes de uma camada sejam alteradas. Os quatro
bloqueios são independentes, e você pode ativar vários ao mesmo tempo.

## Bloqueio alfa

Você pode bloquear a transparência de uma camada de pintura. Assim, os pincéis
mudam apenas os pixels que já estão pintados.

Faça uma das seguintes ações:

- Selecione a camada e depois selecione **Bloqueio alfa** no cabeçalho do painel Camadas.
- Abra o menu da camada e escolha **Configurações da camada > Bloqueio alfa**.
- Deslize a linha para a direita com uma caneta ou um dedo.

Enquanto o Bloqueio alfa está ativado, um ícone de bloqueio alfa aparece à
direita da linha.

**Preencher** e **Degradê** também preservam a transparência, e a **Borracha**
não tem efeito.

## Bloquear posição

Você pode fixar uma camada no lugar e continuar pintando nela. A camada não pode
então ser movida, transformada nem alinhada. Em um grupo, o bloqueio vale para
todas as camadas dentro dele.

Abra o menu da camada e escolha **Configurações da camada > Bloquear posição**.

## Bloquear pixels

Você pode proteger a tinta de uma camada de pintura e ainda movê-la. Não é
possível pintar, apagar nem recortar os pixels dela, e a camada não pode ser
mesclada.

Abra o menu da camada e escolha **Configurações da camada > Bloquear pixels**.

Enquanto um desses bloqueios está ativado, um ícone de cadeado vazado aparece na
linha.

## Bloquear edição

Você pode bloquear uma camada para que ela não possa ser pintada nem alterada.

Faça uma das seguintes ações:

- Selecione a camada e depois selecione **Bloquear edição** no cabeçalho do painel Camadas.
- Abra o menu da camada e escolha **Configurações da camada > Bloquear edição**.
- Em uma camada de seleção, escolha **Bloquear edição** no menu dela.

Quando uma camada está bloqueada, um ícone de cadeado aparece na linha dela.

Não é possível pintar, renomear, excluir ou mascarar uma camada bloqueada, mudar
a opacidade ou o modo de mesclagem dela, nem adicionar um filtro a ela. Bloquear
um grupo bloqueia todas as camadas dentro dele. Não é possível desativar
**Bloquear edição** em uma camada dentro de um grupo bloqueado.
