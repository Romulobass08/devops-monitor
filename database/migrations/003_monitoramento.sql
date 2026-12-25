CREATE TABLE IF NOT EXISTS TblServico (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  url VARCHAR(500) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  estado ENUM('pendente','disponivel','indisponivel') NOT NULL DEFAULT 'pendente',
  ultimaVerificacao DATETIME(3) NULL,
  KEY idx_servico_agenda (ativo, ultimaVerificacao, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS TblVerificacao (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  servicoId INT UNSIGNED NOT NULL,
  disponivel BOOLEAN NOT NULL,
  latenciaMs INT UNSIGNED NOT NULL,
  codigoHttp SMALLINT UNSIGNED NULL,
  verificadaEm DATETIME(3) NOT NULL,
  CONSTRAINT fk_verificacao_servico FOREIGN KEY (servicoId) REFERENCES TblServico(id),
  KEY idx_verificacao_periodo (verificadaEm, id),
  KEY idx_verificacao_servico (servicoId, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS TblIncidente (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  servicoId INT UNSIGNED NOT NULL,
  abertoEm DATETIME(3) NOT NULL,
  recuperadoEm DATETIME(3) NULL,
  CONSTRAINT fk_incidente_servico FOREIGN KEY (servicoId) REFERENCES TblServico(id),
  KEY idx_incidente_aberto (recuperadoEm, id),
  KEY idx_incidente_servico (servicoId, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
