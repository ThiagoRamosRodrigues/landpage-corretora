-- Primeiros imóveis do catálogo, tirados do folheto da D. Albuquerque.
-- As fotos são recortes do folheto (pasta /seed); troque pelas imagens oficiais no admin.

INSERT INTO properties (slug, title, summary, description, stage, kind, city, state, developer, bedrooms, features, published, featured)
VALUES
('greensea-essence-tamandare', 'Greensea Essence',
 'Você vai encontrar a essência do melhor da vida.',
 'Empreendimento em Tamandaré com duas áreas de lazer, studios e tipologias inteligentes e varanda privativa em todas as unidades. A piscina tem prainha, hidromassagem e áreas de convivência integradas.',
 'lancamento', 'Apartamento', 'Tamandaré', 'PE', 'D. Albuquerque', 'Studio e mais',
 ARRAY['Duas áreas de lazer','Studios e tipologias inteligentes','Varandas privativas em todas as unidades','Piscina com prainha','Hidromassagem','Áreas de convivência integradas'],
 TRUE, TRUE),
('green-sea-residence-tamandare', 'Green Sea Residence',
 'Tamandaré do tamanho dos seus sonhos e pronto para rentabilizar.',
 'Prédio compacto com 16 unidades, térreo, 3 pavimentos e rooftop com piscina. Pensado para quem quer morar ou investir em aluguel de temporada em Tamandaré.',
 'venda', 'Apartamento', 'Tamandaré', 'PE', 'D. Albuquerque', '',
 ARRAY['16 unidades','Térreo + 3 pavimentos e rooftop','Piscina no rooftop','10 vagas de garagem (4 privativas e 6 rotativas)'],
 TRUE, FALSE),
('greensea-oceanique-maragogi', 'Greensea Oceanique',
 'O home resort que vai redefinir o conceito de luxo, conforto e qualidade em Maragogi.',
 'Home resort à beira-mar em Maragogi, num terreno de 14 hectares com mais de 40% de área preservada e mais de 5.400 m² de lazer.',
 'em_breve', 'Home resort', 'Maragogi', 'AL', 'D. Albuquerque', '',
 ARRAY['Beira-mar','14 hectares','Mais de 40% de área preservada','Mais de 5.400 m² de lazer'],
 TRUE, FALSE),
('green-sea-tamandare-95-unidades', 'Green Sea',
 'O mar nos inspira e a exclusividade nos define.',
 'Empreendimento com 95 unidades: apartamentos de 2 quartos com 1 suíte e varanda, studios com varanda e unidades comerciais no térreo. Térreo, 5 pavimentos e rooftop.',
 'lancamento', 'Apartamento', 'Tamandaré', 'PE', 'D. Albuquerque', 'Studio e 2',
 ARRAY['95 unidades','Térreo + 5 pavimentos e rooftop','2 quartos com 1 suíte e varanda','Studio com varanda','Unidades comerciais no térreo'],
 TRUE, FALSE)
ON CONFLICT (slug) DO NOTHING;

UPDATE properties SET suites = 1 WHERE slug = 'green-sea-tamandare-95-unidades' AND suites IS NULL;
UPDATE properties SET parking = 10 WHERE slug = 'green-sea-residence-tamandare' AND parking IS NULL;

INSERT INTO property_photos (property_id, url, position)
SELECT p.id, v.url, 0
FROM (VALUES
  ('greensea-essence-tamandare', '/seed/greensea-essence.jpg'),
  ('green-sea-residence-tamandare', '/seed/green-sea-residence.jpg'),
  ('greensea-oceanique-maragogi', '/seed/greensea-oceanique.jpg'),
  ('green-sea-tamandare-95-unidades', '/seed/green-sea-95.jpg')
) AS v(slug, url)
JOIN properties p ON p.slug = v.slug
WHERE NOT EXISTS (SELECT 1 FROM property_photos ph WHERE ph.property_id = p.id);
