# Pendências: informações para a academia confirmar

Levantamento feito em 12/12/2026 nas fontes públicas: Perfil da Empresa no Google Maps, Instagram @ct.fisico, Wellhub e Sindimar.

Itens **não confirmados** ficam ocultos no site. Depois de confirmar, publique pelo painel (`/admin`), indicado na coluna “Onde ajustar”.

## Já verificado e publicado

| Dado | Valor | Fonte |
| --- | --- | --- |
| Nome | CT Físico – Centro de Treinamento | Google, Instagram |
| Endereço | Av. Maria Fernandes Cavalari, 2022 – Jardim Morumbi, Marília – SP, 17526-431 | Google Maps |
| Telefone/WhatsApp | (14) 99772-2202 | Confirmado em 14/12/2026 (é o mesmo da bio do Instagram) |
| Nota | 4,7 com 241 avaliações | Google Maps, em 12/12/2026 |
| Horário | Seg a sex 5h–22h · Sáb 9h–12h · Dom fechado | Google Maps |
| Modalidades | Musculação, Funcional, Fitdance, G.A.P e Ritbox | Bio do Instagram |

## Divergências encontradas: confirmar com urgência

1. **Número de WhatsApp (resolvido em 14/12/2026).**
   - O número oficial é **(14) 99772-2202**, o mesmo do link da bio do Instagram, e o site já usa esse número.
   - O briefing e a ficha do Google traziam **(14) 99602-2442**. Peça à academia para atualizar o telefone na ficha do Google Maps, para os dois lugares mostrarem o mesmo número.
2. **Abertura em dias úteis.**
   - O Google informa **5h**; o Wellhub informa **6h**.
   - O site usa 5h. Ajuste no painel, em **Horários**.
3. **Bairro.**
   - O Google informa **Jardim Morumbi**.
   - O Wellhub e o Sindimar citam **Jardim Cavalari / Jardim Cavallari**.
   - O site usa Jardim Morumbi, o mesmo do Google.
   - Mantenha o mesmo bairro no site, no Google e nas plataformas parceiras, porque isso ajuda o SEO local.

## Conteúdo oculto aguardando aprovação

| Item | Situação | Onde ajustar |
| --- | --- | --- |
| **Planos e preços** | Mensal, Trimestral, Semestral e Anual cadastrados sem valor e ocultos. O site mostra “Consultar valores pelo WhatsApp”. | Painel → Planos |
| **Formas de pagamento e condições** | Não informadas | Painel → Planos |
| **Professores** | Nenhum cadastrado; a seção fica oculta. Precisa de nome, foto autorizada, formação e CREF. | Painel → Professores |
| **Personal trainer** | Citado no Wellhub; cadastrado e oculto | Painel → Modalidades |
| **Taekwondo, Zumba, Power Jump** | Citados em avaliações ou no Wellhub; não cadastrados | Painel → Modalidades |
| **Horários das turmas** (Funcional, Fitdance, G.A.P, Ritbox) | O site diz “Consulte os horários das turmas pelo WhatsApp” | Painel → Modalidades → Horários das turmas |
| **Aula experimental** | Não confirmada; o site oferece “Agendar visita” | Painel → Textos → “Oferece aula experimental” |
| **Wellhub / TotalPass** | A academia aparece como parceira no Wellhub; falta confirmar se o convênio está ativo | Painel → Textos |
| **Comodidades** (estacionamento, vestiário, chuveiro, armários, Wi-Fi, ar-condicionado, acessibilidade) | Todas ocultas. O Google indica entrada acessível para cadeirantes. | Painel → Textos → Estrutura e comodidades |
| **História, missão, diferenciais e tempo de mercado** | Ocultos | Painel → Textos → Destaques |
| **10 perguntas frequentes** (matrícula, documentos, idade mínima, avaliação física, acompanhamento, iniciantes, estacionamento, vestiário, cancelamento, pagamento) | Cadastradas sem resposta e ocultas | Painel → Perguntas frequentes |
| **Pontos de referência e estacionamento** | Vazios | Painel → Textos → Localização |
| **Depoimentos** | Nenhum publicado. Use só comentários reais com autorização do autor, ou ative a integração oficial do Google. | Painel → Avaliações, ou `.env` (Places API) |

## Arquivos e acessos necessários

- [ ] **Arquivo original da logo** (SVG, PDF/AI ou PNG grande com fundo transparente). Hoje o site usa o selo da foto de perfil do Instagram @ct.fisico redesenhado em vetor (`src/components/site/logo-badge.tsx`): mesmo desenho e cores, mas a única fonte pública tinha 150 px, então a tipografia é aproximada e a textura desgastada do "CT" foi omitida. Peça à academia para conferir. Com o arquivo original: envie em Painel → Galeria e cole o link em Textos → Logo.
- [ ] **Fotos reais da academia**: fachada, recepção, musculação, cardio, funcional, vestiários e estacionamento. As fotos atuais são ilustrativas (Unsplash), e o site avisa isso.
- [ ] Vídeo curto ou tour 360° (opcional).
- [ ] **Place ID do Google** e chave da Places API, para atualizar a nota e as avaliações automaticamente.
- [ ] **Domínio**: o site supõe `ctfisico.com.br`. Ajuste `NEXT_PUBLIC_SITE_URL`.
- [ ] Projeto **Supabase** criado e e-mail do administrador.
- [ ] IDs do **GA4** e do **Meta Pixel**, e a verificação do **Search Console**.
- [ ] **Razão social, CNPJ e e-mail para privacidade**, para a Política de Privacidade (`NEXT_PUBLIC_LEGAL_*`).
- [ ] Revisão da Política de Privacidade pela assessoria jurídica.
- [ ] Ferramenta de atendimento, agenda ou CRM a integrar, se houver (webhooks já prontos).

## Observações

- Nenhuma promoção, desconto ou condição comercial foi criada. Campanhas e cupons ficam vazios até a academia cadastrar.
- O site não promete posicionamento no Google. As boas práticas de SEO estão implementadas, mas o resultado depende de outros fatores.
