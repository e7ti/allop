ALTER TABLE `pre_cadastro_item_pro_hst`
  DROP INDEX `IDXReferencia`,
  ADD UNIQUE INDEX `IDXReferencia` (`referencia`, `pre_cadastro_item_id`);
