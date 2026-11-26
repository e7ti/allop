# Auditoria das opcoes do menu - 23/11/2026

## Escopo e limites

Conferencia do codigo local com o banco de producao indicado por `config/database producao.php`, usando consultas de metadados, leitura dos cadastros de menu/permissoes e `EXPLAIN SELECT`. Nenhum dado de producao foi inserido, alterado ou excluido; nao foram executados seeds, DDL ou envios SMTP. A configuracao ativa local continua apontando para desenvolvimento.

A verificacao cobre as 13 aplicacoes registradas em producao e as 28 opcoes de Produtos definidas no codigo. Arquivo local existente e estrutura compativel nao comprovam que a mesma versao esteja publicada no servidor. Nao foi feita navegacao autenticada em producao nem teste de gravacao/exclusao real.

## Pendencias confirmadas

1. **Configuracoes > E-mail:** faltam `config_email.cd_id` e `config_email.empresa_id`. A consulta de edicao falha; a listagem tambem referencia os campos ausentes. Afeta ainda o envio de propostas e a aprovacao que necessita enviar e-mail.
2. **Pedidos de Compra:** `urls_allop` nao existe. Depois de corrigir a conta SMTP, o envio ainda depende dessa tabela e do cadastro real do modulo `apPF`, no CD/empresa do pedido.
3. **Pre Cadastro Produtos:** falta `pre_cadastro_item_pro`, usada para grades de tamanho/cor, validacao de referencias, gravacao, consolidacao e historico. A listagem pode abrir sem essa tabela; isso nao significa que o processamento funcione.
4. **Produtos > Fotos:** falta `produtos_fotos` no banco principal. As consultas da API e do workflow usam `db()`; a existencia de tabelas de fotos de compras em outro banco nao resolve esta dependencia.
5. **Cadastros > Produtos:** nenhuma das 28 rotas do catalogo local esta registrada em `seg_aplicacoes` de producao. Por isso, nao aparecem no menu; as APIs de produtos tambem dependem de permissao por rota.

O script `scripts/compras_email_estrutura.sql`, preparado anteriormente e ainda nao executado, cobre somente os itens 1 e 2. Nao cria a grade de pre-cadastro, fotos de produtos ou registros de menu. Os vinculos de conta SMTP e a URL real ainda precisam ser cadastrados.

## Aplicacoes registradas em producao

A coluna de visibilidade conta perfis com `visualizar = 1`; nao representa a visibilidade de um usuario especifico. Ausencia de falha estrutural nas consultas conferidas nao equivale a teste funcional completo.

| Menu | Opcao | Perfis com visualizacao | Resultado |
| --- | --- | ---: | --- |
| Configurações | Empresas CD | 1 | Arquivo local presente; sem falha estrutural identificada nas consultas conferidas. |
| Configurações | Empresas | 1 | Arquivo local presente; sem falha estrutural identificada nas consultas conferidas. |
| Configurações | E-mail | 1 | Bloqueada: faltam cd_id e empresa_id em config_email. |
| Configurações | E-mails de Compras | 1 | Arquivo local presente; sem falha estrutural identificada nas consultas conferidas. |
| Compras | Pedidos de Compra | 1 | Listagem sem falha nas consultas conferidas; envio depende das correcoes de e-mail/URLs. |
| Compras | Pré Cadastro Produtos | 0 | Sem perfil com visualizacao; processamento depende de pre_cadastro_item_pro ausente. |
| Compras | Gerar Pre Cadastro Produtos | 0 | Sem perfil com visualizacao; processamento depende de pre_cadastro_item_pro ausente. |
| Compras | De/Para de Cores | 1 | Arquivo local presente; sem falha estrutural identificada nas consultas conferidas. |
| Segurança | Usuarios | 2 | Arquivo local presente; sem falha estrutural identificada nas consultas conferidas. |
| Segurança | Perfis | 1 | Arquivo local presente; sem falha estrutural identificada nas consultas conferidas. |
| Segurança | Aplicacoes | 1 | Arquivo local presente; sem falha estrutural identificada nas consultas conferidas. |
| Segurança | Perfil x Aplicacoes | 1 | Arquivo local presente; sem falha estrutural identificada nas consultas conferidas. |
| Segurança | Usuario x Aplicacoes | 1 | Arquivo local presente; sem falha estrutural identificada nas consultas conferidas. |

`Gerar Pre Cadastro Produtos` e uma rota auxiliar prevista como oculta pelo seed. A ausencia de visualizacao da listagem de pre-cadastro deve ser conferida conforme o perfil desejado, sem liberar permissoes automaticamente.

## Todas as opcoes do catalogo Produtos

As 28 opcoes abaixo compartilham arquivos de lista/formulario, selecionados pelo parametro `cadastro`. Nenhuma esta registrada no menu de producao. As tabelas, campos e relacionamentos declarados em `config/produtos_schema.json` passaram em 168 verificacoes `EXPLAIN` em producao. A tabela auxiliar `produtos_fotos`, consultada fora desse catalogo de schema, permanece ausente.

| Opcao | cadastro | Tabela principal | Situacao adicional |
| --- | --- | --- | --- |
| Produtos | `produtos` | `produtos_cab` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Produtos - Valores | `valores` | `produtos_cab_grade` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Produtos - Outras Informações | `outras_informacoes` | `produtos_cab_grade` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Produtos - Alteração de Preços em Lote | `precos_lote` | `produtos_precos_cab` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Produtos - Fotos | `fotos` | `produtos_cab` | Fotos bloqueadas: produtos_fotos ausente. |
| Produtos - CONSOLIDAR | `consolidar` | `produtos_cab` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Produtos - Consulta Geral | `consulta_geral` | `produtos` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Produtos - Consulta de Preços | `consulta_precos` | `produtos` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Produtos - Parâmetros | `parametros` | `produtos_prm` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Produtos - Importar Antigos | `importar_antigos` | `produtos_antes_gcom` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Coleção | `colecao` | `produtos_colecao` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Linha | `linha` | `produtos_linhas` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Grupo | `grupo` | `produtos_grupos_livre` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Grupos / Tamanho | `grupos_tamanho` | `produtos_grupos_tamanho` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Categoria | `categoria` | `produtos_categorias_livre` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Composição | `composicao` | `produtos_composicoes` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Característica | `caracteristica` | `produtos_caracteristicas` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Grupo / Categoria | `grupo_categoria` | `produtos_grupos` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Categoria / Composição | `categoria_composicao` | `produtos_categoria_composicao` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Categoria / Característica | `categoria_caracteristica` | `produtos_categoria_caracteristicas` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Fornecedor (R1) | `fornecedor` | `produtos_fornecedor` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Categoria (R2) | `categoria_r2` | `produtos_categorias` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Tamanho | `tamanho` | `produtos_tamanho` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Tamanho - Ordenar | `ordenar_tamanho` | `produtos_tamanho_ordem` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Cor | `cor` | `produtos_cor` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Gênero | `genero` | `produtos_generos` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Estilo | `estilo` | `produtos_estilos` | Estrutura declarada conferida; registro e permissoes pendentes. |
| Unidade de Medida | `medida` | `produtos_medidas` | Estrutura declarada conferida; registro e permissoes pendentes. |

O instalador existente `scripts/seed_produtos.php` registra essas opcoes e cria permissoes iniciais do Administrador, preservando permissoes existentes. Ele nao foi executado nesta auditoria. O registro do menu nao substitui a correcao das tabelas auxiliares ausentes.

## Validacoes realizadas

- Rotas das 13 aplicacoes de producao: arquivos locais encontrados.
- 113 consultas SELECT literais analisadas: 101 passaram em `EXPLAIN`; 9 falharam pelas dependencias de producao listadas acima; 1 referencia a `sqlite_master` pertence ao ramo exclusivo da fixture SQLite e nao e falha do fluxo MySQL; 2 fragmentos SQL incompletos, montados dinamicamente no codigo, ficaram fora dessa validacao.
- 168 verificacoes adicionais dos campos e relacionamentos das 28 opcoes de Produtos: sem erro estrutural.
- `python tests/produtos_http_test.py`: PASS, 216 verificacoes HTTP em copia temporaria com SQLite.
- `php tests/pre_cadastro_tributos_test.php`: PASS, 32 verificacoes em SQLite em memoria.

Os testes isolados validam as regras cobertas pelas fixtures; nao comprovam SMTP, triggers, concorrencia, integracao completa MySQL ou publicacao dos arquivos locais no servidor.

## Ordem das correcoes pendentes

1. Aplicar a migracao de e-mail/URLs no ambiente correto e cadastrar CD/empresa e URL reais.
2. Conferir e provisionar os schemas de `pre_cadastro_item_pro` e `produtos_fotos`, com suas chaves, indices e dependencias, conforme os dumps e o fluxo implementado.
3. Registrar as 28 opcoes de Produtos e revisar as permissoes dos perfis desejados.
4. Validar as telas publicadas e os fluxos de gravacao, fotos, consolidacao, geracao de compra e envio de proposta em ambiente de teste.
