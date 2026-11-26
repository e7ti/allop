-- Autor: Claudio Barto
-- Data: 23/11/2026
-- Compatibiliza o schema legado com o envio de propostas de compras.
-- Executar no banco selecionado para o Allop, apos backup.
-- Nao altera contas SMTP, vinculos existentes ou permissoes de usuarios.
-- Depois, editar a conta em Configuracoes > E-mail para informar CD/empresa
-- e cadastrar em urls_allop a URL real do modulo apPF para o mesmo par.

SET @allop_email_ddl = IF(
    EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'config_email' AND COLUMN_NAME = 'cd_id'
    ),
    'SELECT ''config_email.cd_id ja existe'' AS resultado',
    'ALTER TABLE config_email ADD COLUMN cd_id int(11) NULL AFTER Codigo'
);
PREPARE allop_email_stmt FROM @allop_email_ddl;
EXECUTE allop_email_stmt;
DEALLOCATE PREPARE allop_email_stmt;

SET @allop_email_ddl = IF(
    EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'config_email' AND COLUMN_NAME = 'empresa_id'
    ),
    'SELECT ''config_email.empresa_id ja existe'' AS resultado',
    'ALTER TABLE config_email ADD COLUMN empresa_id int(11) NULL AFTER cd_id'
);
PREPARE allop_email_stmt FROM @allop_email_ddl;
EXECUTE allop_email_stmt;
DEALLOCATE PREPARE allop_email_stmt;

-- Colunas novas ficam NULL ate o vinculo explicito pelo cadastro de e-mail.
-- Evita atribuir uma conta existente a um CD/empresa por suposicao.
CREATE TABLE IF NOT EXISTS `urls_allop` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `cd_id` int(11) NOT NULL,
    `empresa_id` int(11) NOT NULL,
    `modulo` varchar(60) NOT NULL DEFAULT '',
    `url` varchar(255) NOT NULL DEFAULT '',
    PRIMARY KEY (`id`),
    KEY `IDXCdEmpresa` (`cd_id`, `empresa_id`),
    KEY `FK_urls_allop_empresas` (`empresa_id`),
    CONSTRAINT `FK_urls_allop_empresas` FOREIGN KEY (`empresa_id`)
        REFERENCES `empresas` (`Codigo`) ON UPDATE NO ACTION,
    CONSTRAINT `FK_urls_allop_empresas_cd` FOREIGN KEY (`cd_id`)
        REFERENCES `empresas_cd` (`Codigo`) ON UPDATE NO ACTION
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

SELECT Codigo, cd_id, empresa_id, Habilitado, Status
FROM config_email ORDER BY Codigo;
SELECT id, cd_id, empresa_id, modulo, url
FROM urls_allop WHERE modulo = 'apPF' ORDER BY id;
