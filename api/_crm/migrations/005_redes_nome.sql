-- Instagram, Facebook e nome completo (mostrado abaixo da foto). Não sobrescreve o que já foi salvo no admin.
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS facebook VARCHAR(255) NOT NULL DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS full_name VARCHAR(160) NOT NULL DEFAULT '';
UPDATE site_settings SET instagram = 'mariatereza.imoveis' WHERE instagram = '';
UPDATE site_settings SET facebook = 'Maria Tereza Corretora' WHERE facebook = '';
