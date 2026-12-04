"""Smoke test HTTP em cópia temporária do projeto, sem conexão aos bancos configurados.

Executar com: python tests/produtos_http_test.py
Requer PHP CLI com pdo_sqlite. A fixture adapta FOR UPDATE e metadados MySQL.
"""
import base64
import http.cookiejar
import json
from pathlib import Path
import shutil
import socket
import sqlite3
import subprocess
import tempfile
import time
import urllib.error
import urllib.request


ROOT = Path(__file__).resolve().parents[1]
TEMP = Path(tempfile.mkdtemp(prefix="allop-produtos-test-"))
FILES = [
    "config/app.php", "config/produtos.php", "config/produtos_schema.json",
    "includes/auth.php", "includes/permissions.php", "includes/layout.php",
    "includes/produtos.php", "includes/produtos_workflow.php", "api/bootstrap.php",
    "api/cadastros/produtos.php", "api/cadastros/produtos_processos.php",
    "api/compras/pre_cadastro_produtos.php", "includes/pre_cadastro_tributos.php",
    "includes/pre_cadastro_validacao.php",
    "mod/cadastros/produtos/produtos_lista.php", "mod/cadastros/produtos/produtos_form.php",
    "scripts/seed_produtos.php",
    "includes/grupo_categoria.php", "api/cadastros/grupo_categoria.php",
    "api/cadastros/produtos_associacoes.php",
    "mod/cadastros/produtos/grupo_categoria_grid.php",
    "includes/produtos_valores.php", "api/cadastros/produtos_valores.php",
    "mod/cadastros/produtos/valores_grid.php",
    "mod/cadastros/produtos/produtos_accordion.php",
]
for filename in FILES:
    target = TEMP / filename
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(ROOT / filename, target)

schemas = json.loads((ROOT / "config/produtos_schema.json").read_text(encoding="utf-8"))
db = sqlite3.connect(TEMP / "fixture.sqlite")
keys = {"produtos_cab": "Referencia", "produtos_cab_grade": "Distribuidora", "produtos": "Codigo",
        "produtos_precos_cab": "ID", "produtos_precos_cab_h": "ID", "produtos_precos_itens": "IDItens",
        "produtos_precos_itens_h": "IDItens", "produtos_log_preco": "Id", "produtos_medidas": "Sigla",
        "cests_ncm": "ncm", "cfops": "CFOP"}
for table, schema in schemas.items():
    columns = []
    for name, field in schema["fields"].items():
        numeric = field["type"] in ("int", "bigint", "tinyint", "smallint", "double", "decimal", "float")
        kind = "INTEGER" if field["auto"] or numeric else "TEXT"
        part = f'"{name}" {kind}'
        if name == keys.get(table, "Codigo") and table not in ("produtos_barras",):
            part += " PRIMARY KEY" + (" AUTOINCREMENT" if field["auto"] else "")
        if field["default"] is not None:
            part += " DEFAULT '" + str(field["default"]).replace("'", "''") + "'"
        columns.append(part)
    if table == "produtos":
        columns.append('FOREIGN KEY (Grupo, GrupoCategoria) REFERENCES produtos_grupos(Grupo, SubGrupo)')
    db.execute(f'CREATE TABLE "{table}" (' + ", ".join(columns) + ")")
db.executescript("""
CREATE TABLE produtos_fotos(Referencia TEXT, Sequencia INTEGER, Foto BLOB, Usuario TEXT, Inclusao TEXT);
CREATE TABLE produtos_referencias_prod(Referencia TEXT);
CREATE TABLE cp_compras(id INTEGER PRIMARY KEY, status_id INTEGER, Fornecedor_id TEXT);
INSERT INTO cp_compras VALUES (19, 2, 'AA'), (20, 2, 'AA'), (21, 2, 'AA');
CREATE TABLE cp_compras_itens(id INTEGER PRIMARY KEY, cp_compras_id INTEGER, referencia_fornecedor TEXT);
INSERT INTO cp_compras_itens VALUES (1, 19, 'REF'), (2, 20, 'REF'), (17904, 21, 'REF-SEM-FOTO');
CREATE TABLE pre_cadastro(
 id INTEGER PRIMARY KEY, consolidado INTEGER DEFAULT 0, compra INTEGER DEFAULT 0, cp_compras_id INTEGER, cd_id INTEGER, empresa_id INTEGER,
 fornecedor_id TEXT, Categoria TEXT, data_entrega TEXT, markup_franqueadora REAL, markup_franquia REAL,
 markup_total REAL, valor_total REAL, Itens INTEGER, QtdeItens INTEGER, Tamanhos INTEGER, QtdeTamanhos INTEGER,
 Cores INTEGER, QtdeCores INTEGER);
CREATE TABLE pre_cadastro_item(
 id INTEGER PRIMARY KEY, pre_cadastro_id INTEGER, cp_compras_itens_id INTEGER, referencia_fornecedor TEXT, referencia_master TEXT,
 r1 TEXT, r2 TEXT, r3 TEXT, codigo_fornecdor TEXT, colecao_id INTEGER, linha INTEGER, Grupo TEXT, grupo_categoria TEXT,
 composicao_id INTEGER, caracteristica_id INTEGER, genero_id INTEGER, descricao TEXT, Unidade TEXT, ncm TEXT,
 origem TEXT, cst_icms TEXT, cst_pis TEXT, cst_cofins TEXT, cst_ipi TEXT, cfop TEXT, cfop_propria TEXT,
 composicao TEXT, descricao_complementar TEXT, estilo INTEGER, peso REAL, setor_laranja TEXT, preco_cheio TEXT,
 encomenda TEXT, preco_compra REAL, preco_compra_tabela REAL, preco_venda_tabela REAL, sts INTEGER,
 aliquota_icms REAL, reducao_icms REAL, aliquota_pis REAL, aliquota_cofins REAL, aliquota_ipi REAL, compra_nro INTEGER DEFAULT 0);
CREATE TABLE pre_cadastro_item_pro(
 id INTEGER PRIMARY KEY, pre_cadastro_item_id INTEGER, referencia_master TEXT, referencia TEXT,
 tamanho TEXT, cor TEXT, sku TEXT, qtde REAL, preco_fornecedor REAL, preco_compra REAL, preco_atacado REAL, preco_varejo REAL,
 compra_nro INTEGER DEFAULT 0, preco_cheio TEXT, setor_laranja TEXT, UNIQUE(referencia, pre_cadastro_item_id));
CREATE TRIGGER pre_cadastro_item_delete AFTER DELETE ON pre_cadastro_item BEGIN
 DELETE FROM pre_cadastro_item_pro WHERE pre_cadastro_item_id = OLD.id;
END;
CREATE TABLE seg_menu(id INTEGER PRIMARY KEY, menu TEXT);
CREATE TABLE seg_perfil(id INTEGER PRIMARY KEY, nome TEXT);
CREATE TABLE seg_aplicacoes(id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT, rota TEXT, menu_id INTEGER, ordem INTEGER);
CREATE TABLE seg_perfil_permissoes(id INTEGER PRIMARY KEY AUTOINCREMENT, perfil_id INTEGER, aplicacao_id INTEGER,
 visualizar INTEGER, inserir INTEGER, editar INTEGER, excluir INTEGER, imprimir INTEGER, exportar INTEGER, processar INTEGER);
INSERT INTO seg_menu VALUES(30, 'Cadastros');
INSERT INTO seg_perfil VALUES(1, 'Administrador');
CREATE TABLE compras(
 CD INTEGER, Empresa INTEGER, Pedido INTEGER, FornecedorCodigo TEXT, Referencia TEXT, DataPedido TEXT,
 HoraPedido TEXT, PrevisaoEntrega TEXT, QtdeTotal REAL, Itens INTEGER, QtdeEntregue REAL, QtdeSaldo REAL,
 ValorTotal REAL, Observacoes TEXT, Usuario TEXT, Inclusao TEXT, Alteracao TEXT, Controle INTEGER,
 PRIMARY KEY (CD, Pedido));
CREATE TABLE compras_itens(
 CD INTEGER, Pedido INTEGER, Produto TEXT, Sequencia INTEGER, Distribuidora TEXT, Referencia TEXT,
 Quantidade REAL, ValorUnitario REAL, ValorTotal REAL, Entregue REAL, Saldo REAL, PrevisaoEntrega TEXT,
 PRIMARY KEY (CD, Pedido, Produto, Sequencia));
CREATE TRIGGER compras_itens_after_insert AFTER INSERT ON compras_itens BEGIN
 UPDATE compras SET Itens = Itens + 1, QtdeTotal = QtdeTotal + NEW.Quantidade,
  QtdeSaldo = QtdeSaldo + NEW.Quantidade, ValorTotal = ValorTotal + NEW.ValorTotal
  WHERE CD = NEW.CD AND Pedido = NEW.Pedido;
END;
""")
for table in ("pre_cadastro", "pre_cadastro_item", "pre_cadastro_item_pro"):
    schema, = db.execute("SELECT sql FROM sqlite_master WHERE name = ?", (table,)).fetchone()
    db.execute(schema.replace(f"CREATE TABLE {table}(", f"CREATE TABLE {table}_hst(", 1))


def insert(table, values):
    columns = ", ".join('"' + key + '"' for key in values)
    db.execute(f'INSERT INTO "{table}" ({columns}) VALUES (' + ", ".join("?" for _ in values) + ")", list(values.values()))


for table, values in [
    ("produtos_fornecedor", {"Codigo": "AA", "NomeFornecedor": "Fornecedor", "Status": "Ativo"}),
    ("produtos_categorias", {"Codigo": "BB", "TipoProduto": "Categoria R2", "Status": "Ativo"}),
    ("produtos_grupos_livre", {"Codigo": 1, "GrupoLivre": "INFANTIL", "Sts": "Ativo"}),
    ("produtos_categorias_livre", {"Codigo": 1, "CategoriaLivre": "CAMISETA", "Sts": "Ativo"}),
    ("produtos_grupos", {"Codigo": 1, "Grupo": "INFANTIL", "SubGrupo": "CAMISETA", "Status": "Ativo"}),
    ("produtos_colecao", {"Codigo": 1, "Colecao": "VERAO", "Status": "Ativo"}),
    ("produtos_linhas", {"Codigo": 1, "Linha": "LINHA", "Status": "Ativo"}),
    ("produtos_composicoes", {"Codigo": 1, "Composicao": "ALGODAO", "Status": "Ativo"}),
    ("produtos_caracteristicas", {"Codigo": 1, "Caracteristica": "LISA", "Status": "Ativo"}),
    ("produtos_generos", {"Codigo": 1, "Genero": "UNISSEX", "Abreviado": "UN", "Status": "Ativo"}),
    ("produtos_estilos", {"Codigo": 0, "Descricao": "PADRAO", "Status": "Ativo"}),
    ("produtos_medidas", {"Sigla": "UN", "Unidade": "UNIDADE", "Status": "Ativo"}),
    ("cests_ncm", {"ncm": "12345678", "descricao": "NCM", "Status": "Ativo"}),
    ("cfops", {"CFOP": "5102", "Descricao": "VENDA", "Status": "Ativo"}),
    ("st_origem", {"Codigo": "0", "Descricao": "NACIONAL", "Status": "Ativo"}),
    ("st_icms", {"Codigo": "000", "Descricao": "ICMS", "Status": "Ativo"}),
    ("st_pis", {"Codigo": "01", "Descricao": "PIS", "Status": "Ativo"}),
    ("st_cofins", {"Codigo": "01", "Descricao": "COFINS", "Status": "Ativo"}),
    ("st_ipi", {"Codigo": "01", "Descricao": "IPI", "Status": "Ativo"}),
    ("produtos_prm", {"Codigo": 1, "CFOP": "5102", "Origem": "0", "CST_ICMS": "000", "CST_PIS": "01", "CST_COFINS": "01", "CST_IPI": "01", "PrecoAtacadoMetadeVarejo": "S", "UpperCase": "N"}),
]:
    insert(table, values)
for code in ("01", "02"):
    insert("produtos_cor", {"Codigo": code, "Nome": "COR " + code, "Status": "Ativo"})
for code in ("04", "06"):
    insert("produtos_tamanho", {"Codigo": code, "Nome": "TAM " + code, "Status": "Ativo"})
db.commit()
db.close()

photos = sqlite3.connect(TEMP / "fotos.sqlite")
photos.executescript("""
CREATE TABLE cp_compras_fotos(id INTEGER PRIMARY KEY, cp_compras_id INTEGER, ref_fornecedor TEXT, fornecedor_id TEXT,
 Sequencia INTEGER, foto BLOB);
CREATE TABLE cp_compras_fotos_ks(id INTEGER PRIMARY KEY, cp_compras_id INTEGER, ref_fornecedor TEXT, fornecedor_id TEXT,
 Sequencia INTEGER, foto BLOB);
CREATE TABLE produtos_fotos(Referencia TEXT PRIMARY KEY CHECK(length(Referencia)=8), Usuario TEXT, Inclusao TEXT);
CREATE TABLE produtos_fotos_multi(fileid INTEGER PRIMARY KEY, Referencia TEXT NOT NULL, Foto BLOB NOT NULL,
 filename TEXT, Externo INTEGER NOT NULL, FOREIGN KEY(Referencia) REFERENCES produtos_fotos(Referencia));
""")
photos.close()

(TEMP / "config/database.php").write_text("""<?php
require_once __DIR__.'/app.php';
const DB_NAME = 'fixture';
const DB_HOST = 'fixture';
const DB_FOTOS_HOST = 'fixture';
const DB_FOTOS_NAME = 'fotos_fixture';
class FixturePDO extends PDO {
 public function prepare(string $query, array $options=[]): PDOStatement|false {
  $query = str_replace(' FOR UPDATE', '', $query);
  if (str_contains($query, 'information_schema.TABLES'))
   $query = "SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name=:table_name";
  if (str_contains(strtolower($query), 'information_schema.columns'))
   $query = str_contains($query, ':column_name')
    ? 'SELECT COUNT(*) FROM pragma_table_info(:table_name) WHERE name = :column_name'
    : 'SELECT name AS COLUMN_NAME FROM pragma_table_info(:table_name) ORDER BY cid';
  if (str_contains($query, 'information_schema.KEY_COLUMN_USAGE'))
   $query = "SELECT '' AS TABLE_NAME, '' AS COLUMN_NAME, '' AS REFERENCED_COLUMN_NAME WHERE 1=0 AND :table IS NOT NULL";
  return parent::prepare($query, $options);
 }
}
function db(): PDO {
 static $pdo;
 if (!$pdo) {
  $pdo = new FixturePDO('sqlite:'.__DIR__.'/../fixture.sqlite', null, null,
   [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
  $pdo->exec('ATTACH DATABASE '.$pdo->quote(__DIR__.'/../fotos.sqlite').' AS fotos_fixture');
 }
 return $pdo;
}
""", encoding="utf-8")
(TEMP / "setup.php").write_text("""<?php
require __DIR__.'/config/database.php'; require __DIR__.'/scripts/seed_produtos.php';
registrar_aplicacoes_produtos(db()); registrar_aplicacoes_produtos(db());
echo db()->query('SELECT COUNT(*) FROM seg_aplicacoes')->fetchColumn();
""", encoding="utf-8")
result = subprocess.run(["php", str(TEMP / "setup.php")], capture_output=True, text=True)
assert result.returncode == 0 and result.stdout == "28", result.stdout + result.stderr
(TEMP / "session.php").write_text("""<?php
require __DIR__.'/includes/auth.php';
login_user(['id'=>1,'login'=>'fixture','nome'=>'Teste','perfil_id'=>1]); $_SESSION['produtos_csrf']='fixture-token'; echo 'ok';
""", encoding="utf-8")
sock = socket.socket()
sock.bind(("127.0.0.1", 0))
port = sock.getsockname()[1]
sock.close()
base = "http://127.0.0.1:" + str(port)
log = open(TEMP / "server.log", "w", encoding="utf-8")
kwargs = {"creationflags": subprocess.CREATE_NO_WINDOW} if hasattr(subprocess, "CREATE_NO_WINDOW") else {}
server = subprocess.Popen(["php", "-S", "127.0.0.1:" + str(port), "-t", str(TEMP)], stdout=log, stderr=log, **kwargs)
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
checks = 0


def request(path, data=None, status=200):
    global checks
    body = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(base + path, body, {"Content-Type": "application/json"})
    try:
        response = opener.open(req)
        code, raw = response.status, response.read()
    except urllib.error.HTTPError as error:
        code, raw = error.code, error.read()
    assert code == status, (path, code, raw, "Log: " + str(TEMP / "server.log"))
    checks += 1
    return json.loads(raw)


def api(entity, action="list", data=None, status=200):
    return request("/api/cadastros/produtos.php?cadastro=" + entity + "&action=" + action, data, status)


def process(action, data=None, status=200):
    return request("/api/cadastros/produtos_processos.php", {"action": action, "csrf": "fixture-token", **(data or {})}, status)


def consolidate_pre_cadastro(pre_cadastro_id, status=200):
    return request("/api/compras/pre_cadastro_produtos.php?action=consolidate", {"id": pre_cadastro_id}, status)


try:
    for _ in range(50):
        try:
            opener.open(base + "/session.php")
            break
        except urllib.error.URLError:
            time.sleep(0.1)
    for entity in ["produtos", "valores", "outras_informacoes", "precos_lote", "fotos", "consolidar", "consulta_geral", "consulta_precos", "parametros", "importar_antigos", "colecao", "linha", "grupo", "grupos_tamanho", "categoria", "composicao", "caracteristica", "grupo_categoria", "categoria_composicao", "categoria_caracteristica", "fornecedor", "categoria_r2", "tamanho", "ordenar_tamanho", "cor", "genero", "estilo", "medida"]:
        grid_rows = api(entity)["data"]
        for grid_row in grid_rows:
            assert all(field in grid_row for field in ("Inclusao", "Alteracao", "Usuario")), entity
        if entity == "parametros":
            assert grid_rows and all(grid_rows[0][field] is None for field in ("Inclusao", "Alteracao", "Usuario"))
        raw = opener.open(base + "/mod/cadastros/produtos/produtos_lista.php?cadastro=" + entity).read()
        marker = b"window.produtosAccordionConfig" if entity == "produtos" else (b"window.produtosValoresConfig" if entity == "valores" else (b"window.grupoCategoriaConfig" if entity in ("grupo_categoria", "grupos_tamanho", "categoria_composicao", "categoria_caracteristica") else b"window.produtosConfig"))
        assert marker in raw and b"menu-submenu" in raw, entity
        checks += 1
    api("invalido", status=404)
    api("colecao", "save", {"csrf": "bad"}, 403)
    api("colecao", "save", {"Colecao": "NOVA", "Status": "Ativo", "Externo": "2", "csrf": "fixture-token"}, 422)
    new = api("colecao", "save", {"Colecao": "NOVA", "Status": "Ativo", "Externo": "0", "csrf": "fixture-token"})["id"]
    api("colecao", "save", {"id": new, "Colecao": "ALTERADA", "Status": "Ativo", "Externo": "1", "csrf": "fixture-token"})
    assert api("colecao", "get", {"id": new})["data"]["Colecao"] == "ALTERADA"
    api("colecao", "delete", {"id": new, "csrf": "fixture-token"})

    product = {"Fornecedor": "AA", "Categoria": "BB", "CodFornecedorR3": "1234", "CodFornecedor": "REF TESTE", "Grupo": "INFANTIL", "GrupoCategoria": "CAMISETA", "Colecao": 1, "Linha": 1, "Composicao": 1, "Caracteristica": 1, "Genero": 1, "Descricao": "PRODUTO TESTE", "DescricaoComplementar": "", "Unidade": "UN", "Cor": ["01", "02"], "Tamanho": ["04", "06"], "NCM": "12345678", "CST_ICMS": "000", "Origem": "0", "CST_PIS": "01", "CST_COFINS": "01", "CST_IPI": "01", "CFOP": "5102", "CFOP_ProducaoProria": "", "PrecoCompra": 10, "PrecoCompraTabela": 20, "PrecoVendaTabela": 40, "Status": "Ativo", "Estilo": 0, "csrf": "fixture-token"}
    api("produtos", "save", {**product, "GrupoCategoria": "INVALIDA"}, 422)
    saved = api("produtos", "save", product)
    audit_grid = api("produtos", "list", {"product_reference": saved["id"]})["data"][0]
    assert audit_grid["Inclusao"] and audit_grid["Alteracao"] and audit_grid["Usuario"] == "fixture"
    assert saved["id"] == "AABB1234" and saved["created"] == 4, saved
    reference = saved["id"]
    assert api("produtos", "product_search", {"q": reference})["results"][0]["id"] == reference
    assert api("produtos", "product_search", {"q": "PRODUTO TESTE"})["results"][0]["id"] == reference
    assert api("produtos", "product_search", {"q": "NAOEXISTE"})["results"] == []
    assert api("produtos", "list", {"product_reference": reference})["data"][0]["Referencia"] == reference
    assert api("produtos", "list", {"product_reference": reference[:4]})["data"] == []
    # Filtros multiplos: OR dentro de cada campo, AND entre fornecedor e categoria.
    filter_db = sqlite3.connect(TEMP / "fixture.sqlite")
    filter_db.row_factory = sqlite3.Row
    base_header = dict(filter_db.execute("SELECT * FROM produtos_cab WHERE Referencia=?", (reference,)).fetchone())
    for extra_ref, supplier, category in [("CCBB0001", "CC", "BB"), ("AADD0001", "AA", "DD"), ("CCDD0001", "CC", "DD")]:
        header = {**base_header, "Referencia": extra_ref, "Fornecedor": supplier, "Categoria": category}
        columns = ", ".join('"' + key + '"' for key in header)
        filter_db.execute('INSERT INTO produtos_cab (' + columns + ') VALUES (' + ','.join('?' for _ in header) + ')', list(header.values()))
    filter_db.commit()
    assert len(api("produtos", "list", {"Fornecedor": ["AA", "CC"]})["data"]) == 4
    assert len(api("produtos", "list", {"Categoria": ["BB", "DD"]})["data"]) == 4
    assert {r["Referencia"] for r in api("produtos", "list", {"Fornecedor": ["AA"], "Categoria": ["DD"]})["data"]} == {"AADD0001"}
    assert len(api("produtos", "list", {"Fornecedor": ["AA", "CC"], "Categoria": ["DD"]})["data"]) == 2
    assert len(api("produtos", "list", {"Fornecedor": [], "Categoria": []})["data"]) == 4
    assert len(api("produtos", "list", {"Fornecedor": ["AA", "AA"]})["data"]) == 2
    api("produtos", "list", {"Fornecedor": [["AA"]]}, 422)
    api("produtos", "list", {"Categoria": ["INVALIDA"]}, 422)
    get_filters = json.loads(opener.open(base + "/api/cadastros/produtos.php?cadastro=produtos&action=list&Fornecedor[]=AA&Fornecedor[]=CC&Categoria[]=DD").read())
    assert len(get_filters["data"]) == 2
    checks += 1
    filter_db.execute("DELETE FROM produtos_cab WHERE Referencia IN ('CCBB0001','AADD0001','CCDD0001')")
    filter_db.commit()
    filter_db.close()
    assert len(api("produtos", "get", {"id": reference})["details"]) == 4
    raw = opener.open(base + "/mod/cadastros/produtos/produtos_form.php?cadastro=produtos&id=" + reference).read()
    assert b'Cor[]' in raw and b'Tamanho[]' in raw
    process("consolidate", {"id": reference})
    assert api("produtos", "list", {"Tamanho": "06"})["data"][0]["Referencia"] == reference
    assert api("produtos", "list", {"Cor": "02"})["data"][0]["Referencia"] == reference
    assert api("produtos", "list", {"Tamanho": "60"})["data"] == []
    price_history = api("produtos", "price_history", {"id": reference})
    assert len(price_history["data"]) == 4
    one_history = api("produtos", "price_history", {"id": reference, "reference": "AABB12340401"})
    assert len(one_history["data"]) == 1 and one_history["data"][0]["Referencia"] == "AABB12340401"
    api("produtos", "price_history", {"id": reference, "reference": "OTHER1230401"}, 422)
    api("produtos", "price_history", {"id": "INEXISTE"}, 404)
    editor_before = api("produtos", "get", {"id": reference})
    rows = api("consulta_geral")["data"]
    assert len(rows) == 4 and rows[0]["Codigo"] == "00115001", rows
    codes = {row["Distribuidora"]: row["Codigo"] for row in rows}
    api("produtos", "save", {**product, "id": reference, "Descricao": "DESCRICAO ALTERADA"})
    api("produtos", "save", {**product, "id": reference, "version": editor_before["version"], "Descricao": "NAO DEVE GRAVAR"}, 409)
    assert api("produtos", "get", {"id": reference})["data"]["Descricao"] == "DESCRICAO ALTERADA"
    # Historico paginado, mais recente primeiro, sem incluir logs de outro produto.
    history_db = sqlite3.connect(TEMP / "fixture.sqlite")
    history_db.executemany("INSERT INTO produtos_log_preco (DataHora,Produto,Referencia,Acao,VarejoOLD,VarejoNEW,AtacadoOLD,AtacadoNEW,CompraOLD,CompraNEW,Usuario) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
        [("2099-01-01 10:00:00", "00115001", "AABB12340401", "Alteracao", 40, 42, 20, 21, 10, 10, "history-test") for _ in range(52)]
        + [("2099-01-01 10:00:00", "99999999", "ZZZZ00000401", "Alteracao", 40, 42, 20, 21, 10, 10, "outro")])
    history_db.commit()
    history_page = api("produtos", "price_history", {"id": reference})
    assert len(history_page["data"]) == 50 and history_page["more"]
    assert history_page["data"][0]["Id"] > history_page["data"][1]["Id"]
    next_history = api("produtos", "price_history", {"id": reference, "page": 2})
    assert len(next_history["data"]) == 6 and not next_history["more"]
    history_db.execute("DELETE FROM produtos_log_preco WHERE Usuario IN ('history-test','outro')")
    history_db.execute("UPDATE seg_perfil_permissoes SET visualizar=0 WHERE aplicacao_id=(SELECT id FROM seg_aplicacoes WHERE rota LIKE '%cadastro=produtos')")
    history_db.commit()
    api("produtos", "price_history", {"id": reference}, 403)
    history_db.execute("UPDATE seg_perfil_permissoes SET visualizar=1 WHERE aplicacao_id=(SELECT id FROM seg_aplicacoes WHERE rota LIKE '%cadastro=produtos')")
    history_db.commit()
    history_db.close()
    process("consolidate", {"id": reference})
    assert {row["Distribuidora"]: row["Codigo"] for row in api("consulta_geral")["data"]} == codes
    full = "AABB12340401"
    values = {"id": full, "PrecoCompra": 12, "PrecoCompraTabela": 25, "PrecoVendaTabela": 50, "PrecoCheio": "N", "SetorLaranja": "N", "Encomenda": "N", "Estilo": 0, "csrf": "fixture-token"}
    api("valores", "save", values)
    process("consolidate", {"id": reference})
    assert float(api("consulta_geral", "get", {"id": codes[full]})["data"]["PrecoVendaTabela"]) == 50
    # Valores: master, filtros de variantes, previa e gravacao atomica por produto.
    def pv(action="list", data=None, status=200):
        return request("/api/cadastros/produtos_valores.php?action=" + action, data, status)

    listed = pv(data={"Referencia": reference})
    assert listed["data"][0]["Referencia"] == reference and listed["data"][0]["Quantidade"] == 4
    assert pv(data={"CodFornecedorR3": "NAOEXISTE"})["data"] == []
    assert pv(data={"Tamanho": "04", "Cor": "01"})["data"][0]["Quantidade"] == 1
    initial_values = pv("get", {"id": reference})
    assert len(initial_values["rows"]) == 4 and initial_values["halfWholesale"]
    assert len(pv("get", {"id": reference, "Tamanho": "04"})["rows"]) == 2
    first, second = initial_values["rows"][:2]
    payload = {"id": reference, "csrf": "fixture-token", "rows": [
        {"id": first["Distribuidora"], "version": first["_version"], "values": {"PrecoVendaTabela": "60,00"}},
        {"id": second["Distribuidora"], "version": second["_version"], "values": {"PrecoCompra": "-1"}},
    ]}
    pv("save", {**payload, "csrf": "bad"}, 403)
    pv("save", payload, 422)
    assert pv("get", {"id": reference})["rows"][0]["_version"] == first["_version"]
    payload["rows"][1]["values"] = {"PrecoVendaTabela": "60,00", "Encomenda": "S"}
    assert pv("save", payload)["processed"] == 2
    pv("save", payload, 409)
    changed_values = pv("get", {"id": reference})
    assert all(float(row["PrecoCompraTabela"]) == 30 and row["Consolidado"] == "N" for row in changed_values["rows"][:2])
    assert float(api("consulta_geral", "get", {"id": codes[full]})["data"]["PrecoVendaTabela"]) == 50
    one = changed_values["rows"][0]
    pv("save", {"id": reference, "csrf": "fixture-token", "rows": [{"id": one["Distribuidora"], "version": one["_version"], "values": {"PrecoVendaTabela": "70", "PrecoCheio": "S"}}]})
    one = pv("get", {"id": reference})["rows"][0]
    assert float(one["PrecoCompraTabela"]) == 70
    pv("save", {"id": reference, "csrf": "fixture-token", "rows": [{"id": one["Distribuidora"], "version": one["_version"], "values": {"Status": "Inativo"}}]}, 422)
    # Restaura os valores do inicio para os demais cenarios e comprova que os itens nao alterados foram preservados.
    current_values = pv("get", {"id": reference})["rows"]
    assert current_values[2:][0]["_version"] == initial_values["rows"][2]["_version"]
    restore_rows = []
    for old, current in zip(initial_values["rows"], current_values):
        restore_rows.append({"id": old["Distribuidora"], "version": current["_version"], "values": {field: old[field] for field in ["PrecoVendaTabela", "PrecoCompraTabela", "PrecoCompra", "SetorLaranja", "PrecoCheio", "Encomenda", "Estilo"]}})
    pv("save", {"id": reference, "csrf": "fixture-token", "rows": restore_rows})
    db = sqlite3.connect(TEMP / "fixture.sqlite")
    db.execute("UPDATE seg_perfil_permissoes SET editar=0 WHERE aplicacao_id=(SELECT id FROM seg_aplicacoes WHERE rota LIKE '%cadastro=valores')")
    db.commit()
    assert pv("get", {"id": reference})["rows"]
    pv("save", payload, 403)
    db.execute("UPDATE seg_perfil_permissoes SET editar=1 WHERE aplicacao_id=(SELECT id FROM seg_aplicacoes WHERE rota LIKE '%cadastro=valores')")
    db.commit()
    db.close()
    process("consolidate", {"id": reference})
    # Alteração em lote é atômica, inclusive quando uma referência posterior falha.
    process("grade_bulk_valores", {"ids": [full, "INEXISTENTE"], "campo": "PrecoVendaTabela", "valor": "60"}, 422)
    assert float(api("valores", "get", {"id": full})["data"]["PrecoVendaTabela"]) == 50
    process("grade_bulk_valores", {"ids": [full], "campo": "PrecoVendaTabela", "valor": "60"})
    assert float(api("valores", "get", {"id": full})["data"]["PrecoCompraTabela"]) == 30
    process("grade_bulk_valores", {"ids": [full], "campo": "PrecoVendaTabela", "valor": "50"})
    process("consolidate", {"ids": [reference]})
    process("order_sizes", {"ordem": ["06", "04"]})
    assert api("ordenar_tamanho", "sizes")["data"][0]["Codigo"] == "06"
    process("order_sizes", {"ordem": ["06", "06"]}, 422)

    today = time.strftime("%Y-%m-%d")
    batch = api("precos_lote", "save", {"Descricao": "LOTE TESTE", "DataAtualizacao": today, "DataVoltaAtualizacao": "2099-12-31", "csrf": "fixture-token"})["id"]
    process("batch_item", {"id": batch, "referencia": full, "varejo": "80", "atacado": "40"})
    process("batch_item", {"id": batch, "referencia": full, "varejo": "80", "atacado": "40"}, 422)
    process("batch_apply", {"id": batch})
    assert float(api("consulta_geral", "get", {"id": codes[full]})["data"]["PrecoVendaTabela"]) == 80
    process("batch_apply", {"id": batch}, 422)
    process("batch_restore", {"id": batch})
    assert float(api("consulta_geral", "get", {"id": codes[full]})["data"]["PrecoVendaTabela"]) == 50
    api("precos_lote", "delete", {"id": batch, "csrf": "fixture-token"}, 422)

    # Upload multipart real, para passar por is_uploaded_file e validação de imagem.
    image = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jNn0AAAAASUVORK5CYII=")
    boundary = "fixture-boundary"
    parts = []
    for name, value in {"action": "photo_upload", "csrf": "fixture-token", "id": reference}.items():
        parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{value}\r\n'.encode())
    parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="foto"; filename="foto.png"\r\nContent-Type: image/png\r\n\r\n'.encode() + image + b"\r\n")
    parts.append(f"--{boundary}--\r\n".encode())
    for _ in range(5):
        req = urllib.request.Request(base + "/api/cadastros/produtos_processos.php", b"".join(parts), {"Content-Type": "multipart/form-data; boundary=" + boundary})
        assert json.loads(opener.open(req).read())["success"]
        checks += 1
    try:
        opener.open(req)
        raise AssertionError("Limite de cinco fotos não aplicado")
    except urllib.error.HTTPError as error:
        assert error.code == 422
        checks += 1
    assert len(api("fotos", "photos", {"id": reference})["data"]) == 5
    assert int(api("produtos", "get", {"id": reference})["data"]["Foto"]) == 1
    process("photo_delete", {"id": reference, "sequencia": 1})
    assert len(api("fotos", "photos", {"id": reference})["data"]) == 4

    # Importação da base GCOM mantém os códigos e barras de origem e não sobrescreve os existentes.
    db = sqlite3.connect(TEMP / "fixture.sqlite")
    db.row_factory = sqlite3.Row
    for source, target, field, value in [
        ("produtos_cab", "produtos_cab_gcom", "Referencia", "AABB9999"),
        ("produtos_cab_grade", "produtos_cab_grade_gcom", "Distribuidora", "AABB99990401"),
        ("produtos", "produtos_gcom", "Distribuidora", "AABB99990401"),
    ]:
        row = dict(db.execute(f'SELECT * FROM "{source}" LIMIT 1').fetchone())
        row = {key: value_ for key, value_ in row.items() if key in schemas[target]["fields"]}
        row[field] = value
        if "Referencia" in row:
            row["Referencia"] = "AABB9999"
        row["CodFornecedorR3"] = "9999"
        if source == "produtos":
            row["Codigo"] = "00999001"
        insert(target, row)
    insert("produtos_barras_gcom", {"Codigo": "00999001", "CodigoBarra": "00999001"})
    db.commit()
    db.close()
    imported = process("import", {"referencia": "AABB9999", "faltantes": "S"})["data"]
    assert imported["source"] == "gcom" and imported["produtos"] == 1 and imported["barras"] == 1, imported
    assert process("import", {"referencia": "AABB9999", "faltantes": "S"})["data"]["produtos"] == 0
    process("import", {"referencia": "AABB9999", "faltantes": "N"}, 422)

    # Mantém referências consolidadas ao excluir o cadastro.
    api("produtos", "delete", {"id": reference, "csrf": "fixture-token"})
    assert len(api("consulta_geral")["data"]) == 5
    db = sqlite3.connect(TEMP / "fixture.sqlite")
    db.execute("UPDATE seg_perfil_permissoes SET visualizar=0 WHERE aplicacao_id=(SELECT id FROM seg_aplicacoes WHERE rota LIKE ?)", ("%cadastro=cor",))
    db.commit()
    db.close()
    api("cor", status=403)
    result = subprocess.run(["php", str(TEMP / "setup.php")], capture_output=True, text=True)
    assert result.stdout == "28", result.stdout + result.stderr
    api("cor", status=403)
    # Accordion: gravação por grupo, concorrência, permissões e remoção com dependências.
    def gc(action="list", data=None, status=200):
        return request("/api/cadastros/grupo_categoria.php?action=" + action, data, status)

    assert gc()["data"]
    gc("save&grupo=INFANTIL", status=405)
    initial = gc("get", {"grupo": "INFANTIL"})
    chosen = [row["SubGrupo"] for row in initial["vinculos"]]
    api("categoria", "save", {"CategoriaLivre": "NOVA", "Sts": "Ativo", "csrf": "fixture-token"})
    payload = {"grupo": "INFANTIL", "categorias": chosen + ["NOVA"], "version": initial["version"], "csrf": "fixture-token"}
    gc("save", {**payload, "csrf": "invalid"}, 403)
    gc("save", {**payload, "categorias": ["INEXISTENTE"]}, 422)
    assert gc("save", payload)["added"] == 1
    gc("save", payload, 409)
    current = gc("get", {"grupo": "INFANTIL"})
    remove = {"grupo": "INFANTIL", "categorias": chosen, "version": current["version"], "csrf": "fixture-token"}
    db = sqlite3.connect(TEMP / "fixture.sqlite")
    route = "%cadastro=grupo_categoria"
    db.execute("UPDATE seg_perfil_permissoes SET excluir=0 WHERE aplicacao_id=(SELECT id FROM seg_aplicacoes WHERE rota LIKE ?)", (route,))
    db.commit()
    gc("save", remove, 403)
    db.execute("UPDATE seg_perfil_permissoes SET excluir=1 WHERE aplicacao_id=(SELECT id FROM seg_aplicacoes WHERE rota LIKE ?)", (route,))
    db.execute('CREATE TABLE gc_dependency (categoria TEXT, FOREIGN KEY (categoria) REFERENCES produtos_grupos(SubGrupo) ON DELETE CASCADE)')
    db.execute("INSERT INTO gc_dependency VALUES ('NOVA')")
    db.commit()
    gc("save", remove, 422)
    assert db.execute("SELECT COUNT(*) FROM gc_dependency").fetchone()[0] == 1
    db.execute("DELETE FROM gc_dependency")
    db.commit()
    assert gc("save", remove)["removed"] == 1
    current = gc("get", {"grupo": "INFANTIL"})
    # Produtos consolidados continuam usando CAMISETA; a tentativa também inclui NOVA para provar atomicidade.
    gc("save", {"grupo": "INFANTIL", "categorias": ["NOVA"], "version": current["version"], "csrf": "fixture-token"}, 422)
    assert gc("get", {"grupo": "INFANTIL"})["version"] == current["version"]
    db.execute("UPDATE seg_perfil_permissoes SET inserir=0 WHERE aplicacao_id=(SELECT id FROM seg_aplicacoes WHERE rota LIKE ?)", (route,))
    db.commit()
    gc("save", {**payload, "version": current["version"]}, 403)
    db.execute("UPDATE seg_perfil_permissoes SET visualizar=0 WHERE aplicacao_id=(SELECT id FROM seg_aplicacoes WHERE rota LIKE ?)", (route,))
    db.commit()
    db.close()
    gc(status=403)
    # Mesmo contrato com chaves distintas: IDs numericos, tamanho com zero inicial e auditoria opcional.
    for entity, table, field, target, name_field in [
        ("grupos_tamanho", "produtos_grupos_tamanho", "Tamanho", "produtos_tamanho", "Nome"),
        ("categoria_composicao", "produtos_categoria_composicao", "Composicao", "produtos_composicoes", "Composicao"),
        ("categoria_caracteristica", "produtos_categoria_caracteristicas", "Caracteristica", "produtos_caracteristicas", "Caracteristica"),
    ]:
        def association(action="list", data=None, status=200):
            return request("/api/cadastros/produtos_associacoes.php?cadastro=" + entity + "&action=" + action, data, status)

        groups = association()["data"]
        assert groups and str(groups[0]["Grupo"]) == "1" and groups[0]["Nome"]
        original = association("get", {"grupo": "1"})
        ids = [str(row["Valor"]) for row in original["data"]]
        assert ids
        chosen = ids[:1]
        payload = {"grupo": "1", "categorias": chosen, "version": original["version"], "csrf": "fixture-token"}
        association("save", {**payload, "csrf": "invalid"}, 403)
        association("save", {**payload, "categorias": ["INEXISTENTE"]}, 422)
        association("save", payload)
        loaded = association("get", {"grupo": "1"})
        assert [row["SubGrupo"] for row in loaded["vinculos"]] == chosen
        association("save", payload, 409)
        db = sqlite3.connect(TEMP / "fixture.sqlite")
        before = db.execute(f'SELECT * FROM "{table}"').fetchall()
        # Sem mudancas preserva ID, ordem, status e auditoria.
        same = {**payload, "version": loaded["version"]}
        association("save", same)
        assert db.execute(f'SELECT * FROM "{table}"').fetchall() == before
        if entity == "grupos_tamanho":
            assert before[0][2] == chosen[0] and chosen[0] == "04"
        # Cada API usa as permissoes de sua propria aplicacao.
        route = "%cadastro=" + entity
        db.execute("UPDATE seg_perfil_permissoes SET excluir=0 WHERE aplicacao_id=(SELECT id FROM seg_aplicacoes WHERE rota LIKE ?)", (route,))
        db.commit()
        removal = {**same, "categorias": []}
        association("save", removal, 403)
        db.execute("UPDATE seg_perfil_permissoes SET excluir=1 WHERE aplicacao_id=(SELECT id FROM seg_aplicacoes WHERE rota LIKE ?)", (route,))
        # Chave estrangeira de teste com cascata deve impedir a remocao de um vinculo usado.
        dep = "dep_" + entity
        db.execute(f'CREATE TABLE "{dep}" (vinculo INTEGER, FOREIGN KEY (vinculo) REFERENCES "{table}"(Codigo) ON DELETE CASCADE)')
        db.execute(f'INSERT INTO "{dep}" SELECT Codigo FROM "{table}" LIMIT 1')
        db.commit()
        association("save", removal, 422)
        db.execute(f'DELETE FROM "{dep}"')
        db.commit()
        assert association("save", removal)["removed"] == 1
        empty = association("get", {"grupo": "1"})
        assert empty["vinculos"] == []
        # Item inativo nao pode ser associado novamente.
        db.execute(f'UPDATE "{target}" SET Status=\'Inativo\' WHERE Codigo=?', (chosen[0],))
        db.commit()
        association("save", {**payload, "version": empty["version"]}, 422)
        db.execute(f'UPDATE "{target}" SET Status=\'Ativo\' WHERE Codigo=?', (chosen[0],))
        db.execute("UPDATE seg_perfil_permissoes SET visualizar=0 WHERE aplicacao_id=(SELECT id FROM seg_aplicacoes WHERE rota LIKE ?)", (route,))
        db.commit()
        db.close()
        association(status=403)
    db = sqlite3.connect(TEMP / "fixture.sqlite")
    for pre_cadastro_id, r3, pedido_id in [(1, "7890", 19), (2, "7891", 20)]:
        master = "AABB" + r3
        insert("pre_cadastro", {"id": pre_cadastro_id, "cp_compras_id": pedido_id, "fornecedor_id": "AA"})
        insert("pre_cadastro_item", {
            "id": pre_cadastro_id, "pre_cadastro_id": pre_cadastro_id, "cp_compras_itens_id": pre_cadastro_id,
            "referencia_fornecedor": "REF-COPIADA",
            "referencia_master": master, "r1": "AA", "r2": "BB", "r3": r3, "codigo_fornecdor": "REF" + r3,
            "colecao_id": 1, "linha": 1, "Grupo": "INFANTIL", "grupo_categoria": "CAMISETA", "composicao_id": 1,
            "caracteristica_id": 1, "genero_id": 1, "descricao": "Produto do pre-cadastro", "Unidade": "UN",
            "ncm": "12345678", "origem": "0", "cst_icms": "000", "cst_pis": "01", "cst_cofins": "01",
            "cst_ipi": "01", "cfop": "5102", "composicao": "100% algodão", "estilo": 0,
            "aliquota_icms": 0, "reducao_icms": 0, "aliquota_pis": 0, "aliquota_cofins": 0, "aliquota_ipi": 0,
        })
        for color, sku in [("01", ""), ("02", "REF-SKU")]:
            insert("pre_cadastro_item_pro", {
                "pre_cadastro_item_id": pre_cadastro_id, "referencia": master + "04" + color, "tamanho": "04",
                "cor": color, "sku": sku, "qtde": 2, "preco_compra": 11, "preco_atacado": 22, "preco_varejo": 44,
            })
    insert("pre_cadastro", {"id": 3})
    db.commit()
    photos = sqlite3.connect(TEMP / "fotos.sqlite")
    photo_png = base64.b64encode(image).decode("ascii")
    photo_gif = "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
    photos.executemany("INSERT INTO cp_compras_fotos_ks VALUES (?, ?, ?, ?, ?, ?)", [
        (1, 19, "REF", "AA", 1, photo_png),
        (3, 20, "REF", "AA", 1, photo_gif),
        (4, 19, "REF", "XX", 1, photo_gif),
        (5, 19, "REF-COPIADA", "AA", 1, photo_gif),
    ])
    photos.executemany("INSERT INTO cp_compras_fotos VALUES (?, ?, ?, ?, ?, ?)", [
        (1, 19, "REF", "AA", 1, photo_png),
        (2, 19, "REF", "AA", 2, "data:image/png;base64,\n" + photo_png),
        (3, 20, "REF", "AA", 1, photo_png),
    ])
    photos.commit()
    list_path = "/api/compras/pre_cadastro_produtos.php?action=list_products&id="
    products = request(list_path + "1")["products"]
    assert products == [
        {"descricao": "Produto do pre-cadastro", "referencia": "AABB789004" + color,
         "tamanho": "TAM 04", "cor": "COR " + color, "qtde": 2, "preco_compra": 11, "preco_atacado": 22, "preco_varejo": 44}
        for color in ("01", "02")
    ]
    assert request(list_path + "3")["products"] == []
    request(list_path + "999", status=404)
    consolidate_pre_cadastro(999, 404)
    result = consolidate_pre_cadastro(1)
    assert result["created"] == {"produtos_cab": 1, "produtos_cab_grade": 2, "produtos": 2, "fotos": 3}
    assert result["processed"] == 2
    assert db.execute("SELECT consolidado FROM pre_cadastro WHERE id=1").fetchone() == (1,)
    assert photos.execute("SELECT Referencia, Usuario FROM produtos_fotos").fetchall() == [("AABB7890", "fixture")]
    assert photos.execute("SELECT Referencia, Foto, filename, Externo FROM produtos_fotos_multi ORDER BY fileid").fetchall() == [
        ("AABB7890", image, "kidstok-1.png", 0),
        ("AABB7890", image, "fornecedor-1.png", 1),
        ("AABB7890", image, "fornecedor-2.png", 1),
    ]
    catalog_photos = api("fotos", "photos", {"id": "AABB7890"})["data"]
    assert catalog_photos == [{"Sequencia": 1}, {"Sequencia": 2}, {"Sequencia": 3}]
    for photo in catalog_photos:
        url = base + "/api/cadastros/produtos.php?cadastro=fotos&action=photo&id=AABB7890"
        with opener.open(url + "&sequencia=" + str(photo["Sequencia"])) as response:
            assert response.headers.get_content_type() == "image/png"
            assert response.read() == image
            checks += 1
    assert db.execute("SELECT Consolidado, Foto FROM produtos_cab WHERE Referencia='AABB7890'").fetchone() == ("S", 1)
    assert db.execute("SELECT Consolidado, Foto FROM produtos_cab_grade WHERE Referencia='AABB7890'").fetchall() == [("S", 1), ("S", 1)]
    assert db.execute("SELECT CodigoAlternativo FROM produtos_cab_grade WHERE Referencia='AABB7890'").fetchall() == [("",), ("",)]
    assert db.execute("SELECT Foto FROM produtos WHERE Distribuidora LIKE 'AABB7890%'").fetchall() == [(1,), (1,)]
    published = db.execute("""
        SELECT p.Codigo, p.GTIN, p.PrecoCompra, p.PrecoCompraTabela, p.PrecoVendaTabela, p.Status, b.CodigoBarra
          FROM produtos p JOIN produtos_barras b ON b.Codigo=p.Codigo
         WHERE p.Distribuidora LIKE 'AABB7890%' ORDER BY p.Distribuidora
    """).fetchall()
    assert len(published) == 2
    first_code, second_code = [row[0] for row in published]
    assert int(second_code) == int(first_code) + 1
    assert published == [
        (first_code, first_code.zfill(14), 11, 22, 44, "Ativo", first_code),
        (second_code, second_code.zfill(14), 11, 22, 44, "Ativo", second_code),
    ]
    assert db.execute("SELECT COUNT(*) FROM produtos_log_preco WHERE Referencia LIKE 'AABB7890%'").fetchone() == (2,)
    consolidate_pre_cadastro(1, 422)
    assert photos.execute("SELECT COUNT(*) FROM produtos_fotos_multi WHERE Referencia='AABB7890'").fetchone() == (3,)
    insert("produtos", {"Codigo": "99999998", "Distribuidora": "AABB78910402", "Descricao": "Existente"})
    db.commit()
    assert any("ja existe no cadastro de produtos" in error for error in consolidate_pre_cadastro(2, 422)["errors"])
    assert db.execute("SELECT Descricao FROM produtos WHERE Codigo='99999998'").fetchone() == ("Existente",)
    db.execute("DELETE FROM produtos WHERE Codigo='99999998'")
    db.execute("""CREATE TRIGGER fail_publication BEFORE INSERT ON produtos
        WHEN NEW.Distribuidora='AABB78910402' BEGIN SELECT RAISE(ABORT, 'fixture: failure'); END""")
    db.commit()
    consolidate_pre_cadastro(2, 500)
    assert db.execute("SELECT consolidado FROM pre_cadastro WHERE id=2").fetchone() == (0,)
    for table, column in [("produtos_cab", "Referencia"), ("produtos_cab_grade", "Referencia"),
                          ("produtos", "Distribuidora"), ("produtos_log_preco", "Referencia")]:
        assert db.execute(f"SELECT 1 FROM {table} WHERE {column} LIKE 'AABB7891%'").fetchall() == []
    assert db.execute("SELECT 1 FROM produtos_barras WHERE Codigo > ?", (second_code,)).fetchall() == []
    db.execute("DROP TRIGGER fail_publication")
    db.commit()
    photos.execute("""CREATE TRIGGER fail_photo BEFORE INSERT ON produtos_fotos_multi
        WHEN NEW.Referencia='AABB7891' AND NEW.Externo=1 BEGIN SELECT RAISE(ABORT, 'fixture: photo failure'); END""")
    photos.commit()
    assert "fixture: photo failure" in consolidate_pre_cadastro(2, 500)["message"]
    assert db.execute("SELECT consolidado FROM pre_cadastro WHERE id=2").fetchone() == (0,)
    assert db.execute("SELECT 1 FROM produtos WHERE Distribuidora LIKE 'AABB7891%'").fetchall() == []
    assert db.execute("SELECT 1 FROM produtos_fotos WHERE Referencia='AABB7891'").fetchall() == []
    assert photos.execute("SELECT 1 FROM produtos_fotos WHERE Referencia='AABB7891'").fetchall() == []
    assert photos.execute("SELECT 1 FROM produtos_fotos_multi WHERE Referencia='AABB7891'").fetchall() == []
    photos.execute("DROP TRIGGER fail_photo")
    photos.commit()
    assert consolidate_pre_cadastro(2)["created"] == {"produtos_cab": 1, "produtos_cab_grade": 2, "produtos": 2, "fotos": 2}

    group = {"cp_compras_id": 21, "cd_id": 1, "empresa_id": 1, "fornecedor_id": "AA", "Categoria": "BB"}
    saved_item = {
        "cp_compras_itens_id": 17904, "referencia_fornecedor": "REF-SEM-FOTO", "r1": "AA", "r2": "BB", "r3": "7892",
        "codigo_fornecdor": "REF", "descricao": "Produto para validação", "composicao": "Algodão", "Unidade": "UN",
        "ncm": "12345678", "colecao_id": 1, "linha": 1, "Grupo": "INFANTIL", "grupo_categoria": "CAMISETA",
        "composicao_id": 1, "caracteristica_id": 1, "genero_id": 1, "estilo": 0, "origem": 0,
        "cst_icms": "000", "cst_pis": "01", "cst_cofins": "01", "cst_ipi": "01", "cfop": "5102",
        "aliquota_icms": 0, "reducao_icms": "0", "aliquota_pis": "0,65", "aliquota_cofins": 3, "aliquota_ipi": 0,
        "products": [{"compras_itens_tamanho_id": 1, "tamanho": "04", "cor": "01", "qtde": 2,
                      "preco_compra": 11, "preco_atacado": 22, "preco_varejo": 44, "valor_total_produto": 22}],
    }

    def write_pre_cadastro(action, item, status=200, pre_cadastro_id=0):
        return request("/api/compras/pre_cadastro_produtos.php?action=" + action, {
            "id": pre_cadastro_id, "groups_json": json.dumps([{**group, "items": [item]}]),
        }, status)

    invalid_item = {**saved_item, "linha": "", "genero_id": None, "aliquota_ipi": "", "aliquota_pis": "abc"}
    del invalid_item["origem"]
    error_labels = ("Linha", "Gênero", "Origem", "Alíquota IPI", "Alíquota PIS")
    errors = write_pre_cadastro("save", invalid_item, 422)["errors"]
    assert len(errors) == len(error_labels) and all(any(label in error for error in errors) for label in error_labels)
    assert db.execute("SELECT COUNT(*) FROM pre_cadastro WHERE cp_compras_id=21").fetchone() == (0,)

    new_id, = write_pre_cadastro("save", saved_item)["created"]["pre_cadastro_ids"]
    assert db.execute("""
        SELECT linha, genero_id, origem, estilo, aliquota_icms, aliquota_pis, descricao_complementar, cfop_propria
          FROM pre_cadastro_item WHERE pre_cadastro_id=?
    """, (new_id,)).fetchone() == (1, 1, "0", 0, 0, 0.65, "", None)

    errors = write_pre_cadastro("update", invalid_item, 422, new_id)["errors"]
    assert len(errors) == len(error_labels) and all(any(label in error for error in errors) for label in error_labels)
    assert db.execute("SELECT linha, genero_id FROM pre_cadastro_item WHERE pre_cadastro_id=?", (new_id,)).fetchone() == (1, 1)

    db.execute("UPDATE pre_cadastro_item SET linha=NULL, genero_id=NULL WHERE pre_cadastro_id=?", (new_id,))
    db.commit()
    legacy_result = consolidate_pre_cadastro(new_id, 422)
    assert "Editar" in legacy_result["message"]
    assert len(legacy_result["errors"]) == 2 and all(
        any(label in error for error in legacy_result["errors"]) for label in ("Linha", "Gênero")
    )
    original = {**saved_item["products"][0], "preco_cheio": "N", "setor_laranja": "N"}
    duplicates = [original, {**original, "qtde": 3, "preco_varejo": 50}, {**original, "cor": "02"}]
    updated_item = {**saved_item, "preco_cheio": "S", "setor_laranja": "S", "products": duplicates}
    errors = write_pre_cadastro("update", {**updated_item, "agrupar_cores_duplicadas": "N"}, 422, new_id)["errors"]
    assert any("duplicada no envio" in error for error in errors)
    assert write_pre_cadastro("update", updated_item, pre_cadastro_id=new_id)["created"]["products"] == 2
    assert db.execute("""
        SELECT cor, qtde, preco_cheio, setor_laranja, preco_atacado FROM pre_cadastro_item_pro
         WHERE referencia_master='AABB7892' ORDER BY cor
    """).fetchall() == [("01", 5, "S", "S", 50), ("02", 2, "N", "N", 22)]
    assert consolidate_pre_cadastro(new_id)["created"] == {"produtos_cab": 1, "produtos_cab_grade": 2, "produtos": 2, "fotos": 0}
    for table, reference in [("produtos_cab_grade", "Referencia"), ("produtos", "Distribuidora")]:
        assert db.execute(f"""
            SELECT Cor, PrecoCheio, SetorLaranja, PrecoCompraTabela FROM {table}
             WHERE {reference} LIKE 'AABB7892%' ORDER BY Cor
        """).fetchall() == [("01", "S", "S", 50), ("02", "N", "N", 22)]
    assert photos.execute("SELECT 1 FROM produtos_fotos WHERE Referencia='AABB7892'").fetchall() == []

    lookup_path = "/api/compras/pre_cadastro_produtos.php?action=lookup_master&r1=AA&r2=BB&r3="
    existing = request(lookup_path + "7890")
    assert existing["master"]["descricao"] == "Produto do pre-cadastro"
    assert existing["master"]["ncm_text"] == "12345678 - NCM"
    assert {row["Distribuidora"] for row in existing["registered"]} == {"AABB78900401", "AABB78900402"}
    missing = request(lookup_path + "0000")
    assert missing["master"] is None and missing["registered"] == []

    original_row = db.execute("SELECT Codigo, Cor, Descricao FROM produtos WHERE Distribuidora='AABB78900401'").fetchone()
    reorder = {**saved_item, "descricao": "Alterar cadastro existente", "r3": "7890", "products": [
        {**saved_item["products"][0], "preco_cheio": "S", "setor_laranja": "S",
         "preco_compra": 13.25, "preco_atacado": 26.50, "preco_varejo": 53},
        {**saved_item["products"][0], "tamanho": "06", "compras_itens_tamanho_id": 2},
    ]}
    reorder_id, = write_pre_cadastro("save", reorder)["created"]["pre_cadastro_ids"]
    assert write_pre_cadastro("update", reorder, pre_cadastro_id=reorder_id)["created"]["products"] == 2
    assert db.execute("""
        SELECT i.pre_cadastro_id FROM pre_cadastro_item_pro p JOIN pre_cadastro_item i ON i.id=p.pre_cadastro_item_id
         WHERE p.referencia='AABB78900401' ORDER BY i.pre_cadastro_id
    """).fetchall() == [(1,), (reorder_id,)]
    assert db.execute("SELECT descricao FROM pre_cadastro_item WHERE pre_cadastro_id=?", (reorder_id,)).fetchone() == (original_row[2],)
    assert db.execute("""
        SELECT p.preco_cheio, p.setor_laranja FROM pre_cadastro_item_pro p JOIN pre_cadastro_item i ON i.id=p.pre_cadastro_item_id
         WHERE i.pre_cadastro_id=? AND p.referencia='AABB78900401'
    """, (reorder_id,)).fetchone() == ("N", "N")
    photos.execute("INSERT INTO cp_compras_fotos VALUES (?, ?, ?, ?, ?, ?)", (5, 21, "REF-SEM-FOTO", "AA", 1, photo_png))
    photos.commit()
    master_before = db.execute("SELECT * FROM produtos_cab WHERE Referencia='AABB7890'").fetchone()
    photo_rows_before = db.execute("SELECT * FROM produtos_fotos WHERE Referencia='AABB7890' ORDER BY Sequencia").fetchall()
    photos_multi_before = photos.execute("SELECT * FROM produtos_fotos_multi WHERE Referencia='AABB7890' ORDER BY fileid").fetchall()
    db.executescript("""
        CREATE TRIGGER immutable_master BEFORE UPDATE ON produtos_cab WHEN OLD.Referencia='AABB7890'
            BEGIN SELECT RAISE(ABORT, 'master ja cadastrado'); END;
        CREATE TRIGGER fail_reorder_log BEFORE INSERT ON produtos_log_preco WHEN NEW.Referencia='AABB78900401'
            BEGIN SELECT RAISE(ABORT, 'fixture: falha no log de precos'); END;
    """)
    assert "fixture: falha no log de precos" in consolidate_pre_cadastro(reorder_id, 500)["message"]
    assert db.execute("SELECT consolidado FROM pre_cadastro WHERE id=?", (reorder_id,)).fetchone() == (0,)
    price_query = "SELECT PrecoCompra, PrecoCompraTabela, PrecoVendaTabela, PrecoCheio, SetorLaranja FROM {} WHERE Distribuidora=?"
    for table in ("produtos", "produtos_cab_grade"):
        assert db.execute(price_query.format(table), ("AABB78900401",)).fetchone() == (11, 22, 44, "N", "N")
    db.execute("DROP TRIGGER fail_reorder_log")
    result = consolidate_pre_cadastro(reorder_id)
    assert result["created"] == {"produtos_cab": 0, "produtos_cab_grade": 1, "produtos": 1, "fotos": 0}
    assert result["processed"] == 2
    consolidate_pre_cadastro(reorder_id, 422)
    for table in ("produtos", "produtos_cab_grade"):
        assert db.execute(price_query.format(table), ("AABB78900401",)).fetchone() == (13.25, 26.5, 53, "N", "N")
        assert db.execute(price_query.format(table), ("AABB78900402",)).fetchone() == (11, 22, 44, "N", "N")
    assert db.execute("""
        SELECT Produto, Acao, VarejoOLD, VarejoNEW, AtacadoOLD, AtacadoNEW, CompraOLD, CompraNEW, Usuario
        FROM produtos_log_preco WHERE Referencia='AABB78900401' ORDER BY Id
    """).fetchall() == [
        (original_row[0], "Inclusão", 0, 44, 0, 22, 0, 11, "fixture"),
        (original_row[0], "Alteração", 44, 53, 22, 26.5, 11, 13.25, "fixture"),
    ]
    assert db.execute("SELECT Codigo, Cor, Descricao FROM produtos WHERE Distribuidora='AABB78900401'").fetchone() == original_row
    assert db.execute("SELECT * FROM produtos_cab WHERE Referencia='AABB7890'").fetchone() == master_before
    assert db.execute("SELECT Descricao FROM produtos WHERE Distribuidora='AABB78900601'").fetchone() == (original_row[2],)
    assert db.execute("SELECT * FROM produtos_fotos WHERE Referencia='AABB7890' ORDER BY Sequencia").fetchall() == photo_rows_before
    assert photos.execute("SELECT * FROM produtos_fotos_multi WHERE Referencia='AABB7890' ORDER BY fileid").fetchall() == photos_multi_before

    insert("pre_cadastro_hst", {"id": 1, "cp_compras_id": 99})
    insert("pre_cadastro_item_hst", {"id": 1, "pre_cadastro_id": 1, "referencia_master": "OLDREF01"})
    for grade_id, color in db.execute("SELECT id, cor FROM pre_cadastro_item_pro WHERE pre_cadastro_item_id=1"):
        insert("pre_cadastro_item_pro_hst", {
            "id": grade_id, "pre_cadastro_item_id": 1, "referencia": "OLDREF0104" + color,
        })
    db.commit()
    generated = request("/api/compras/pre_cadastro_produtos.php?action=generate_purchase", {"id": 1})["created"]
    assert generated == {"compras": 1, "compras_itens": 2, "pedidos": [1],
                         "moved": {"pre_cadastro": 1, "items": 1, "products": 2}}
    assert db.execute("SELECT Quantidade, ValorUnitario, ValorTotal FROM compras_itens ORDER BY Sequencia").fetchall() == [(2, 11, 22)] * 2
    assert db.execute("SELECT Itens, QtdeTotal, QtdeSaldo, ValorTotal FROM compras WHERE Pedido=1").fetchone() == (2, 4, 4, 44)
    for table, column in [("pre_cadastro", "id"), ("pre_cadastro_item", "pre_cadastro_id"),
                          ("pre_cadastro_item_pro", "pre_cadastro_item_id")]:
        assert db.execute(f"SELECT COUNT(*) FROM {table} WHERE {column}=1").fetchone() == (0,)
    assert db.execute("""
        SELECT h.cp_compras_id, h.compra, i.referencia_master, i.compra_nro, p.referencia, p.compra_nro
          FROM pre_cadastro_hst h JOIN pre_cadastro_item_hst i ON i.pre_cadastro_id = h.id
          JOIN pre_cadastro_item_pro_hst p ON p.pre_cadastro_item_id = i.id
         ORDER BY h.cp_compras_id, p.referencia
    """).fetchall() == [
        (19, 1, "AABB7890", 1, "AABB78900401", 1),
        (19, 1, "AABB7890", 1, "AABB78900402", 1),
        (99, 0, "OLDREF01", 0, "OLDREF010401", 0),
        (99, 0, "OLDREF01", 0, "OLDREF010402", 0),
    ]
    reorder_purchase = request("/api/compras/pre_cadastro_produtos.php?action=generate_purchase", {"id": reorder_id})["created"]
    assert reorder_purchase["compras_itens"] == 2
    reorder_number, = reorder_purchase["pedidos"]
    assert db.execute("SELECT Produto FROM compras_itens WHERE CD=1 AND Pedido=? AND Distribuidora='AABB78900401'",
                      (reorder_number,)).fetchone() == (original_row[0],)
    assert db.execute("SELECT COUNT(*) FROM pre_cadastro_item_pro_hst WHERE referencia='AABB78900401'").fetchone() == (2,)

    full_price_item = {**saved_item, "r3": "7892", "products": [{**saved_item["products"][0], "preco_varejo": 65}]}
    for _ in range(2):
        repeat_id, = write_pre_cadastro("save", full_price_item)["created"]["pre_cadastro_ids"]
        result = consolidate_pre_cadastro(repeat_id)
        assert result["created"] == {"produtos_cab": 0, "produtos_cab_grade": 0, "produtos": 0, "fotos": 0}
        assert result["processed"] == 1
    for table in ("produtos", "produtos_cab_grade"):
        assert db.execute(price_query.format(table), ("AABB78920401",)).fetchone() == (11, 65, 65, "S", "S")
    assert db.execute("""
        SELECT VarejoOLD, VarejoNEW, AtacadoOLD, AtacadoNEW FROM produtos_log_preco
        WHERE Referencia='AABB78920401' AND Acao='Alteração'
    """).fetchall() == [(50, 65, 50, 65)]
    checks += 2

    # Inclusão pelo cadastro de produtos: flags independentes e código alternativo vazio.
    for r3, full_price, orange_section, wholesale in [
        ("9101", "S", "N", 40), ("9102", "N", "S", 20), ("9103", "S", "S", 40),
    ]:
        saved = api("produtos", "save", {**product, "CodFornecedorR3": r3, "Tamanho": ["04"], "Cor": ["01"],
            "PrecoCheio": full_price, "SetorLaranja": orange_section, "CodigoAlternativo": "AABB12340401"})
        master = saved["id"]
        sku = master + "0401"
        assert db.execute("SELECT PrecoCheio, SetorLaranja, PrecoCompraTabela FROM produtos_cab WHERE Referencia=?",
                          (master,)).fetchone() == (full_price, orange_section, wholesale)
        assert db.execute("SELECT PrecoCheio, SetorLaranja, PrecoCompraTabela, CodigoAlternativo FROM produtos_cab_grade WHERE Distribuidora=?",
                          (sku,)).fetchone() == (full_price, orange_section, wholesale, "")
        if r3 == "9103":
            db.execute("UPDATE produtos_cab_grade SET CodigoAlternativo='AABB12340401' WHERE Distribuidora=?", (sku,))
            db.commit()
        process("consolidate", {"id": master})
        assert db.execute("SELECT CodigoAlternativo FROM produtos_cab_grade WHERE Distribuidora=?", (sku,)).fetchone() == ("",)
        assert db.execute("""
            SELECT p.PrecoCheio, p.SetorLaranja, p.PrecoCompraTabela, p.CodigoAlternativo, p.Status, b.CodigoBarra = p.Codigo
            FROM produtos p JOIN produtos_barras b ON b.Codigo = p.Codigo WHERE p.Distribuidora = ?
        """, (sku,)).fetchone() == (full_price, orange_section, wholesale, "", "Ativo", 1)
        checks += 1
    photos.close()
    db.close()
    print(f"PASS: {checks} verificações HTTP; fixture isolada em {TEMP}")
finally:
    server.terminate()
    server.wait(timeout=10)
    log.close()
