// Chrome local + PHP, com copia temporaria e APIs ficticias; nunca usa os bancos configurados.
// node tests/pre_cadastro_fotos_browser_test.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const repo = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const fixture = await fs.mkdtemp(path.join(os.tmpdir(), 'allop-pre-cadastro-test-'));
for (const name of ['config/app.php', 'includes/auth.php', 'includes/layout.php', 'includes/pre_cadastro_validacao.php',
    'mod/compras/pre_cadastro_produtos_form.php', 'mod/compras/pre_cadastro_produtos_lista.php']) {
    const target = path.join(fixture, name);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.copyFile(path.join(repo, name), target);
}
await fs.cp(path.join(repo, 'assets'), path.join(fixture, 'assets'), { recursive: true });
await fs.mkdir(path.join(fixture, 'api/compras'), { recursive: true });
await fs.mkdir(path.join(fixture, 'api/seguranca'), { recursive: true });
await fs.writeFile(path.join(fixture, 'config/database.php'), `<?php
require_once __DIR__ . '/app.php';
class FixturePDO extends PDO {
    public function prepare(string $query, array $options=[]): PDOStatement|false {
        if (str_contains($query, 'INFORMATION_SCHEMA.COLUMNS')) {
            $query = 'SELECT COUNT(*) FROM pragma_table_info(:table) WHERE name = :column';
        }
        return parent::prepare($query, $options);
    }
}
function db() {
    $pdo = new FixturePDO('sqlite::memory:', null, null, [PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    $pdo->exec("CREATE TABLE pre_cadastro(id, cp_compras_id, data_entrega, Categoria, Itens, QtdeItens, Tamanhos, Cores,
        valor_total, fornecedor_id, consolidado, compra, cd_id, empresa_id);
        INSERT INTO pre_cadastro VALUES (1, 123, NULL, 'BB', 1, 3, 1, 2, 30, 'AA', 0, 0, 1, 1),
            (2, 124, NULL, 'BB', 0, 0, 0, 0, 0, 'AA', 1, 0, 1, 1);
        CREATE TABLE empresas_cd(Codigo, NomeCD);
        CREATE TABLE empresas(Codigo, Fantasia, Nome);
        CREATE TABLE produtos_fornecedor(Codigo, NomeFornecedor);
        CREATE TABLE produtos_categorias(Codigo, TipoProduto);");
    return $pdo;
}
function db_fotos() { throw new RuntimeException('Banco de fotos proibido na fixture.'); }
`);
await fs.writeFile(path.join(fixture, 'includes/permissions.php'), "<?php require_once __DIR__ . '/auth.php'; function menu_items(): array { return []; }");
await fs.writeFile(path.join(fixture, 'session.php'), `<?php
require_once __DIR__ . '/includes/auth.php';
login_user(['id'=>1,'nome'=>'Teste','login'=>'teste','perfil_id'=>1]); echo 'ok';
`);
const product = { tamanho: '01', tamanho_origem: 'P', cor: '01', cor_origem: 'Azul', qtde: 2, preco_compra: 10, preco_atacado: 20, preco_varejo: 40, valor_total_produto: 20 };
const items = ['REF-A', 'REF-B', 'SEM-FOTO', 'ERRO-PARCIAL'].map((reference, index) => ({
    cp_compras_itens_id: index + 1, referencia_fornecedor: reference, r1: 'AA', r2: 'BB', r3: '000' + index,
    r1_text: 'Fornecedor Teste', r2_text: 'Categoria Teste',
    descricao: 'Produto ficticio ' + index, agrupar_cores_duplicadas: 'S',
    codigo_fornecdor: reference, composicao: '100% algodão', Unidade: 'PC', ncm: '61046300',
    colecao_id: 37, linha: 1, Grupo: 'INFANTIL', grupo_categoria: 'CAMISETA',
    composicao_id: 6, caracteristica_id: 3, genero_id: 1, estilo: 0,
    origem: 0, origem_text: '0 - Nacional', cfop: '6102', cfop_text: '6102 - Venda',
    cst_icms: '000', cst_icms_text: '000 - ICMS', cst_pis: '01', cst_pis_text: '01 - PIS',
    cst_cofins: '02', cst_cofins_text: '02 - COFINS', cst_ipi: '53', cst_ipi_text: '53 - IPI',
    aliquota_icms: 0, reducao_icms: 12.5, aliquota_pis: 1.65, aliquota_cofins: 7.6, aliquota_ipi: 0,
    products: [{ ...product }, { ...product }]
}));
const payload = { success: true, pedido: { id: 123, cd: 'CD Teste', empresa: 'Empresa Teste', fornecedor: 'Fornecedor Teste' },
    groups: [{ cp_compras_id: 123, fornecedor_id: 'AA', Categoria: 'BB', consolidado: 0, items }] };
await fs.writeFile(path.join(fixture, 'payload.json'), JSON.stringify(payload));
await fs.writeFile(path.join(fixture, 'api/compras/pre_cadastro_produtos.php'), `<?php
header('Content-Type: application/json');
$action = $_GET['action'] ?? '';
if ($action === 'preview' && ($_GET['pedido_id'] ?? '') === '124') {
    $payload = json_decode(file_get_contents(__DIR__.'/../../payload.json'), true);
    $payload['groups'][0]['items'][1]['r2'] = '';
    $payload['groups'][0]['items'][2]['r2'] = '';
    echo json_encode($payload);
} elseif ($action === 'lookup_master') {
    $existing = ($_GET['r1'] ?? '') === 'AA' && ($_GET['r2'] ?? '') === 'BB' && ($_GET['r3'] ?? '') === '7890';
    echo json_encode(['success'=>true,
        'master'=>$existing ? ['descricao'=>'Descrição do catálogo', 'ncm'=>'12345678', 'ncm_text'=>'NCM do catálogo'] : null,
        'registered'=>$existing ? [['Distribuidora'=>'AABB78900101', 'PrecoCheio'=>'S', 'SetorLaranja'=>'S']] : []]);
} elseif ($action === 'get' || $action === 'preview') {
    readfile(__DIR__.'/../../payload.json');
} elseif ($action === 'list_products') {
    $id = (int) ($_GET['id'] ?? 0);
    $log = __DIR__.'/../../list-requests.log';
    $firstFailure = $id === 2 && (!is_file($log) || !in_array('2', file($log, FILE_IGNORE_NEW_LINES)));
    file_put_contents($log, $id . PHP_EOL, FILE_APPEND);
    if ($firstFailure) {
        http_response_code(500);
        echo '{"success":false}';
    } else {
        $products = $id === 1 ? [
            ['descricao'=>'Blusa <3', 'referencia'=>'AABB00000401', 'tamanho'=>'P', 'cor'=>'Azul',
             'qtde'=>2, 'preco_compra'=>10, 'preco_atacado'=>20, 'preco_varejo'=>40],
            ['descricao'=>'Blusa <3', 'referencia'=>'AABB00000402', 'tamanho'=>'P', 'cor'=>'Branco',
             'qtde'=>1, 'preco_compra'=>10, 'preco_atacado'=>20, 'preco_varejo'=>40],
        ] : [];
        echo json_encode(['success'=>true, 'products'=>$products]);
    }
} elseif ($action === 'consolidate') {
    file_put_contents(__DIR__.'/../../consolidate.log', $_SERVER['REQUEST_METHOD'].' '.($_POST['id'] ?? ''));
    echo json_encode(['success'=>true, 'created'=>['produtos_cab'=>0, 'produtos_cab_grade'=>0, 'produtos'=>0, 'fotos'=>0], 'processed'=>1]);
} elseif ($action === 'save') {
    $groups = json_decode($_POST['groups_json'], true);
    file_put_contents(__DIR__.'/../../save-payload.json', $_POST['groups_json']);
    if ($groups[0]['items'][0]['r3'] === '1230') {
        http_response_code(422);
        echo json_encode(['success'=>false, 'message'=>'Corrija as inconsistencias.', 'errors'=>['Referência master já existe.']]);
    } else {
        echo json_encode(['success'=>true, 'message'=>'Pre-cadastro gerado com sucesso.', 'created'=>['pre_cadastro_ids'=>[1], 'items'=>4, 'products'=>5]]);
    }
} else {
    echo '{"success":true,"results":[]}';
}
`);
await fs.writeFile(path.join(fixture, 'api/seguranca/options.php'), '<?php header("Content-Type: application/json"); echo \'{"success":true,"results":[]}\';');
await fs.writeFile(path.join(fixture, 'api/compras/cp_compras.php'), `<?php
header('Content-Type: application/json');
file_put_contents(__DIR__.'/../../photo-requests.log', json_encode($_GET)."\\n", FILE_APPEND);
if (($_GET['pedido_id'] ?? '') !== '123' || ($_GET['fornecedor_id'] ?? '') !== 'AA') { http_response_code(422); echo '{}'; exit; }
if (($_GET['referencia'] ?? '') === 'ERRO-PARCIAL' && ($_GET['action'] ?? '') === 'fotos_fornecedor_list') { http_response_code(500); echo '{}'; exit; }
$photos = ($_GET['referencia'] ?? '') === 'SEM-FOTO' ? [] : [['id'=>1,'Sequencia'=>1,'src'=>'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jA1sAAAAASUVORK5CYII=']];
echo json_encode(['success'=>true,'data'=>$photos]);
`);
const chromeProfile = await fs.mkdtemp(path.join(os.tmpdir(), 'allop-pre-cadastro-chrome-'));
const socket = net.createServer();
await new Promise(resolve => socket.listen(0, '127.0.0.1', resolve));
const port = socket.address().port;
await new Promise(resolve => socket.close(resolve));
const server = spawn('php', ['-S', '127.0.0.1:' + port, '-t', fixture], { windowsHide: true, stdio: 'ignore' });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
    '--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + chromeProfile,
    '--no-first-run', '--no-default-browser-check', '--disable-background-networking', 'about:blank'
], { windowsHide: true, stdio: 'ignore' });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
let ws;
try {
    let debugPort;
    for (let n = 0; n < 100; n++) {
        try { debugPort = Number((await fs.readFile(path.join(chromeProfile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); break; }
        catch (_) { await delay(100); }
    }
    assert(debugPort, 'Chrome nao iniciou.');
    const targets = await (await fetch('http://127.0.0.1:' + debugPort + '/json/list')).json();
    ws = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let sequence = 0;
    const pending = new Map();
    const errors = [];
    function command(method, params = {}) {
        const id = ++sequence;
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => { pending.delete(id); reject(new Error('Timeout: ' + method)); }, 15000);
            pending.set(id, { resolve, reject, timer });
            ws.send(JSON.stringify({ id, method, params }));
        });
    }
    ws.onmessage = event => {
        const data = JSON.parse(event.data);
        if (data.id && pending.has(data.id)) {
            const result = pending.get(data.id); pending.delete(data.id); clearTimeout(result.timer);
            if (data.error) result.reject(new Error(data.error.message)); else result.resolve(data.result);
        } else if (data.method === 'Runtime.exceptionThrown') errors.push(data.params.exceptionDetails.text);
    };
    async function evaluate(expression) {
        const result = await command('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
        return result.result.value;
    }
    async function waitFor(expression) {
        for (let n = 0; n < 100; n++) { if (await evaluate(expression)) return; await delay(100); }
        throw new Error('Condicao nao atendida: ' + expression + '\n' + JSON.stringify({ errors, body: await evaluate('document.body?.textContent.slice(0, 1200)') }));
    }
    await command('Page.enable'); await command('Runtime.enable'); await command('Network.enable');
    await command('Network.setBlockedURLs', { urls: ['*fonts.googleapis.com*', '*fonts.gstatic.com*'] });
    await command('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    const base = 'http://127.0.0.1:' + port;
    await command('Page.navigate', { url: base + '/session.php' });
    await waitFor("document.body?.textContent.trim() === 'ok'");
    await command('Page.navigate', { url: base + '/mod/compras/pre_cadastro_produtos_form.php?id=1' });
    await waitFor("document.querySelectorAll('.pre-cadastro-fotos-tab').length === 4");
    assert.deepEqual(await evaluate("[...document.querySelectorAll('#pre-cadastro-item-0-0-heading .pre-cadastro-ref-badge strong')].map(badge => badge.textContent)"),
        ['AA (Fornecedor Teste)', 'BB (Categoria Teste)']);
    assert.equal(await evaluate("[...document.querySelectorAll('[data-field=agrupar_cores_duplicadas]')].every(input=>input.value==='S' && input.parentElement.querySelector('input[type=checkbox]').checked)"), true);
    assert.equal(await fs.readFile(path.join(fixture, 'photo-requests.log'), 'utf8').catch(() => ''), '', 'Fotos devem carregar somente ao abrir a aba.');
    await evaluate("document.querySelector('#pre-cadastro-item-0-0-heading button').click()");
    await waitFor("document.querySelector('#pre-cadastro-item-0-0-collapse').classList.contains('show')");
    await evaluate("document.querySelector('#pre-cadastro-item-0-0-tributos-tab').click()");
    assert.equal(await evaluate("document.querySelector('#pre-cadastro-item-0-0-tributos [data-field=origem]').value"), '0');
    assert.equal(await evaluate("document.querySelector('#pre-cadastro-item-0-0-tributos [data-field=cst_icms]').value"), '000');
    assert.equal(await evaluate("document.querySelector('#pre-cadastro-item-0-0-tributos [data-field=cfop]').value"), '6102');
    assert.equal(await evaluate("document.querySelector('#pre-cadastro-item-0-0-tributos [data-field=reducao_icms]').value"), '12.5');
    assert.equal(await evaluate("document.querySelector('#pre-cadastro-item-0-0-tributos [data-field=aliquota_icms]').value"), '0');
    await evaluate("const aliquota=document.querySelector('#pre-cadastro-item-0-0-tributos [data-field=aliquota_pis]'); aliquota.value='2.15'; aliquota.dispatchEvent(new Event('input',{bubbles:true}))");
    await evaluate("document.querySelector('#pre-cadastro-item-0-0-fotos-tab').click()");
    await waitFor("document.querySelectorAll('#pre-cadastro-item-0-0-fotos .pre-cadastro-foto-select').length === 2");
    assert.equal(await evaluate("document.querySelectorAll('.pre-cadastro-foto-select:checked').length"), 0);
    await evaluate("document.querySelector('#pre-cadastro-item-0-0-fotos input[value=\"fornecedor:1\"]').click()");
    assert.equal(await evaluate("document.querySelector('#pre-cadastro-item-0-0-fotos .pre-cadastro-foto-select:checked').value"), 'fornecedor:1');
    await evaluate("document.querySelector('#pre-cadastro-item-0-0-fotos input[value=\"kidstok:1\"]').click()");
    assert.equal(await evaluate("document.querySelectorAll('#pre-cadastro-item-0-0-fotos input:checked').length"), 1);
    await evaluate("document.querySelector('.pre-cadastro-foto-zoom').click()");
    await waitFor("document.querySelector('#pre-cadastro-foto-preview-modal').classList.contains('show')");
    await waitFor("!bootstrap.Modal.getInstance(document.querySelector('#pre-cadastro-foto-preview-modal'))._isTransitioning");
    await evaluate("document.querySelector('#pre-cadastro-foto-preview-modal .btn-close').click()");
    await waitFor("!document.querySelector('#pre-cadastro-foto-preview-modal').classList.contains('show')");
    await evaluate("document.querySelector('#pre-cadastro-item-0-0-dados-tab').click(); const input=document.querySelector('[data-field=descricao]'); input.value='Edicao preservada'; input.dispatchEvent(new Event('input',{bubbles:true}));");
    await evaluate("document.querySelector('#pre-cadastro-item-0-0-fotos-tab').click(); document.querySelector('#pre-cadastro-item-0-0-fotos .pre-cadastro-fotos-reload').click()");
    await waitFor("!!document.querySelector('#pre-cadastro-item-0-0-fotos input[value=\"kidstok:1\"]:checked')");
    assert.equal(await evaluate("preCadastroGroups[0].items[0].descricao"), 'Edicao preservada');
    assert.equal(await evaluate("Number(preCadastroGroups[0].items[0].aliquota_pis)"), 2.15, 'Preservar edicao tributaria ao navegar entre abas.');
    for (const index of [1, 2, 3]) {
        await evaluate(`document.querySelector('#pre-cadastro-item-0-${index}-heading button').click()`);
        await waitFor(`document.querySelector('#pre-cadastro-item-0-${index}-collapse').classList.contains('show')`);
        await evaluate(`document.querySelector('#pre-cadastro-item-0-${index}-fotos-tab').click()`);
        await waitFor(`document.querySelector('#pre-cadastro-item-0-${index}-fotos .pre-cadastro-fotos-reload') !== null`);
    }
    assert.equal(await evaluate("document.querySelectorAll('#pre-cadastro-item-0-1-fotos input:checked').length"), 0, 'Selecao isolada por item.');
    assert(await evaluate("document.querySelector('#pre-cadastro-item-0-2-fotos').textContent.includes('Nenhuma imagem')"));
    assert.equal(await evaluate("document.querySelectorAll('#pre-cadastro-item-0-3-fotos .pre-cadastro-foto-select').length"), 1, 'Erro de uma origem preserva a outra.');
    assert(await evaluate("!!document.querySelector('#pre-cadastro-item-0-3-fotos .alert-warning')"));
    await evaluate("document.querySelector('#pre-cadastro-item-0-3-fotos input').click()");
    const desktop = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
    await fs.writeFile(path.join(fixture, 'pre-cadastro-desktop.png'), Buffer.from(desktop.data, 'base64'));
    await command('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    assert(await evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), 'Overflow horizontal no celular.');
    const mobile = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
    await fs.writeFile(path.join(fixture, 'pre-cadastro-mobile.png'), Buffer.from(mobile.data, 'base64'));

    const formUrl = base + '/mod/compras/pre_cadastro_produtos_form.php';
    await command('Page.navigate', { url: formUrl + '?pedido_id=123' });
    await waitFor("document.querySelector('#btn-pre-cadastro-save:enabled') !== null");
    await evaluate(`(() => {
        const item = document.querySelector('#pre-cadastro-item-0-0-collapse');
        const color = item.querySelector('[data-product-index="1"][data-field=cor]');
        color.add(new Option('02 - Branco', '02', true, true));
        $(color).trigger('change');
        const r3 = item.querySelector('[data-field=r3]');
        r3.value = '7890';
        r3.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor("document.querySelector('#pre-cadastro-item-0-0-collapse [data-field=descricao]').value === 'Descrição do catálogo'");
    assert.equal(await evaluate(`(() => {
        const warning = document.querySelector('#pre-cadastro-item-0-0-collapse .pre-cadastro-master-warning');
        return !warning.classList.contains('d-none') && warning.nextElementSibling.matches('[role=tablist]');
    })()`), true);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('#pre-cadastro-item-0-0-collapse select[data-field=cor]')]
        .map(control => [control.value, control.disabled])`), [['01', true], ['02', false]]);
    assert.equal(await evaluate("document.querySelector('#pre-cadastro-item-0-0-collapse select[data-field=ncm] option:checked').text"), 'NCM do catálogo');
    assert.equal(await evaluate(`(() => {
        const item = document.querySelector('#pre-cadastro-item-0-0-collapse');
        return item.querySelector('[data-field=descricao]').disabled && item.querySelector('[data-field=ncm]').disabled
            && item.querySelector('[data-field=aliquota_icms]').disabled && !item.querySelector('[data-field=r3]').disabled;
    })()`), true);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('#pre-cadastro-item-0-0-collapse .pre-cadastro-product')]
        .map(row => [...row.querySelectorAll('input[type=checkbox]')].map(control => [control.checked, control.disabled]))`),
        [[[true, true], [true, true]], [[false, false], [false, false]]]);
    await evaluate(`void $('#pre-cadastro-item-0-0-collapse select[data-product-index="1"][data-field=cor]').val('01').trigger('change')`);
    await waitFor("document.querySelectorAll('#pre-cadastro-item-0-0-collapse .pre-cadastro-product input[type=checkbox]:disabled').length === 4");
    await evaluate(`(() => {
        const r3 = document.querySelector('#pre-cadastro-item-0-0-collapse [data-field=r3]');
        r3.value = '0000';
        r3.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor("document.querySelector('#pre-cadastro-item-0-0-collapse [data-field=descricao]').value === 'Produto ficticio 0' && document.querySelectorAll('#pre-cadastro-item-0-0-collapse select[data-field=cor]:enabled').length === 2");
    assert.equal(await evaluate("document.querySelector('#pre-cadastro-item-0-0-collapse .pre-cadastro-master-warning').classList.contains('d-none')"), true);
    await evaluate(`void $('#pre-cadastro-item-0-0-collapse select[data-product-index="1"][data-field=cor]').val('01').trigger('change')`);
    await evaluate(`(() => {
        const item = document.querySelector('#pre-cadastro-item-0-0-collapse');
        item.querySelector('[data-field=descricao]').value = '';
        item.querySelector('[data-field=descricao_complementar]').value = 'Dados preservados';
        item.querySelector('[data-field=r3]').value = '12';
        item.querySelector('[data-field=linha]').value = '';
        item.querySelector('[data-field=genero_id]').value = '';
        item.querySelector('[data-field=aliquota_ipi]').value = '';
        for (const field of ['preco_cheio', 'setor_laranja']) {
            item.querySelector('[data-product-index="0"][data-field="' + field + '"]').parentElement.querySelector('input[type=checkbox]').click();
        }
        document.querySelector('#btn-pre-cadastro-save').click();
    })()`);
    async function closeSaveAlert(...messages) {
        for (const message of messages) {
            await waitFor(`document.querySelector('#app-ok-alert-modal.show .modal-body')?.textContent.includes(${JSON.stringify(message)})`);
        }
        await waitFor("!bootstrap.Modal.getInstance(document.querySelector('#app-ok-alert-modal'))._isTransitioning");
        await evaluate("document.querySelector('#app-ok-alert-modal .modal-footer button').click()");
        await waitFor("!document.querySelector('#app-ok-alert-modal') || document.querySelector('#app-ok-alert-modal').getAttribute('aria-hidden') === 'true'");
    }
    async function assertDraftPreserved() {
        assert.equal(await evaluate('location.href'), formUrl + '?pedido_id=123');
        assert.equal(await evaluate("document.querySelector('[data-field=descricao_complementar]').value"), 'Dados preservados');
        assert.deepEqual(await evaluate(`preCadastroGroups[0].items[0].products.map(product =>
            [product.cor, product.qtde, product.preco_cheio, product.setor_laranja, product.preco_atacado])`),
            [['01', 2, 'S', 'S', 40], ['01', 2, 'N', 'N', 20]]);
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('#pre-cadastro-item-0-0-collapse [data-product-index][data-field=preco_cheio]')]
            .map(control => control.parentElement.querySelector('input[type=checkbox]').checked)`), [true, false]);
    }
    const savePayloadPath = path.join(fixture, 'save-payload.json');
    await closeSaveAlert('Revise os campos obrigatórios', '4 números', 'informe Linha', 'informe Gênero', 'informe Alíquota IPI');
    await assertDraftPreserved();
    await assert.rejects(fs.access(savePayloadPath), { code: 'ENOENT' });

    await evaluate(`(() => {
        const item = document.querySelector('#pre-cadastro-item-0-0-collapse');
        const corrected = { descricao: 'Descrição corrigida', r3: '1230', linha: '1', genero_id: '1', aliquota_ipi: '0' };
        for (const [field, value] of Object.entries(corrected)) {
            item.querySelector('[data-field="' + field + '"]').value = value;
        }
        document.querySelector('#btn-pre-cadastro-save').click();
    })()`);
    await closeSaveAlert('Referência master já existe.');
    await assertDraftPreserved();
    assert.equal(await evaluate("document.querySelector('[data-field=descricao]').value"), 'Descrição corrigida');
    const rejectedProducts = JSON.parse(await fs.readFile(savePayloadPath, 'utf8'))[0].items[0].products;
    assert.deepEqual(rejectedProducts.map(product => product.qtde), [2, 2]);

    await evaluate(`(() => {
        const item = document.querySelector('#pre-cadastro-item-0-0-collapse');
        item.querySelector('[data-field=r3]').value = '1234';
        const color = item.querySelector('[data-product-index="1"][data-field=cor]');
        color.add(new Option('02 - Branco', '02', true, true));
        $(color).trigger('change');
        document.querySelector('#btn-pre-cadastro-save').click();
    })()`);
    await closeSaveAlert('Pre-cadastro gerado com sucesso.');
    await waitFor(`location.href === ${JSON.stringify(formUrl)}`);
    const savedItem = JSON.parse(await fs.readFile(savePayloadPath, 'utf8'))[0].items[0];
    assert.equal(savedItem.descricao_complementar, 'Dados preservados');
    assert.equal(savedItem.cfop_propria, '');
    assert.equal(savedItem.origem, '0');
    assert.equal(savedItem.estilo, '0');
    assert.equal(savedItem.aliquota_ipi, '0');
    assert.deepEqual(savedItem.products.map(product => [product.cor, product.qtde, product.preco_cheio, product.setor_laranja]),
        [['01', 2, 'S', 'S'], ['02', 2, 'N', 'N']]);

    await command('Page.navigate', { url: formUrl + '?pedido_id=124' });
    await waitFor("document.activeElement.matches('#pre-cadastro-item-0-1-collapse [data-field=r2] + .select2-container .select2-selection')");
    await evaluate("document.querySelector('#pre-cadastro-item-0-2-heading button').click()");
    await waitFor("document.activeElement.matches('#pre-cadastro-item-0-2-collapse [data-field=r2] + .select2-container .select2-selection')");
    await evaluate("document.querySelector('#pre-cadastro-item-0-0-heading button').click()");
    await waitFor("document.activeElement.matches('#pre-cadastro-item-0-0-collapse [data-field=r3]')");
    assert.equal(await evaluate("document.querySelector('#pre-cadastro-item-0-2-heading [data-ref-field=r2]').textContent"), '-');
    await evaluate(`(() => {
        const category = document.querySelector('#pre-cadastro-item-0-2-collapse [data-field=r2]');
        category.add(new Option('Categoria & Infantil - AG', 'AG', true, true));
        $(category).trigger('change');
    })()`);
    assert.equal(await evaluate("document.querySelector('#pre-cadastro-item-0-2-heading [data-ref-field=r2]').textContent"), 'AG (Categoria & Infantil)');

    await command('Page.navigate', { url: base + '/mod/compras/pre_cadastro_produtos_lista.php' });
    await waitFor("document.readyState === 'complete' && document.querySelectorAll('.pre-cadastro-lista-toggle').length === 2");
    const listLog = path.join(fixture, 'list-requests.log');
    await assert.rejects(fs.access(listLog), { code: 'ENOENT' });
    assert.deepEqual(await evaluate("[...document.querySelectorAll('.pre-cadastro-lista-detalhe')].map(row => getComputedStyle(row).display)"), ['none', 'none']);
    assert.equal(await evaluate("document.querySelectorAll('.btn-pre-cadastro-consolidar, .btn-generate-purchase').length"), 2);

    async function toggleListProducts(id, open) {
        const target = '#pre-cadastro-lista-detalhe-' + id;
        await evaluate(`document.querySelector('${target}-botao').click()`);
        await waitFor(`document.querySelector('${target}').classList.contains('show') === ${open}
            && !document.querySelector('${target}').classList.contains('collapsing')`);
    }
    await toggleListProducts(1, true);
    await waitFor("document.querySelectorAll('#pre-cadastro-lista-detalhe-1 tbody tr').length === 2");
    assert.deepEqual(await evaluate(`[...document.querySelector('#pre-cadastro-lista-detalhe-1 tbody tr').cells]
        .map(cell => cell.textContent)`), ['Blusa <3', 'AABB00000401', 'P', 'Azul', '2', 'R$ 10,00', 'R$ 20,00', 'R$ 40,00']);
    assert(await evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), 'Overflow da lista expandida no celular.');

    await toggleListProducts(2, true);
    await waitFor("document.querySelector('#pre-cadastro-lista-detalhe-2').textContent.includes('Não foi possível carregar')");
    assert.equal(await evaluate("document.querySelector('#pre-cadastro-lista-detalhe-1-botao').getAttribute('aria-expanded')"), 'false');
    await toggleListProducts(2, false);
    await toggleListProducts(2, true);
    await waitFor("document.querySelector('#pre-cadastro-lista-detalhe-2').textContent.includes('Nenhum produto')");
    await toggleListProducts(1, true);
    assert.equal(await evaluate("document.querySelectorAll('#pre-cadastro-lista-detalhe-1 tbody tr').length"), 2);
    assert.deepEqual((await fs.readFile(listLog, 'utf8')).trim().split(/\r?\n/), ['1', '2', '2']);

    assert.equal(await evaluate("document.querySelector('.btn-pre-cadastro-gravar-fotos')"), null);
    await evaluate("document.querySelector('.btn-pre-cadastro-consolidar').click()");
    await waitFor("document.querySelector('#app-confirm-modal.show') && !bootstrap.Modal.getInstance(document.querySelector('#app-confirm-modal'))._isTransitioning");
    await evaluate("document.querySelector('#app-confirm-yes').click()");
    await closeSaveAlert('Referências consolidadas: 1', 'Novas referências: 0', 'Referências já cadastradas: 1', 'Fotos: 0');
    assert.equal(await fs.readFile(path.join(fixture, 'consolidate.log'), 'utf8'), 'POST 1');

    assert.deepEqual(errors, [], 'Erros JavaScript.');
    console.log('PASS: checkbox padrao, fotos sob demanda, selecao por item/origem, ampliacao, recarga sem perder edicoes, estado vazio, erro parcial e layout mobile.');
    console.log('PASS: dados e variacoes preservados apos validacoes local e da API, com gravacao apos corrigir os campos.');
    console.log('PASS: foco na categoria vazia ou no R3 ao abrir um item.');
    console.log('PASS: accordion da lista carrega as variacoes sob demanda e permite tentar novamente apos erro.');
    console.log('PASS: a consolidacao informa o total de referencias, novas e existentes, e de fotos.');
    console.log('Fixture e capturas:', fixture);
} finally {
    if (ws) ws.close();
    chrome.kill(); server.kill();
}
