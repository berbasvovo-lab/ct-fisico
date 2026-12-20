# Pendências: informações para a academia confirmar

Levantamento feito em 19/12/2026 nas fontes públicas da **Academia Oficial Fit** (Rua João Bernardo Filho, 31, Marília – SP).

Todos os dados do site ficam em `src/config/academia.ts`. O que não foi confirmado está com `published: false` e não aparece.

## Publicado e onde foi verificado

| Dado | Valor | Fonte |
| --- | --- | --- |
| Endereço | Rua João Bernardo Filho, 31 – Jardim Nazareth, Marília – SP, 17512-759 | Google Maps, Wellhub, página de vendas |
| Telefone e WhatsApp | (14) 99754-9577 | Google Maps, Wellhub, link da bio do Instagram |
| Coordenadas | -22.1531828, -49.9512708 | Ficha do Google Maps |
| Horário | Seg a sex 06h–10h e 16h–21h · Sáb 08h–11h · Dom fechado | Google Maps e Wellhub |
| Modalidades | Funcional e Kickboxing | Informado pelo responsável do projeto (o Wellhub e a página de vendas mostram outras, ver item 9) |
| Comodidades | Armários, chuveiros, itens de higiene pessoal, Wi-Fi | Wellhub |
| Nota no Google | 4,9 com 27 avaliações | Google Maps, em 19/12/2026 |
| Nota no Wellhub | 4,71 com 21 avaliações (o briefing trazia 4,65 com 17) | Wellhub, em 19/12/2026 |
| Planos | Fit Mensal R$ 129,90 · Fit Recorrente Semestral R$ 99,90/mês (total R$ 599,40) · adesão R$ 50,00 | <https://venda.nextfit.com.br/oficialfit> |
| Aula experimental | Agenda online ativa | Link da bio do Instagram |
| Logotipo e cores | Preto, branco e verde vivo | Instagram, Facebook e fachada |

## Confirmar com a academia

1. **Autorização** para usar nome, logotipo e, depois, publicar o site.
2. **Planos e preços.** Conferir os valores, a taxa de adesão, o que cada plano inclui e se existe plano **anual** fora da promoção de novembro/2026 (R$ 69,90/mês em média). A promoção já acabou e não está no site.
3. **Aula experimental.** É gratuita? Quais horários aceitam?
4. **Telefones antigos.** Guias comerciais mostram (14) 99134-6544, (14) 3113-9339 e (14) 3306-8900. Pedir a correção se não valerem mais.
5. **Bairro.** Google, Wellhub e página de vendas usam Jardim Nazareth; posts do Instagram citam **Altos do Palmital**.
6. **Nome principal.** "Academia Oficial Fit" (Wellhub) ou "Oficial Fit - Centro de Treinamento Personalizado" (Google e fachada).
7. **E-mail.** Há dois públicos: `academiaoficialfit.marilia@gmail.com` e `academia.oficialfitmarilia@gmail.com`. Nenhum foi colocado no site.
8. **Professores.** Comentários no Google citam "Henrique". Faltam nome completo, CREF, foto e autorização; a seção fica oculta.
9. **Modalidades.** O site mostra só Funcional e Kickboxing. O Wellhub ainda lista Musculação e Fisiculturismo, e a página de vendas lista Musculação: pedir a atualização. Confirmar os dias e horários de cada aula, quais modalidades entram em cada plano e quais o Wellhub cobre.
10. **Benefícios.** Avaliação física com bioimpedância, avaliação nutricional, pausa do plano e 10% de desconto em produtos apareceram só na promoção de novembro.
11. **História, estacionamento, acessibilidade, formas de pagamento, cancelamento, documentos, idade mínima e TotalPass.**
12. **Feriados**, para o aviso de horário especial.

## Arquivos e acessos necessários

- [ ] **Logotipo original** (SVG, PDF/AI ou PNG grande). O atual foi vetorizado a partir da imagem pública de 300 px.
- [ ] **Fotos autorizadas**: fachada, recepção, interior, equipamentos e equipe. Existem fotos reais no Wellhub e no Google, mas em baixa resolução (até 639 px) e sem autorização de uso. As atuais são ilustrativas.
- [ ] **Comentários de alunos** autorizados, ou chave da Places API para puxar os do Google.
- [ ] **Domínio**, para `NEXT_PUBLIC_SITE_URL`.
- [ ] Projeto **Supabase** próprio, se quiser o painel administrativo.
- [ ] **Razão social, CNPJ e e-mail de privacidade** para a Política de Privacidade (`NEXT_PUBLIC_LEGAL_*`), com revisão jurídica.
- [ ] IDs do GA4, Meta Pixel e Search Console, se forem usados.

## Para publicar como site oficial

Mude `demonstracao` para `false` em `src/config/academia.ts`. Isso libera a indexação e tira o aviso de demonstração do rodapé.

## Imagens ilustrativas (Unsplash, uso comercial gratuito)

| Arquivo em `public/academia/` | ID da foto |
| --- | --- |
| hero.webp | 1754475172820-6053bbed3b25 |
| sobre.webp | 1709315969349-1a43dea3efdc |
| funcional.webp | 1669322779651-5ca89652492e |
| kickboxing.webp | 1575800605380-ca1d27744f2c |
| galeria-halteres.webp | 1576678927484-cc907957088c |
| galeria-barras.webp | 1722925541321-f52d45b29c17 |
| galeria-rack.webp | 1674834727206-4bc272bfd8da |
| galeria-treino.webp | 1723117418183-2422c62a5a75 |
