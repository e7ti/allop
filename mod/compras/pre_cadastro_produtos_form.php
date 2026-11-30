<?php
/*
    Autor: Claudio Barto
    Data : 16/09/2026
*/
$aplicacao_nome = "pre_cadastro_produtos_form.php";
$aplicacao_descricao = "Cria e grava pre-cadastro de produtos a partir de pedidos de compra.";

require_once __DIR__ . '/../../includes/layout.php';
require_once __DIR__ . '/../../includes/pre_cadastro_validacao.php';
require_login();
$preCadastroId = (int) ($_GET['id'] ?? 0);
$pedidoId = (int) ($_GET['pedido_id'] ?? 0);
$exibirGrid = $preCadastroId <= 0 && $pedidoId <= 0;
$pedidos = [];
$erroPedidos = '';
if ($exibirGrid) {
    $filtros = [];
    foreach (['numero_pedido', 'data_pedido', 'data_aprovacao', 'fornecedor'] as $campo) {
        $valor = $_GET[$campo] ?? '';
        $filtros[$campo] = is_string($valor) ? trim($valor) : '';
    }

    $condicoes = [];
    $parametros = [];
    foreach (['numero_pedido' => 'c.id', 'data_pedido' => 'c.DataPedido', 'data_aprovacao' => 'c.DataAprovacao'] as $campo => $coluna) {
        if ($filtros[$campo] !== '') {
            $condicoes[] = "$coluna = :$campo";
            $parametros[$campo] = $filtros[$campo];
        }
    }
    if (isset($parametros['numero_pedido']) && !ctype_digit($parametros['numero_pedido'])) {
        $parametros['numero_pedido'] = 0;
    }

    $nomeFornecedor = "COALESCE(NULLIF(f.NomeFornecedor, ''), c.Fornecedor_id)";
    if ($filtros['fornecedor'] !== '') {
        $condicoes[] = "$nomeFornecedor LIKE :fornecedor ESCAPE '!'";
        $parametros['fornecedor'] = '%' . strtr($filtros['fornecedor'], ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
    }
    $whereFiltros = $condicoes ? ' AND ' . implode(' AND ', $condicoes) : '';

    try {
        $stmt = db()->prepare(
            "SELECT c.id, c.DataPedido, c.DataAprovacao, c.ValorTotalPedido, cd.NomeCD AS cd_nome,
                    COALESCE(NULLIF(e.Fantasia, ''), e.Nome) AS empresa_nome,
                    $nomeFornecedor AS fornecedor_nome
               FROM cp_compras c
               LEFT JOIN empresas_cd cd ON cd.Codigo = c.cd_id
               LEFT JOIN empresas e ON e.Codigo = c.empresa_id
               LEFT JOIN produtos_fornecedor f ON f.Codigo = c.Fornecedor_id
              WHERE c.status_id = 2
                AND NOT EXISTS (SELECT 1 FROM pre_cadastro pc WHERE pc.cp_compras_id = c.id)
                AND NOT EXISTS (SELECT 1 FROM pre_cadastro_hst hst WHERE hst.cp_compras_id = c.id)
                AND EXISTS (
                    SELECT 1
                      FROM cp_compras_itens i
                      INNER JOIN cp_compras_itens_tamanhos t ON t.compras_itens_id = i.id AND t.Sts = 1
                      INNER JOIN cp_compras_itens_cores co ON co.compras_itens_tamanho_id = t.id AND co.Sts = 1
                     WHERE i.cp_compras_id = c.id AND i.Sts = 1
                )
                $whereFiltros
              ORDER BY c.id ASC"
        );
        $stmt->execute($parametros);
        $pedidos = $stmt->fetchAll();
    } catch (Throwable $e) {
        $erroPedidos = 'Não foi possível carregar os pedidos aprovados.';
    }
}

render_header($preCadastroId > 0 ? 'Editar Pre Cadastro Produtos' : 'Gerar Pre Cadastro Produtos', [
    ['label' => 'Voltar', 'href' => $preCadastroId <= 0 && $pedidoId > 0 ? 'pre_cadastro_produtos_form.php' : 'pre_cadastro_produtos_lista.php', 'class' => 'btn btn-outline-secondary btn-back'],
]);
?>
<?php if ($exibirGrid): ?>
<section class="card card-slim grid-shell">
    <div class="card-header"><strong>Pedidos aprovados</strong></div>
    <div class="card-body">
        <form method="get" action="pre_cadastro_produtos_form.php" class="row g-2 align-items-end mb-3" role="search" aria-label="Pedidos aprovados">
            <div class="col-12 col-sm-6 col-xl-2">
                <label class="form-label" for="filtro-numero-pedido">Número do pedido</label>
                <input class="form-control" id="filtro-numero-pedido" name="numero_pedido" type="text" inputmode="numeric" pattern="[0-9]+" value="<?= h($filtros['numero_pedido']) ?>">
            </div>
            <div class="col-12 col-sm-6 col-xl-2">
                <label class="form-label" for="filtro-data-pedido">Data do pedido</label>
                <input class="form-control" id="filtro-data-pedido" name="data_pedido" type="date" value="<?= h($filtros['data_pedido']) ?>">
            </div>
            <div class="col-12 col-sm-6 col-xl-2">
                <label class="form-label" for="filtro-data-aprovacao">Data de aprovação</label>
                <input class="form-control" id="filtro-data-aprovacao" name="data_aprovacao" type="date" value="<?= h($filtros['data_aprovacao']) ?>">
            </div>
            <div class="col-12 col-sm-6 col-xl">
                <label class="form-label" for="filtro-fornecedor">Fornecedor</label>
                <input class="form-control" id="filtro-fornecedor" name="fornecedor" type="search" value="<?= h($filtros['fornecedor']) ?>">
            </div>
            <div class="col-12 col-xl-auto d-flex gap-2">
                <button type="submit" class="btn btn-orange btn-search">Pesquisar</button>
                <a class="btn btn-outline-secondary btn-clear" href="pre_cadastro_produtos_form.php">Limpar</a>
            </div>
        </form>
        <?php if ($erroPedidos !== ''): ?>
            <div class="alert alert-danger mb-0" role="alert"><?= h($erroPedidos) ?></div>
        <?php elseif (!$pedidos): ?>
            <div class="text-center text-muted py-3"><?= $parametros ? 'Nenhum pedido encontrado com os filtros informados.' : 'Nenhum pedido disponível para gerar pré-cadastro.' ?></div>
        <?php else: ?>
            <div class="table-responsive">
                <table class="table table-custom align-middle mb-0">
                    <thead>
                        <tr>
                            <th>Pedido</th>
                            <th>Data do pedido</th>
                            <th>Data de aprovação</th>
                            <th>CD</th>
                            <th>Empresa</th>
                            <th>Fornecedor</th>
                            <th class="text-end">Valor</th>
                            <th class="text-end">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($pedidos as $pedido): ?>
                            <tr>
                                <td data-label="Pedido"><?= h($pedido['id']) ?></td>
                                <td data-label="Data do pedido"><?= h($pedido['DataPedido'] && $pedido['DataPedido'] !== '0000-00-00' ? date('d/m/Y', strtotime($pedido['DataPedido'])) : '') ?></td>
                                <td data-label="Data de aprovação"><?= h($pedido['DataAprovacao'] && $pedido['DataAprovacao'] !== '0000-00-00' ? date('d/m/Y', strtotime($pedido['DataAprovacao'])) : '') ?></td>
                                <td data-label="CD"><?= h($pedido['cd_nome']) ?></td>
                                <td data-label="Empresa"><?= h($pedido['empresa_nome']) ?></td>
                                <td data-label="Fornecedor"><?= h($pedido['fornecedor_nome']) ?></td>
                                <td data-label="Valor" class="text-end">R$ <?= h(number_format((float) $pedido['ValorTotalPedido'], 2, ',', '.')) ?></td>
                                <td data-label="Ações" class="text-end">
                                    <a class="btn btn-sm btn-orange btn-sync" href="pre_cadastro_produtos_form.php?pedido_id=<?= h($pedido['id']) ?>">Gerar Dados</a>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        <?php endif; ?>
    </div>
</section>
<?php else: ?>
<section class="card card-slim mb-3 d-none" id="pre-cadastro-resumo-card">
    <div class="card-header"><strong>Resumo</strong></div>
    <div class="card-body">
        <div id="pre-cadastro-pedido-resumo" class="row g-3"></div>
        <div id="pre-cadastro-warnings" class="alert alert-warning mt-3 d-none"></div>
    </div>
</section>

<div id="pre-cadastro-groups"></div>
<div class="d-flex justify-content-end mt-3 mb-3">
    <button class="btn btn-save-main btn-save" id="btn-pre-cadastro-save" type="button" disabled>
        <?= $preCadastroId > 0 ? 'Salvar alterações' : 'Gravar pre-cadastro' ?>
    </button>
</div>

<div class="modal fade" id="pre-cadastro-foto-preview-modal" tabindex="-1" aria-labelledby="pre-cadastro-foto-preview-title" aria-hidden="true">
    <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content">
            <div class="modal-header">
                <h2 class="modal-title fs-5" id="pre-cadastro-foto-preview-title">Imagem do produto</h2>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
            </div>
            <div class="modal-body text-center"><img id="pre-cadastro-foto-preview-img" class="img-fluid" alt="Imagem do produto"></div>
        </div>
    </div>
</div>

<script>
window.preCadastroProdutosConfig = {
    api: '../../api/compras/pre_cadastro_produtos.php',
    photosApi: '../../api/compras/cp_compras.php',
    preCadastroId: <?= $preCadastroId ?>,
    pedidoId: <?= $pedidoId ?>,
    requiredItemFields: <?= json_encode(PC_CAMPOS_OBRIGATORIOS_ITEM, JSON_UNESCAPED_UNICODE) ?>,
    decimalItemFields: <?= json_encode(PC_CAMPOS_DECIMAIS_ITEM) ?>
};
</script>
<script defer src="<?= app_url('assets/js/pre_cadastro_fotos.js') ?>"></script>
<?php endif; ?>
<?php render_footer(); ?>
