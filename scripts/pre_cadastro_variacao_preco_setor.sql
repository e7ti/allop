ALTER TABLE `pre_cadastro_item_pro`
  ADD COLUMN `preco_cheio` varchar(1) DEFAULT NULL,
  ADD COLUMN `setor_laranja` varchar(1) DEFAULT NULL;

ALTER TABLE `pre_cadastro_item_pro_hst`
  ADD COLUMN `preco_cheio` varchar(1) DEFAULT NULL,
  ADD COLUMN `setor_laranja` varchar(1) DEFAULT NULL;
