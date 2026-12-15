-- Estrutura inicial do CRM da corretora.

CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(120) NOT NULL,
    email         VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    active        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
);

CREATE TABLE IF NOT EXISTS sessions (
    token_hash CHAR(64) PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMP NOT NULL
);

-- Dados da corretora mostrados na landing (uma linha só, id = 1).
CREATE TABLE IF NOT EXISTS site_settings (
    id           SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    broker_name  VARCHAR(120) NOT NULL DEFAULT 'Maria Tereza',
    creci        VARCHAR(40)  NOT NULL DEFAULT '',
    headline     VARCHAR(200) NOT NULL DEFAULT 'Imóveis à beira-mar no litoral de Pernambuco e Alagoas',
    about        TEXT         NOT NULL DEFAULT '',
    whatsapp     VARCHAR(20)  NOT NULL DEFAULT '',
    instagram    VARCHAR(120) NOT NULL DEFAULT '',
    website      VARCHAR(255) NOT NULL DEFAULT '',
    photo_url    VARCHAR(500) NOT NULL DEFAULT '',
    updated_at   TIMESTAMP NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
);
INSERT INTO site_settings (id, about) VALUES (1,
  'Atendo quem procura um imóvel para morar, passar temporadas ou alugar no litoral sul de Pernambuco e no norte de Alagoas. Acompanho cada etapa, da primeira visita à assinatura.')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS properties (
    id            SERIAL PRIMARY KEY,
    slug          VARCHAR(160) NOT NULL UNIQUE,
    title         VARCHAR(160) NOT NULL,
    summary       VARCHAR(300) NOT NULL DEFAULT '',
    description   TEXT NOT NULL DEFAULT '',
    stage         VARCHAR(20)  NOT NULL DEFAULT 'venda',      -- lancamento | em_breve | venda | pronto | aluguel
    kind          VARCHAR(30)  NOT NULL DEFAULT 'Apartamento',
    city          VARCHAR(80)  NOT NULL DEFAULT '',
    state         CHAR(2)      NOT NULL DEFAULT 'PE',
    neighborhood  VARCHAR(120) NOT NULL DEFAULT '',
    developer     VARCHAR(120) NOT NULL DEFAULT '',
    price         NUMERIC(14,2),                              -- vazio = sob consulta
    bedrooms      VARCHAR(20)  NOT NULL DEFAULT '',           -- texto: "Studio a 2", "3"
    suites        SMALLINT,
    parking       SMALLINT,
    area          VARCHAR(40)  NOT NULL DEFAULT '',           -- texto: "28 a 64 m²"
    features      TEXT[]       NOT NULL DEFAULT '{}',
    published     BOOLEAN      NOT NULL DEFAULT FALSE,
    featured      BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at    TIMESTAMP NOT NULL DEFAULT (now() AT TIME ZONE 'UTC'),
    updated_at    TIMESTAMP NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
);
CREATE INDEX IF NOT EXISTS properties_published_idx ON properties (published, featured DESC, created_at DESC);

CREATE TABLE IF NOT EXISTS property_photos (
    id          SERIAL PRIMARY KEY,
    property_id INTEGER NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    url         VARCHAR(500) NOT NULL,
    position    INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMP NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
);
CREATE INDEX IF NOT EXISTS property_photos_idx ON property_photos (property_id, position);
