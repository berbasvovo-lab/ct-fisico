# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: moradores de Marília – SP, principalmente da região do Jardim Morumbi, que estão procurando uma academia. Comparam opções e decidem se vão visitar ou se matricular, quase sempre pelo celular. O trabalho deles no site: entender se a academia serve para a rotina (horários, modalidades, localização) e falar com a recepção pelo WhatsApp.

Secundários (não confirmados como foco): alunos atuais conferindo horários e contato.

## Product Purpose

Site oficial da academia CT Físico (Centro de Treinamento Físico), em Marília – SP. Existe para transformar quem procura academia na região em visita agendada ou conversa no WhatsApp. Sucesso = pedidos de visita, cliques no WhatsApp e contatos (medidos no painel administrativo).

## Positioning

Confirmado pelo responsável pelo site:
- Horário amplo: segunda a sexta das 5h às 22h (Google) e sábado de manhã.
- Musculação durante todo o horário de funcionamento e aulas coletivas (Funcional, Fitdance, G.A.P e Ritbox) no mesmo lugar.

Não usar outros diferenciais sem confirmação da academia.

## Operating Context

- Contato e conversão acontecem pelo WhatsApp (14) 99602-2442; agendamento de visita pelo formulário do site, que gera a mensagem.
- Instagram @ct.fisico é o canal público principal da academia.
- Avaliação no Google: 4,7 com 241 avaliações.
- Endereço: Av. Maria Fernandes Cavalari, 2022 – Jardim Morumbi, Marília – SP.
- Conteúdo editável por painel administrativo (Supabase); itens não confirmados ficam ocultos até a academia aprovar.

## Capabilities and Constraints

- Stack existente: Next.js (App Router), React, TypeScript, Tailwind, shadcn/ui, Motion, Supabase, deploy na Vercel.
- Quem constrói o site não é a academia: preços, professores, depoimentos, promoções, aula experimental, Wellhub/TotalPass e comodidades precisam de aprovação da academia antes de aparecer.
- Divergências abertas (ver PENDENCIAS.md): número de WhatsApp (99602-2442 vs 99772-2202 no Instagram), abertura às 5h (Google) vs 6h (Wellhub), bairro Jardim Morumbi vs Jardim Cavalari.
- Proibido: inventar preços, descontos, professores, avaliações, serviços ou benefícios; prometer posição no Google; dados pessoais em localStorage; chaves secretas no frontend.
- Idioma: português do Brasil.

## Brand Commitments

- Nome: CT Físico – Centro de Treinamento.
- Logo: selo circular preto com "CENTRO DE TREINAMENTO" em arco, "CT" vermelho, "F" preto e "FISICO" (redesenhado em vetor a partir do Instagram; arquivo original pendente).
- Cores da marca: preto, vermelho e branco.
- O brief pede evitar aparência genérica de IA, excesso de gradientes, emojis, neon exagerado e animações desnecessárias.

## Evidence on Hand

- Dados verificados: nota 4,7 / 241 avaliações no Google, endereço, telefone, horários, modalidades listadas no Instagram.
- Fotos atuais são ilustrativas (Unsplash, marcadas como tal). Não há fotos reais da academia, depoimentos autorizados, lista de professores nem tabela de preços. Não fabricar nenhum desses.

## Product Principles

1. Só informação verdadeira e verificável; o que não foi confirmado fica oculto, não inventado.
2. Cada página leva a um próximo passo concreto: agendar visita ou falar no WhatsApp.
3. Mobile first: a maioria decide pelo celular, perto da academia.
4. Mostrar o que é diferente de fato: horário amplo e musculação com aulas no mesmo lugar.
