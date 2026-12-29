-- Foco em Recife: dados da corretora, dois lançamentos da MRV e campos usados pelo SEO.
-- Textos que já foram editados no admin não são sobrescritos (ver os WHERE).

ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS email VARCHAR(190) NOT NULL DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS approach TEXT NOT NULL DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS google_verification VARCHAR(120) NOT NULL DEFAULT '';
ALTER TABLE properties ADD COLUMN IF NOT EXISTS legal TEXT NOT NULL DEFAULT '';
ALTER TABLE property_photos ADD COLUMN IF NOT EXISTS alt VARCHAR(160) NOT NULL DEFAULT '';

UPDATE site_settings SET email = 'mariatereza.consultora@gmail.com' WHERE email = '';
UPDATE site_settings SET photo_url = '/seed/maria-tereza-corretora-recife.jpg' WHERE photo_url = '';
UPDATE site_settings SET headline = 'Imóveis em Recife, da zona sul à zona norte'
 WHERE headline = 'Imóveis à beira-mar no litoral de Pernambuco e Alagoas';
UPDATE site_settings SET about = 'Muito prazer, sou Maria Tereza.

Sou corretora de imóveis, avaliadora imobiliária e profissional apaixonada por pessoas, relacionamentos e oportunidades.

Acredito que o mercado imobiliário vai muito além de vender ou alugar um imóvel. Trata-se de compreender sonhos, identificar necessidades e oferecer caminhos seguros para decisões importantes.

Minha atuação é pautada pelo comprometimento, pela transparência e pelo atendimento próximo a cada cliente.'
 WHERE about LIKE 'Atendo quem procura um imóvel para morar, passar temporadas%' OR about = '';
UPDATE site_settings SET approach = 'Atendimento com propósito e confiança.

Cada cliente tem uma história e cada negociação exige atenção individualizada.

Meu compromisso é acompanhar cada etapa, desde o primeiro contato até a concretização do negócio, oferecendo orientação, clareza e dedicação.'
 WHERE approach = '';

INSERT INTO properties (slug, title, summary, description, stage, kind, city, state, neighborhood, developer, bedrooms, area, features, legal, published, featured)
VALUES
('pontal-de-maracaipe-paulista', 'Pontal de Maracaípe',
 'Apartamentos de 2 quartos em Paulista, na região de Rio Doce, com lazer completo.',
 'O Pontal de Maracaípe é um condomínio da MRV na Av. Nápoles, no Fragoso, em Paulista, perto de Rio Doce, em Olinda. Apesar do nome, ele não fica na praia de Maracaípe: é um endereço da Região Metropolitana do Recife, para quem quer morar na zona norte da Grande Recife.

São 600 apartamentos em 30 blocos, com 2 quartos. Há plantas de 38,40 m², plantas com varanda de 42,15 m² e apartamentos térreos com área privativa de 8,15 m² a 18,52 m².

Perto dali ficam o Terminal de Rio Doce, o Terminal da PE-15, a Vila Olímpica de Rio Doce, hospital e padarias. O acesso é pela Av. Nápoles e pela PE-15.',
 'lancamento', 'Apartamento', 'Paulista', 'PE', 'Fragoso', 'MRV', '2', '38,40 a 42,15 m²',
 ARRAY['2 quartos, com opção de varanda','Térreos com área privativa','Piscinas adulto e infantil','Churrasqueira e espaço gourmet','Miniquadra e futmesa','Playground e playbaby','Salão de festas','Espaço market','Ponto de ar-condicionado no quarto maior','242 vagas para carros e 154 para motos no condomínio','18 unidades adaptáveis para PCD'],
 'As imagens são meramente ilustrativas. Móveis, objetos, revestimentos decorativos e equipamentos são referências e não fazem parte do contrato de compra e venda. Consulte o memorial descritivo. Áreas aproximadas, sujeitas a variação. Unidades e condições sujeitas a disponibilidade e análise de crédito. Registro de incorporação: R.6-70387 do 1º Ofício do Cartório de Registro de Imóveis de Paulista.',
 TRUE, FALSE),
('premier-residence-iputinga-recife', 'Premier Residence',
 'Apartamentos de 2 quartos com varanda na Iputinga, ao lado da Av. Caxangá.',
 'O Premier Residence é um lançamento da MRV na Rua Lago Verde, 151, na Iputinga, zona oeste do Recife, ao lado da Av. Caxangá e com acesso rápido à BR-101.

São 394 apartamentos em 3 torres, com 2 quartos e varanda, de 37,69 m² a 37,95 m². Alguns apartamentos têm área privativa de 13,82 m² a 14,16 m².

Perto dali ficam o Terminal da Caxangá, a UFPE, supermercados, academias e hospitais. O condomínio tem 30 vagas de garagem no total, então vale conversar sobre isso antes da visita se você tem carro.',
 'lancamento', 'Apartamento', 'Recife', 'PE', 'Iputinga', 'MRV', '2', '37,69 a 37,95 m²',
 ARRAY['2 quartos com varanda','Opção de área privativa','Piscinas adulto e infantil','Espaço fitness','Espaço gourmet','Salão de festas','Miniquadra e futmesa','Playbaby','Espaço zen, horta e piquenique','3 torres','30 vagas no condomínio, 2 para PCD','12 unidades adaptáveis para PCD'],
 'As imagens são meramente ilustrativas. Móveis, objetos, revestimentos decorativos e equipamentos são referências e não fazem parte do contrato de compra e venda. Consulte o memorial descritivo. Áreas aproximadas, sujeitas a variação. Unidades e condições sujeitas a disponibilidade e análise de crédito. Registro de incorporação: R.38-33.123 do 4º Ofício do Cartório de Registro de Imóveis de Recife.',
 TRUE, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO property_photos (property_id, url, alt, position)
SELECT p.id, v.url, v.alt, v.position
FROM (VALUES
  ('premier-residence-iputinga-recife', '/seed/premier-residence-iputinga-recife-fachada.jpg', 'Fachada do Premier Residence, na Iputinga, Recife', 0),
  ('premier-residence-iputinga-recife', '/seed/premier-residence-iputinga-recife-piscina.jpg', 'Piscinas adulto e infantil', 1),
  ('premier-residence-iputinga-recife', '/seed/premier-residence-iputinga-recife-sala-cozinha.jpg', 'Sala e cozinha do apartamento', 2),
  ('premier-residence-iputinga-recife', '/seed/premier-residence-iputinga-recife-quarto.jpg', 'Quarto de casal', 3),
  ('premier-residence-iputinga-recife', '/seed/premier-residence-iputinga-recife-varanda.jpg', 'Varanda', 4),
  ('premier-residence-iputinga-recife', '/seed/premier-residence-iputinga-recife-area-privativa.jpg', 'Área privativa do apartamento térreo', 5),
  ('premier-residence-iputinga-recife', '/seed/premier-residence-iputinga-recife-area-gourmet.jpg', 'Espaço gourmet e playbaby', 6),
  ('premier-residence-iputinga-recife', '/seed/premier-residence-iputinga-recife-salao-de-festas.jpg', 'Salão de festas', 7),
  ('premier-residence-iputinga-recife', '/seed/premier-residence-iputinga-recife-academia.jpg', 'Espaço fitness', 8),
  ('premier-residence-iputinga-recife', '/seed/premier-residence-iputinga-recife-miniquadra.jpg', 'Miniquadra e futmesa', 9),
  ('premier-residence-iputinga-recife', '/seed/premier-residence-iputinga-recife-espaco-kids.jpg', 'Espaço kids', 10),
  ('pontal-de-maracaipe-paulista', '/seed/pontal-de-maracaipe-paulista-area-de-lazer.jpg', 'Área de lazer do Pontal de Maracaípe, em Paulista', 0),
  ('pontal-de-maracaipe-paulista', '/seed/pontal-de-maracaipe-paulista-piscina.jpg', 'Piscina adulto', 1),
  ('pontal-de-maracaipe-paulista', '/seed/pontal-de-maracaipe-paulista-sala-cozinha.jpg', 'Sala e cozinha do apartamento', 2),
  ('pontal-de-maracaipe-paulista', '/seed/pontal-de-maracaipe-paulista-quarto.jpg', 'Quarto de casal', 3),
  ('pontal-de-maracaipe-paulista', '/seed/pontal-de-maracaipe-paulista-varanda.jpg', 'Varanda', 4),
  ('pontal-de-maracaipe-paulista', '/seed/pontal-de-maracaipe-paulista-area-privativa.jpg', 'Área privativa do apartamento térreo', 5),
  ('pontal-de-maracaipe-paulista', '/seed/pontal-de-maracaipe-paulista-guarita.jpg', 'Entrada e guarita do condomínio', 6),
  ('pontal-de-maracaipe-paulista', '/seed/pontal-de-maracaipe-paulista-area-gourmet.jpg', 'Espaço gourmet', 7),
  ('pontal-de-maracaipe-paulista', '/seed/pontal-de-maracaipe-paulista-miniquadra.jpg', 'Miniquadra', 8),
  ('pontal-de-maracaipe-paulista', '/seed/pontal-de-maracaipe-paulista-salao-de-festas.jpg', 'Salão de festas', 9),
  ('pontal-de-maracaipe-paulista', '/seed/pontal-de-maracaipe-paulista-planta-varanda.jpg', 'Planta do apartamento com varanda', 10),
  ('pontal-de-maracaipe-paulista', '/seed/pontal-de-maracaipe-paulista-planta-tipo.jpg', 'Planta do apartamento tipo', 11)
) AS v(slug, url, alt, position)
JOIN properties p ON p.slug = v.slug
WHERE NOT EXISTS (SELECT 1 FROM property_photos x WHERE x.property_id = p.id);
