-- Senha do admin trocada a pedido em 29/12/2026: apaga o login antigo (e as sessões, em cascata).
-- Logo depois das migrações, main.py recria o usuário com ADMIN_EMAIL e ADMIN_PASSWORD atuais.
DELETE FROM users;
