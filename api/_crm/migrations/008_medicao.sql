-- Medição própria: só totais por dia. Não guarda IP, cookie nem nada que identifique a pessoa.
CREATE TABLE IF NOT EXISTS metrics_daily (
    day    DATE        NOT NULL,
    kind   VARCHAR(20) NOT NULL,   -- visit | view | whatsapp | email | instagram
    path   VARCHAR(180) NOT NULL,
    source VARCHAR(20) NOT NULL,   -- de onde a visita veio (ver SOURCES em metrics.py)
    total  INTEGER     NOT NULL DEFAULT 0,
    PRIMARY KEY (day, kind, path, source)
);
