-- Links de uso único para a pessoa definir a própria senha (convite ou senha esquecida).
CREATE TABLE IF NOT EXISTS password_links (
    token_hash CHAR(64) PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMP NOT NULL
);
-- Acesso da Maria Tereza, sem senha: só entra depois de definir uma pelo link gerado no admin.
INSERT INTO users (name, email, password_hash) VALUES ('Maria Tereza', 'mariatereza.consultora@gmail.com', '')
ON CONFLICT (email) DO NOTHING;
UPDATE users SET name = 'Thiago' WHERE email = 'thiagoogait4@gmail.com' AND name = 'Maria Tereza';
