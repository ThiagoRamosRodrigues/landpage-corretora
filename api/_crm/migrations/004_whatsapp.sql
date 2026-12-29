-- WhatsApp da Maria Tereza. Não sobrescreve se já houver número salvo no admin.
UPDATE site_settings SET whatsapp = '5581999489107', updated_at = (now() AT TIME ZONE 'UTC')
 WHERE id = 1 AND whatsapp = '';
