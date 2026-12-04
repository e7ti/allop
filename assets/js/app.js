$(function () {
    if (window.produtosConfig) {
        initProdutos();
    }
    $('.js-select2').select2({
        width: '100%',
        placeholder: 'Digite para pesquisar',
        allowClear: true,
        ajax: {
            url: function () {
                return '../../api/seguranca/crud.php?entity=' + encodeURIComponent($(this).data('entity')) + '&action=list';
            },
            dataType: 'json',
            delay: 250,
            data: params => ({ q: params.term || '' }),
            processResults: response => ({
                results: (response.data || []).map(row => ({
                    id: row.id,
                    text: row.nome || row.login || row.descricao || row.cor_fornecedor || row.usuario_nome || row.aplicacao_nome || row.perfil_nome || ('Registro ' + row.id)
                }))
            })
        }
    });

    $('.js-remote-select').each(function () {
        const $select = $(this);
        $select.select2({
            width: '100%',
            ajax: {
                url: '../../api/seguranca/options.php',
                dataType: 'json',
                delay: 250,
                data: params => ({ type: $select.data('type'), q: params.term || '' }),
                processResults: response => ({ results: response.results || [] })
            }
        });
    });

    if (window.gridConfig) {
        loadGrid();
        $('#btn-filtrar').on('click', loadGrid);
    }

    if (window.perfilAplicacoesConfig) {
        initPerfilAplicacoes();
    }

    if (window.perfilAplicacoesListaConfig) {
        initPerfilAplicacoesLista();
    }

    if (window.configuracoesEmailListaConfig) {
        initConfiguracoesEmailLista();
    }

    if (window.configuracoesEmailFormConfig) {
        initConfiguracoesEmailForm();
    }

    if (window.empresasCdListaConfig) {
        initEmpresasCdLista();
    }

    if (window.empresasCdFormConfig) {
        initEmpresasCdForm();
    }

    if (window.empresasListaConfig) {
        initEmpresasLista();
    }

    if (window.empresasFormConfig) {
        initEmpresasForm();
    }

    if (window.cpComprasListaConfig) {
        initCpComprasLista();
    }

    initGridSyncButton();

    if (window.cpComprasFormConfig) {
        initCpComprasForm();
    }

    if (window.preCadastroProdutosConfig) {
        initPreCadastroProdutos();
    }

    if (window.preCadastroProdutosListaConfig) {
        initPreCadastroProdutosLista();
    }

    initBootstrapTooltips();

    const $form = $('#entity-form');
    if ($form.length) {
        const id = $form.data('id');
        if (id !== undefined && id !== null && String(id) !== '' && String(id) !== '0') {
            loadForm($form, id);
        }
        $form.on('submit', function (event) {
            event.preventDefault();
            saveForm($form);
        });
    }
});

function initBootstrapTooltips() {
    $('[data-bs-toggle="tooltip"]').each(function () {
        bootstrap.Tooltip.getOrCreateInstance(this);
    });
}

function appAlert(message, type) {
    if (window.cpComprasFormConfig && $('#cp-compras-form').length) {
        appOkAlert(message, appAlertTitle(type));
        return;
    }

    const $alert = $('#app-alert');
    $alert.removeClass('d-none alert-success alert-danger alert-warning alert-info');
    $alert.addClass('alert-' + (type || 'info')).text(message);
}

function appAlertTitle(type) {
    const titles = {
        success: 'Sucesso',
        danger: 'Atenção',
        warning: 'Aviso',
        info: 'Informação'
    };
    return titles[type || 'info'] || 'Aviso';
}

function appOkAlert(message, title, onClose) {
    if (typeof bootstrap === 'undefined' || !bootstrap.Modal) {
        alert(message);
        if (typeof onClose === 'function') {
            onClose();
        }
        return;
    }

    let $modal = $('#app-ok-alert-modal');
    if (!$modal.length) {
        $('body').append(
            '<div class="modal fade" id="app-ok-alert-modal" tabindex="-1" aria-hidden="true">' +
            '<div class="modal-dialog modal-dialog-centered">' +
            '<div class="modal-content">' +
            '<div class="modal-header">' +
            '<h5 class="modal-title"></h5>' +
            '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>' +
            '</div>' +
            '<div class="modal-body"></div>' +
            '<div class="modal-footer">' +
            '<button type="button" class="btn btn-orange" data-bs-dismiss="modal">OK</button>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '</div>'
        );
        $modal = $('#app-ok-alert-modal');
    }

    $modal.find('.modal-title').text(title || 'Aviso');
    $modal.find('.modal-body').text(message);
    $modal.off('hidden.bs.modal.appOkAlert');
    if (typeof onClose === 'function') {
        $modal.one('hidden.bs.modal.appOkAlert', onClose);
    }
    bootstrap.Modal.getOrCreateInstance($modal[0]).show();
}

function appConfirm(message, onConfirm, title) {
    if (typeof bootstrap === 'undefined' || !bootstrap.Modal) {
        if (typeof onConfirm === 'function') {
            onConfirm();
        }
        return;
    }

    let $modal = $('#app-confirm-modal');
    if (!$modal.length) {
        $('body').append(
            '<div class="modal fade" id="app-confirm-modal" tabindex="-1" aria-hidden="true">' +
            '<div class="modal-dialog modal-dialog-centered">' +
            '<div class="modal-content">' +
            '<div class="modal-header">' +
            '<h5 class="modal-title"></h5>' +
            '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>' +
            '</div>' +
            '<div class="modal-body"></div>' +
            '<div class="modal-footer">' +
            '<button type="button" class="btn btn-outline-secondary btn-reject" data-bs-dismiss="modal">Não</button>' +
            '<button type="button" class="btn btn-orange btn-approve" id="app-confirm-yes">Sim</button>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '</div>'
        );
        $modal = $('#app-confirm-modal');
    }

    $modal.find('.modal-title').text(title || 'Confirmação');
    $modal.find('.modal-body').text(message);
    $modal.find('#app-confirm-yes')
        .off('click.appConfirm')
        .on('click.appConfirm', function () {
            bootstrap.Modal.getOrCreateInstance($modal[0]).hide();
            if (typeof onConfirm === 'function') {
                onConfirm();
            }
        });
    bootstrap.Modal.getOrCreateInstance($modal[0]).show();
}

function apiPost(url, data) {
    return $.ajax({
        url: url,
        method: 'POST',
        data: data,
        dataType: 'json'
    });
}

function setFormSaving($form, saving, buttonSelector) {
    const $button = buttonSelector ? $(buttonSelector) : $form.find('.btn-save[type="submit"], .btn-save-main[type="submit"]').first();
    $form.data('saving', saving === true);

    if (!$button.length) {
        return;
    }

    if ($button.data('original-html') === undefined) {
        $button.data('original-html', $button.html());
    }

    $button.prop('disabled', saving === true);
    $button.toggleClass('app-saving cp-saving', saving === true);

    if (saving === true) {
        $button.html('<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Salvando...');
    } else {
        $button.html($button.data('original-html'));
    }
}

function crudUrl(entity, action) {
    return '../../api/seguranca/crud.php?entity=' + encodeURIComponent(entity) + '&action=' + encodeURIComponent(action);
}

function initGridSyncButton() {
    const reloaders = currentGridReloaders();
    const $actions = $('.grid-shell > .card-header > .d-flex.gap-2').first();

    if (!reloaders.length || !$actions.length || $('#btn-sincronizar-grid').length) {
        return;
    }

    const $button = $('<button class="btn btn-orange btn-sync" id="btn-sincronizar-grid" type="button">Sincronizar</button>');
    $actions.prepend($button);
    $button.on('click', syncCurrentGrids);
}

function currentGridReloaders() {
    const reloaders = [];

    if (window.gridConfig) {
        reloaders.push(loadGrid);
    }
    if (window.perfilAplicacoesListaConfig) {
        reloaders.push(loadPerfilAplicacoesLista);
    }
    if (window.configuracoesEmailListaConfig) {
        reloaders.push(loadConfiguracoesEmailGrid);
    }
    if (window.empresasCdListaConfig) {
        reloaders.push(loadEmpresasCdGrid);
    }
    if (window.empresasListaConfig) {
        reloaders.push(loadEmpresasGrid);
    }
    if (window.cpComprasListaConfig) {
        reloaders.push(loadCpComprasGrid);
    }

    return reloaders;
}

function syncCurrentGrids() {
    const $button = $('#btn-sincronizar-grid');

    if (!$button.length || $button.data('syncing') === true) {
        return;
    }

    const reloads = currentGridReloaders().map(function (reloader) {
        return reloader();
    }).filter(Boolean);

    if ($button.data('original-html') === undefined) {
        $button.data('original-html', $button.html());
    }

    $button.data('syncing', true)
        .prop('disabled', true)
        .addClass('app-saving')
        .html('<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Sincronizando...');

    if (!reloads.length) {
        finishGridSyncButton($button);
        return;
    }

    $.when.apply($, reloads).always(function () {
        finishGridSyncButton($button);
    });
}

function finishGridSyncButton($button) {
    $button.data('syncing', false)
        .prop('disabled', false)
        .removeClass('app-saving')
        .html($button.data('original-html'));
}

function loadGrid() {
    const cfg = window.gridConfig;
    const $filtro = $('#filtro');
    const selected = $filtro.length ? ($filtro.select2('data')[0] || null) : null;
    const q = selected && selected.id ? selected.text : '';
    return apiPost(crudUrl(cfg.entity, 'list'), { q: q }).done(function (response) {
        const rows = response.data || [];
        const html = rows.map(row => {
            const rowId = row[cfg.idField || 'id'];
            const encodedId = encodeURIComponent(rowId);
            const cells = cfg.columns.map((column, index) => '<td data-label="' + cfg.labels[index] + '">' + formatValue(row[column], column) + '</td>').join('');
            return '<tr>' + cells + '<td data-label="Ações" class="text-end">' +
                '<a class="btn btn-sm btn-outline-secondary btn-edit btn-icon-only me-1" title="Editar" aria-label="Editar" href="' + cfg.form + '?id=' + encodedId + '"></a>' +
                '<button class="btn btn-sm btn-outline-danger btn-delete btn-icon-only js-grid-delete" title="Excluir" aria-label="Excluir" data-id="' + escapeAttr(rowId) + '"></button>' +
                '</td></tr>';
        }).join('');
        $('#grid').html(html || '<tr><td colspan="8" class="text-center text-muted">Nenhum registro encontrado.</td></tr>');
        $('#grid').find('.js-grid-delete').off('click.gridDelete').on('click.gridDelete', function () {
            deleteRow($(this).data('id'));
        });
    }).fail(function (xhr) {
        appAlert(xhr.responseJSON?.message || 'Não foi possível carregar os dados.', 'danger');
    });
}

function formatValue(value, column) {
    if (value === null || value === undefined || value === '') {
        return '-';
    }
    const booleanColumns = ['ativo', 'chequesapp', 'visualizar', 'inserir', 'editar', 'edtiar', 'excluir', 'imprimir', 'imprirmir', 'exportar', 'processar'];
    if (booleanColumns.includes(column) && (value === 1 || value === '1')) {
        return '<span class="badge bg-success-subtle">Sim</span>';
    }
    if (booleanColumns.includes(column) && (value === 0 || value === '0')) {
        return '<span class="badge bg-danger-subtle">Não</span>';
    }
    return $('<div>').text(value).html();
}

function deleteRow(id) {
    appConfirm('Excluir este registro?', function () {
        apiPost(crudUrl(window.gridConfig.entity, 'delete'), { id: id }).done(function (response) {
            appAlert(response.message || 'Registro excluído.', 'success');
            loadGrid();
        }).fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível excluir.', 'danger');
        });
    });
}

function loadForm($form, id) {
    apiPost(crudUrl($form.data('entity'), 'get'), { id: id }).done(function (response) {
        const row = response.data || {};
        Object.keys(row).forEach(function (name) {
            const $field = $form.find('[name="' + name + '"]');
            if (!$field.length || name === 'senha') {
                return;
            }
            if ($field.attr('type') === 'checkbox') {
                $field.prop('checked', row[name] === 1 || row[name] === '1');
                return;
            }
            if ($field.hasClass('js-remote-select') && row[name]) {
                const text = row[name + '_text'] || row[name];
                const option = new Option(text, row[name], true, true);
                $field.append(option).trigger('change');
                return;
            }
            $field.val(row[name]).trigger('change');
        });
    }).fail(function (xhr) {
        appAlert(xhr.responseJSON?.message || 'Não foi possível carregar o registro.', 'danger');
    });
}

function saveForm($form) {
    if ($form.data('saving') === true) {
        return;
    }

    const data = $form.serializeArray();
    $form.find('input[type="checkbox"]').each(function () {
        if (!this.checked) {
            data.push({ name: this.name, value: 0 });
        }
    });
    setFormSaving($form, true);
    apiPost(crudUrl($form.data('entity'), 'save'), $.param(data)).done(function (response) {
        appAlert(response.message || 'Registro salvo.', 'success');
        if (response.id) {
            $form.find('[name="id"]').val(response.id);
            $form.data('id', response.id);
        }
    }).fail(function (xhr) {
        appAlert(xhr.responseJSON?.message || 'Não foi possível salvar.', 'danger');
    }).always(function () {
        setFormSaving($form, false);
    });
}

const permissionColumns = {
    visualizar: 'Ver',
    inserir: 'Inserir',
    editar: 'Editar',
    excluir: 'Excluir',
    imprimir: 'Imprimir',
    exportar: 'Exportar',
    processar: 'Processar'
};

function initPerfilAplicacoes() {
    $('#perfil_id').on('change', loadPerfilAplicacoes);
    $('#btn-salvar-perfil-apps').on('click', savePerfilAplicacoes);
    $('#perfil-apps-accordion').on('change', '.permission-check, .permission-toggle', function () {
        const $checkbox = $(this);
        const $table = $checkbox.closest('.permission-table');
        if ($checkbox.hasClass('permission-toggle-row')) {
            $checkbox.closest('tr').find('.permission-check').prop('checked', this.checked);
        } else if (this.dataset.column) {
            $table.find('.permission-check[data-field="' + this.dataset.column + '"]').prop('checked', this.checked);
        }
        updatePermissionToggles($table);
    });

    if (Number(window.perfilAplicacoesConfig.perfilId || 0) > 0) {
        const perfilId = Number(window.perfilAplicacoesConfig.perfilId);
        $.getJSON('../../api/seguranca/options.php', { type: 'perfis', q: '' })
            .done(function (response) {
                const perfil = (response.results || []).find(item => Number(item.id) === perfilId);
                const option = new Option(perfil ? perfil.text : ('Perfil ' + perfilId), perfilId, true, true);
                $('#perfil_id').append(option).trigger('change');
            });
    }
}

function loadPerfilAplicacoesLista() {
    const selected = $('#filtro-perfil-aplicacoes').length ? ($('#filtro-perfil-aplicacoes').select2('data')[0] || null) : null;
    const data = { action: 'profiles' };
    if (selected && selected.id) {
        data.perfil_id = selected.id;
    }

    return $.getJSON(window.perfilAplicacoesListaConfig.api, data)
        .done(function (response) {
            const rows = response.data || [];
            const html = rows.map(function (row) {
                return '<tr>' +
                    '<td data-label="Perfil">' + escapeHtml(row.perfil_nome || '') + '</td>' +
                    '<td data-label="Total Permissões">' + escapeHtml(row.total_permissoes || '0') + '</td>' +
                    '<td data-label="Ações" class="text-end">' +
                    '<a class="btn btn-sm btn-outline-secondary btn-edit btn-icon-only me-1" title="Editar" aria-label="Editar" href="perfil_aplicacoes_form.php?perfil_id=' + row.perfil_id + '"></a>' +
                    '<button class="btn btn-sm btn-outline-danger btn-delete btn-icon-only" title="Excluir" aria-label="Excluir" onclick="deletePerfilAplicacoes(' + row.perfil_id + ')"></button>' +
                    '</td>' +
                    '</tr>';
            }).join('');
            $('#perfil-aplicacoes-grid').html(html || '<tr><td colspan="3" class="text-center text-muted">Nenhum registro encontrado.</td></tr>');
        })
        .fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível carregar os dados.', 'danger');
        });
}

function initPerfilAplicacoesLista() {
    $('#filtro-perfil-aplicacoes').select2({
        width: '100%',
        placeholder: 'Digite para pesquisar',
        allowClear: true,
        ajax: {
            url: '../../api/seguranca/options.php',
            dataType: 'json',
            delay: 250,
            data: params => ({ type: 'perfis', q: params.term || '' }),
            processResults: response => ({ results: response.results || [] })
        }
    });

    loadPerfilAplicacoesLista();
    $('#btn-filtrar-perfil-aplicacoes').on('click', loadPerfilAplicacoesLista);
}

function deletePerfilAplicacoes(perfilId) {
    appConfirm('Excluir as permissões deste perfil?', function () {
        $.post(window.perfilAplicacoesListaConfig.api + '?action=delete_profile', { perfil_id: perfilId }, function (response) {
            appAlert(response.message || 'Permissões excluídas.', 'success');
            loadPerfilAplicacoesLista();
        }, 'json').fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível excluir.', 'danger');
        });
    });
}

function loadPerfilAplicacoes() {
    const perfilId = $('#perfil_id').val();
    const $empty = $('#perfil-apps-empty');
    const $accordion = $('#perfil-apps-accordion');
    const $save = $('#btn-salvar-perfil-apps');

    if (!perfilId) {
        $accordion.addClass('d-none').empty();
    $empty.removeClass('d-none').text('Selecione um perfil para carregar as aplicações e suas permissões.');
        $save.prop('disabled', true);
        return;
    }

    $accordion.addClass('d-none').empty();
    $empty.removeClass('d-none').text('Carregando permissões...');
    $save.prop('disabled', true);

    $.getJSON(window.perfilAplicacoesConfig.api, { action: 'list', perfil_id: perfilId })
        .done(function (response) {
            const rows = response.data || [];
            if (!rows.length) {
                $empty.removeClass('d-none').text('Nenhuma aplicação cadastrada.');
                return;
            }

            $accordion.html(renderPerfilAplicacoesAccordion(rows)).removeClass('d-none');
            $accordion.find('.permission-table').each(function () {
                updatePermissionToggles($(this));
            });
            $empty.addClass('d-none').text('');
            $save.prop('disabled', false);
        })
        .fail(function (xhr) {
            $empty.removeClass('d-none').text(xhr.responseJSON?.message || 'Não foi possível carregar as permissões.');
        });
}

function renderPerfilAplicacoesAccordion(rows) {
    const grouped = {};
    rows.forEach(function (row) {
        const menu = row.menu || 'Sem menu';
        grouped[menu] = grouped[menu] || [];
        grouped[menu].push(row);
    });

    return Object.keys(grouped).map(function (menu, index) {
        const id = 'perm-menu-' + index;
        const show = index === 0 ? ' show' : '';
        const collapsed = index === 0 ? '' : ' collapsed';
        const apps = grouped[menu];

        return '<div class="accordion-item permission-accordion-item">' +
            '<h2 class="accordion-header">' +
            '<button class="accordion-button' + collapsed + '" type="button" data-bs-toggle="collapse" data-bs-target="#' + id + '">' +
            '<span class="fw-bold">' + escapeHtml(menu) + '</span>' +
            '<span class="badge bg-secondary ms-2">' + apps.length + '</span>' +
            '</button>' +
            '</h2>' +
            '<div id="' + id + '" class="accordion-collapse collapse' + show + '" data-bs-parent="#perfil-apps-accordion">' +
            '<div class="accordion-body p-0">' +
            '<div class="table-responsive">' +
            '<table class="table table-custom align-middle permission-table mb-0">' +
            '<thead><tr>' +
            '<th scope="col" class="permission-row-heading">Aplicação / Módulo</th>' +
            '<th scope="col" class="permission-row-heading text-center">Todas</th>' +
            Object.entries(permissionColumns).map(function ([column, label]) {
                return '<th scope="col"><label class="permission-column-label d-inline-flex align-items-center gap-2">' +
                    '<input class="form-check-input permission-toggle m-0" type="checkbox" data-column="' + column +
                    '" aria-label="Permissão ' + label + ' para todas as aplicações de ' + escapeAttr(menu) + '">' +
                    '<span>' + label + '</span></label></th>';
            }).join('') +
            '</tr></thead>' +
            '<tbody>' + apps.map(permissionRow).join('') + '</tbody>' +
            '</table>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '</div>';
    }).join('');
}

function permissionRow(row) {
    const name = row.aplicacao_nome || row.rota || row.aplicacao_id;
    const checks = Object.entries(permissionColumns).map(function ([column, label]) {
        const checked = Number(row[column]) === 1 ? ' checked' : '';
        return '<td data-label="' + label + '">' +
            '<input class="form-check-input permission-check" type="checkbox" data-field="' + column +
            '" aria-label="' + label + ': ' + escapeAttr(name) + '"' + checked + '>' +
            '</td>';
    }).join('');

    return '<tr data-aplicacao-id="' + row.aplicacao_id + '">' +
        '<td data-label="Aplicação"><strong>' + escapeHtml(row.aplicacao_nome || '') + '</strong><span class="permission-route">' + escapeHtml(row.rota || '') + '</span></td>' +
        '<td data-label="Todas as permissões" class="text-center"><input class="form-check-input permission-toggle permission-toggle-row" type="checkbox"' +
        ' aria-label="Todas as permissões de ' + escapeAttr(name) + '"></td>' +
        checks +
        '</tr>';
}

function updatePermissionToggles($table) {
    $table.find('.permission-toggle').each(function () {
        const column = this.dataset.column;
        const $checks = column
            ? $table.find('.permission-check[data-field="' + column + '"]')
            : $(this).closest('tr').find('.permission-check');
        const checked = $checks.filter(':checked').length;
        this.checked = checked > 0 && checked === $checks.length;
        this.indeterminate = checked > 0 && checked < $checks.length;
    });
}

function savePerfilAplicacoes() {
    const $button = $('#btn-salvar-perfil-apps');
    if ($button.data('saving') === true) {
        return;
    }

    const perfilId = $('#perfil_id').val();
    const permissions = [];

    $('#perfil-apps-accordion tr[data-aplicacao-id]').each(function () {
        const $row = $(this);
        const item = { aplicacao_id: Number($row.data('aplicacao-id')) };
        Object.keys(permissionColumns).forEach(function (column) {
            item[column] = $row.find('[data-field="' + column + '"]').is(':checked') ? 1 : 0;
        });
        permissions.push(item);
    });

    const $state = $('<div></div>');
    $button.data('saving', true);
    setFormSaving($state, true, $button);

    $.post(window.perfilAplicacoesConfig.api + '?action=save', {
        perfil_id: perfilId,
        permissions: JSON.stringify(permissions)
    }, function (response) {
        appAlert(response.message || 'Permissões salvas.', 'success');
    }, 'json').fail(function (xhr) {
        appAlert(xhr.responseJSON?.message || 'Não foi possível salvar as permissões.', 'danger');
    }).always(function () {
        $button.data('saving', false);
        setFormSaving($state, false, $button);
    });
}

function escapeHtml(value) {
    return $('<div>').text(value).html();
}

function escapeAttr(value) {
    return escapeHtml(value).replace(/"/g, '&quot;');
}

function initConfiguracoesEmailLista() {
    $('#filtro-email').select2({
        width: '100%',
        placeholder: 'Digite para pesquisar',
        allowClear: true,
        ajax: {
            url: window.configuracoesEmailListaConfig.api,
            dataType: 'json',
            delay: 250,
            data: params => ({ action: 'list', q: params.term || '' }),
            processResults: response => ({
                results: (response.data || []).map(row => ({
                    id: row.id,
                    text: row.NomeConta || row.Email || row.Servidor || ('Registro ' + row.id)
                }))
            })
        }
    });
    loadConfiguracoesEmailGrid();
    $('#btn-filtrar-email').on('click', loadConfiguracoesEmailGrid);
}

function loadConfiguracoesEmailGrid() {
    const cfg = window.configuracoesEmailListaConfig;
    const selected = $('#filtro-email').select2('data')[0] || null;
    return $.getJSON(cfg.api, { action: 'list', q: selected && selected.id ? selected.text : '' })
        .done(function (response) {
            const rows = response.data || [];
            const html = rows.map(function (row) {
                return '<tr>' +
                    '<td data-label="Conta">' + escapeHtml(row.NomeConta || '') + '</td>' +
                    '<td data-label="Servidor">' + escapeHtml(row.Servidor || '') + '</td>' +
                    '<td data-label="Porta">' + escapeHtml(row.Porta || '') + '</td>' +
                    '<td data-label="E-mail">' + escapeHtml(row.Email || '') + '</td>' +
                    '<td data-label="Habilitado">' + formatValue(row.Habilitado, 'ativo') + '</td>' +
                    '<td data-label="Status">' + escapeHtml(row.Status || '') + '</td>' +
                    '<td data-label="Ações" class="text-end">' +
                    '<a class="btn btn-sm btn-outline-secondary btn-edit btn-icon-only me-1" title="Editar" aria-label="Editar" href="' + cfg.form + '?id=' + row.id + '"></a>' +
                    '<button class="btn btn-sm btn-outline-danger btn-delete btn-icon-only" title="Excluir" aria-label="Excluir" onclick="deleteConfiguracoesEmail(' + row.id + ')"></button>' +
                    '</td>' +
                    '</tr>';
            }).join('');
            $('#configuracoes-email-grid').html(html || '<tr><td colspan="7" class="text-center text-muted">Nenhum registro encontrado.</td></tr>');
        })
        .fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível carregar os dados.', 'danger');
        });
}

function deleteConfiguracoesEmail(id) {
    appConfirm('Excluir este registro?', function () {
        $.post(window.configuracoesEmailListaConfig.api + '?action=delete', { id: id }, function (response) {
            appAlert(response.message || 'Registro excluído.', 'success');
            loadConfiguracoesEmailGrid();
        }, 'json').fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível excluir.', 'danger');
        });
    });
}

function initConfiguracoesEmailForm() {
    const $form = $('#configuracoes-email-form');
    const id = Number($form.data('id'));

    $form.find('.js-config-email-select').each(function () {
        const $select = $(this);
        $select.select2({
            width: '100%',
            ajax: {
                url: window.configuracoesEmailFormConfig.optionsApi,
                dataType: 'json',
                delay: 250,
                data: params => ({ type: $select.data('type'), q: params.term || '' }),
                processResults: response => ({ results: response.results || [] })
            }
        });
    });

    if (id > 0) {
        $.getJSON(window.configuracoesEmailFormConfig.api, { action: 'get', id: id })
            .done(function (response) {
                const row = response.data || {};
                Object.keys(row).forEach(function (name) {
                    const $field = $form.find('[name="' + name + '"]');
                    if ($field.length) {
                        if ($field.hasClass('js-config-email-select') && row[name]) {
                            const text = row[name + '_text'] || row[name];
                            const option = new Option(text, row[name], true, true);
                            $field.append(option).trigger('change');
                            return;
                        }
                        $field.val(row[name]).trigger('change');
                    }
                });
            })
            .fail(function (xhr) {
                appAlert(xhr.responseJSON?.message || 'Não foi possível carregar o registro.', 'danger');
            });
    }

    $form.on('submit', function (event) {
        event.preventDefault();
        if ($form.data('saving') === true) {
            return;
        }
        setFormSaving($form, true);
        $.post(window.configuracoesEmailFormConfig.api + '?action=save', $form.serialize(), function (response) {
            appAlert(response.message || 'Registro salvo.', 'success');
            if (response.id && Number($form.data('id')) === 0) {
                $form.find('[name="id"]').val(response.id);
                $form.data('id', response.id);
            }
        }, 'json').fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível salvar.', 'danger');
        }).always(function () {
            setFormSaving($form, false);
        });
    });
}

function debounce(callback, wait) {
    let timeout = null;
    return function () {
        clearTimeout(timeout);
        timeout = setTimeout(callback, wait);
    };
}

function initEmpresasCdLista() {
    $('#filtro-empresas-cd').select2({
        width: '100%',
        placeholder: 'Digite para pesquisar',
        allowClear: true,
        ajax: {
            url: window.empresasCdListaConfig.api,
            dataType: 'json',
            delay: 250,
            data: params => ({ action: 'list', q: params.term || '' }),
            processResults: response => ({
                results: (response.data || []).map(row => ({
                    id: row.id,
                    text: row.NomeCD || ('Registro ' + row.id)
                }))
            })
        }
    });
    loadEmpresasCdGrid();
    $('#btn-filtrar-empresas-cd').on('click', loadEmpresasCdGrid);
}

function loadEmpresasCdGrid() {
    const cfg = window.empresasCdListaConfig;
    const selected = $('#filtro-empresas-cd').select2('data')[0] || null;
    return $.getJSON(cfg.api, { action: 'list', q: selected && selected.id ? selected.text : '' })
        .done(function (response) {
            const rows = response.data || [];
            const html = rows.map(function (row) {
                return '<tr>' +
                    '<td data-label="Código">' + escapeHtml(row.Codigo || '') + '</td>' +
                    '<td data-label="Nome CD">' + escapeHtml(row.NomeCD || '') + '</td>' +
                    '<td data-label="Status">' + escapeHtml(row.Status || '') + '</td>' +
                    '<td data-label="Ações" class="text-end">' +
                    '<a class="btn btn-sm btn-outline-secondary btn-edit btn-icon-only me-1" title="Editar" aria-label="Editar" href="' + cfg.form + '?id=' + row.id + '"></a>' +
                    '<button class="btn btn-sm btn-outline-danger btn-delete btn-icon-only" title="Excluir" aria-label="Excluir" onclick="deleteEmpresasCd(' + row.id + ')"></button>' +
                    '</td>' +
                    '</tr>';
            }).join('');
            $('#empresas-cd-grid').html(html || '<tr><td colspan="4" class="text-center text-muted">Nenhum registro encontrado.</td></tr>');
        })
        .fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível carregar os dados.', 'danger');
        });
}

function deleteEmpresasCd(id) {
    appConfirm('Excluir este registro?', function () {
        $.post(window.empresasCdListaConfig.api + '?action=delete', { id: id }, function (response) {
            appAlert(response.message || 'Registro excluído.', 'success');
            loadEmpresasCdGrid();
        }, 'json').fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível excluir.', 'danger');
        });
    });
}

function initEmpresasCdForm() {
    const $form = $('#empresas-cd-form');
    const id = Number($form.data('id'));

    if (id > 0) {
        $.getJSON(window.empresasCdFormConfig.api, { action: 'get', id: id })
            .done(function (response) {
                const row = response.data || {};
                Object.keys(row).forEach(function (name) {
                    const $field = $form.find('[name="' + name + '"]');
                    if ($field.length) {
                        $field.val(row[name]).trigger('change');
                    }
                });
            })
            .fail(function (xhr) {
                appAlert(xhr.responseJSON?.message || 'Não foi possível carregar o registro.', 'danger');
            });
    }

    $form.on('submit', function (event) {
        event.preventDefault();
        if ($form.data('saving') === true) {
            return;
        }
        setFormSaving($form, true);
        $.post(window.empresasCdFormConfig.api + '?action=save', $form.serialize(), function (response) {
            appAlert(response.message || 'Registro salvo.', 'success');
            if (response.id && Number($form.data('id')) === 0) {
                $form.find('[name="id"]').val(response.id);
                $form.find('[name="Codigo"]').val(response.id);
                $form.data('id', response.id);
            }
        }, 'json').fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível salvar.', 'danger');
        }).always(function () {
            setFormSaving($form, false);
        });
    });
}

function initEmpresasLista() {
    $('#filtro-empresas').select2({
        width: '100%',
        placeholder: 'Digite para pesquisar',
        allowClear: true,
        ajax: {
            url: window.empresasListaConfig.api,
            dataType: 'json',
            delay: 250,
            data: params => ({ action: 'list', q: params.term || '' }),
            processResults: response => ({
                results: (response.data || []).map(row => ({
                    id: row.id,
                    text: row.Fantasia || row.Nome || row.CNPJ || ('Registro ' + row.id)
                }))
            })
        }
    });
    loadEmpresasGrid();
    $('#btn-filtrar-empresas').on('click', loadEmpresasGrid);
}

function loadEmpresasGrid() {
    const cfg = window.empresasListaConfig;
    const selected = $('#filtro-empresas').select2('data')[0] || null;
    return $.getJSON(cfg.api, { action: 'list', q: selected && selected.id ? selected.text : '' })
        .done(function (response) {
            const rows = response.data || [];
            const html = rows.map(function (row) {
                return '<tr>' +
                    '<td data-label="Código">' + escapeHtml(row.Codigo || '') + '</td>' +
                    '<td data-label="Fantasia">' + escapeHtml(row.Fantasia || '') + '</td>' +
                    '<td data-label="CNPJ">' + escapeHtml(formatCnpj(row.CNPJ || '')) + '</td>' +
                    '<td data-label="Cidade/UF">' + escapeHtml([row.Cidade, row.UF].filter(Boolean).join('/')) + '</td>' +
                    '<td data-label="Código IBGE">' + escapeHtml(row.ibge || '') + '</td>' +
                    '<td data-label="Status">' + escapeHtml(row.Status || '') + '</td>' +
                    '<td data-label="Ações" class="text-end">' +
                    '<a class="btn btn-sm btn-outline-secondary btn-edit btn-icon-only me-1" title="Editar" aria-label="Editar" href="' + cfg.form + '?id=' + row.id + '"></a>' +
                    '<button class="btn btn-sm btn-outline-danger btn-delete btn-icon-only" title="Excluir" aria-label="Excluir" onclick="deleteEmpresa(' + row.id + ')"></button>' +
                    '</td>' +
                    '</tr>';
            }).join('');
            $('#empresas-grid').html(html || '<tr><td colspan="7" class="text-center text-muted">Nenhum registro encontrado.</td></tr>');
        })
        .fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível carregar os dados.', 'danger');
        });
}

function deleteEmpresa(id) {
    appConfirm('Excluir este registro?', function () {
        $.post(window.empresasListaConfig.api + '?action=delete', { id: id }, function (response) {
            appAlert(response.message || 'Registro excluído.', 'success');
            loadEmpresasGrid();
        }, 'json').fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível excluir.', 'danger');
        });
    });
}

function initEmpresasForm() {
    const $form = $('#empresas-form');
    const id = Number($form.data('id'));

    $form.find('.js-empresa-select').each(function () {
        const $select = $(this);
        $select.select2({
            width: '100%',
            ajax: {
                url: window.empresasFormConfig.optionsApi,
                dataType: 'json',
                delay: 250,
                data: params => ({ type: $select.data('type'), q: params.term || '' }),
                processResults: response => ({ results: response.results || [] })
            }
        });
    });

    $form.on('input', '.js-only-digits', function () {
        this.value = onlyDigits(this.value);
    });

    $form.find('.js-cep').on('blur', function () {
        buscarCepEmpresa($form, this.value);
    });

    if (id > 0) {
        $.getJSON(window.empresasFormConfig.api, { action: 'get', id: id })
            .done(function (response) {
                const row = response.data || {};
                Object.keys(row).forEach(function (name) {
                    const $field = $form.find('[name="' + name + '"]');
                    if (!$field.length) {
                        return;
                    }
                    if ($field.hasClass('js-empresa-select') && row[name]) {
                        const text = row[name + '_text'] || row[name];
                        const option = new Option(text, row[name], true, true);
                        $field.append(option).trigger('change');
                        return;
                    }
                    $field.val(row[name]).trigger('change');
                });
            })
            .fail(function (xhr) {
                appAlert(xhr.responseJSON?.message || 'Não foi possível carregar o registro.', 'danger');
            });
    }

    $form.on('submit', function (event) {
        event.preventDefault();
        if ($form.data('saving') === true) {
            return;
        }
        const message = validarEmpresaForm($form);
        if (message) {
            appAlert(message, 'danger');
            return;
        }

        setFormSaving($form, true);
        $.post(window.empresasFormConfig.api + '?action=save', $form.serialize(), function (response) {
            appAlert(response.message || 'Registro salvo.', 'success');
            if (response.id && Number($form.data('id')) === 0) {
                $form.find('[name="id"]').val(response.id);
                $form.find('[name="Codigo"]').val(response.id);
                $form.data('id', response.id);
            }
        }, 'json').fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível salvar.', 'danger');
        }).always(function () {
            setFormSaving($form, false);
        });
    });
}

function validarEmpresaForm($form) {
    const cnpj = onlyDigits($form.find('[name="CNPJ"]').val());
    const cep = onlyDigits($form.find('[name="CEP"]').val());
    const ibge = onlyDigits($form.find('[name="ibge"]').val());
    const ddds = [$form.find('[name="FoneDDD"]').val(), $form.find('[name="CelularDDD"]').val()];

    if (!$form.find('[name="EmpresaCD"]').val()) {
        return 'Informe o CD.';
    }
    if (!$form.find('[name="Nome"]').val() || !$form.find('[name="Fantasia"]').val()) {
        return 'Informe nome e fantasia.';
    }
    if (!validarCnpj(cnpj)) {
        return 'Informe um CNPJ válido.';
    }
    if (cep && cep.length !== 8) {
        return 'CEP deve conter 8 dígitos.';
    }
    if (ibge && ibge.length !== 7) {
        return 'Código IBGE deve conter 7 dígitos.';
    }
    if (ddds.some(ddd => ddd && onlyDigits(ddd).length !== 2)) {
        return 'DDD deve conter 2 dígitos.';
    }
    return '';
}

function buscarCepEmpresa($form, value) {
    const cep = onlyDigits(value);
    if (cep.length !== 8) {
        return;
    }

    fetch('https://viacep.com.br/ws/' + cep + '/json/')
        .then(response => response.json())
        .then(data => {
            if (data.erro) {
                appAlert('CEP não encontrado.', 'warning');
                return;
            }
            $form.find('[name="TipoEndereco"]').val((data.logradouro || '').split(' ')[0] || '');
            $form.find('[name="Endereco"]').val(data.logradouro || '');
            $form.find('[name="Bairro"]').val(data.bairro || '');
            $form.find('[name="Cidade"]').val(data.localidade || '');
            $form.find('[name="UF"]').val(data.uf || '').trigger('change');
            $form.find('[name="ibge"]').val(data.ibge || '');
        })
        .catch(() => appAlert('Não foi possível consultar o CEP.', 'warning'));
}

function onlyDigits(value) {
    return String(value || '').replace(/\D+/g, '');
}

function validarCnpj(cnpj) {
    cnpj = onlyDigits(cnpj);
    if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) {
        return false;
    }

    let length = 12;
    let numbers = cnpj.substring(0, length);
    let digits = cnpj.substring(length);
    let sum = 0;
    let pos = length - 7;
    for (let i = length; i >= 1; i--) {
        sum += Number(numbers.charAt(length - i)) * pos--;
        if (pos < 2) {
            pos = 9;
        }
    }
    let result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    if (result !== Number(digits.charAt(0))) {
        return false;
    }

    length = 13;
    numbers = cnpj.substring(0, length);
    sum = 0;
    pos = length - 7;
    for (let i = length; i >= 1; i--) {
        sum += Number(numbers.charAt(length - i)) * pos--;
        if (pos < 2) {
            pos = 9;
        }
    }
    result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    return result === Number(digits.charAt(1));
}

function formatCnpj(value) {
    const cnpj = onlyDigits(value);
    if (cnpj.length !== 14) {
        return value;
    }
    return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

let cpCompraItens = [];
let cpCompraItensOpen = {};
let cpCompraReadonly = false;
let cpCompraReadonlyLocalizacao = '';
let cpCompraStatusIdAtual = 0;
let cpCompraStatusDescricaoAtual = 'Aberto';
let cpCompraTemFotosFornecedorAtual = 0;
let cpCompraFotoItemIndex = null;
let cpCompraFotoOrigem = 'kidstok';
let cpCompraRateioContext = null;
let cpCompraItemActiveTabs = {};
let cpCompraWorkflowSnapshot = [];

function cpLocalizacaoEhFornecedor(localizacao) {
    return String(localizacao || '').trim().toLocaleLowerCase() === 'fornecedor';
}

function cpCompraStatusKey(value) {
    return String(value || '').trim().toLocaleLowerCase();
}

function cpCompraStatusAguardandoFoto(statusId, statusDescricao) {
    const key = cpCompraStatusKey(statusDescricao);
    return Number(statusId || 0) === 1 ||
        key === 'aprovado aguardando foto fornecedor' ||
        key === 'aprovado aguardando foto' ||
        key === 'aprovado sem fotos';
}

function cpCompraStatusFinalBloqueado(statusId, statusDescricao) {
    const key = cpCompraStatusKey(statusDescricao);
    return Number(statusId || 0) === 2 ||
        Number(statusId || 0) === 3 ||
        key === 'aprovado' ||
        key === 'recusado';
}

function cpCompraPedidoSomenteVisualizacao(row) {
    const statusId = Number(row.status_id || 0);
    const statusDescricao = row.descricao_compras || row.Sts || '';
    return cpLocalizacaoEhFornecedor(row.Localizacao) ||
        cpCompraStatusFinalBloqueado(statusId, statusDescricao) ||
        cpCompraStatusAguardandoFoto(statusId, statusDescricao);
}

function cpCompraPodeAlterarFoto(origem) {
    origem = origem === 'fornecedor' ? 'fornecedor' : 'kidstok';
    if (origem === 'fornecedor') {
        return false;
    }
    if (cpCompraStatusFinalBloqueado(cpCompraStatusIdAtual, cpCompraStatusDescricaoAtual)) {
        return false;
    }
    if (cpCompraStatusAguardandoFoto(cpCompraStatusIdAtual, cpCompraStatusDescricaoAtual)) {
        return !cpLocalizacaoEhFornecedor(cpCompraReadonlyLocalizacao);
    }
    return !cpCompraReadonly;
}

function cpCompraPodeEnviarFornecedorAguardandoFoto(localizacao, statusId, statusDescricao) {
    return !cpLocalizacaoEhFornecedor(localizacao) &&
        cpCompraStatusAguardandoFoto(statusId, statusDescricao);
}

function initCpComprasLista() {
    $('#filtro-cp-compras').select2({
        width: '100%',
        placeholder: 'Digite para pesquisar',
        allowClear: true,
        ajax: {
            url: window.cpComprasListaConfig.api,
            dataType: 'json',
            delay: 250,
            data: params => ({ action: 'list', q: params.term || '' }),
            processResults: response => ({
                results: (response.data || []).map(row => ({
                    id: row.id,
                    text: cpCompraListaOptionText(row)
                }))
            })
        }
    });

    loadCpComprasGrid();
    $('#btn-filtrar-cp-compras').on('click', loadCpComprasGrid);
}

function cpCompraListaOptionText(row) {
    const fornecedorCodigo = row.fornecedor_codigo || '';
    const fornecedorNome = row.fornecedor_nome || '';
    const fornecedor = fornecedorCodigo && fornecedorNome && fornecedorCodigo !== fornecedorNome
        ? fornecedorCodigo + ' - ' + fornecedorNome
        : (fornecedorNome || fornecedorCodigo || 'Não informado');
    const statusDescricao = row.descricao_compras || row.Sts || '';
    const status = statusDescricao ? ' - Status: ' + statusDescricao : '';
    return 'Pedido ' + (row.ID || row.id || '') + ' - Fornecedor: ' + fornecedor + status;
}

function loadCpComprasGrid() {
    const cfg = window.cpComprasListaConfig;
    const selected = $('#filtro-cp-compras').select2('data')[0] || null;
    return $.getJSON(cfg.api, {
        action: 'list',
        pedido_id: selected && selected.id ? selected.id : '',
        q: ''
    })
        .done(function (response) {
            const rows = response.data || [];
            const html = rows.map(function (row) {
                const localizacao = row.Localizacao || 'KidStok';
                const canEdit = localizacao === 'KidStok' &&
                    !cpCompraStatusFinalBloqueado(row.status_id, row.descricao_compras || row.Sts) &&
                    !cpCompraStatusAguardandoFoto(row.status_id, row.descricao_compras || row.Sts);
                const actions = canEdit
                    ? '<a class="btn btn-sm btn-outline-secondary btn-edit btn-icon-only me-1" title="Editar" aria-label="Editar" href="' + cfg.form + '?id=' + row.id + '"></a>' +
                        '<button class="btn btn-sm btn-outline-danger btn-delete btn-icon-only" title="Excluir" aria-label="Excluir" onclick="deleteCpCompra(' + row.id + ')"></button>'
                    : '<a class="btn btn-sm btn-outline-secondary btn-view btn-icon-only" title="Visualizar" aria-label="Visualizar" href="' + cfg.form + '?id=' + row.id + '"></a>';
                return '<tr>' +
                    '<td data-label="Pedido">' + escapeHtml(row.ID || '') + '</td>' +
                    '<td data-label="CRIAÇÃO">' + escapeHtml(formatDateBr(row.Inclusao || '')) + '</td>' +
                    '<td data-label="PUBLICAÇÃO">' + escapeHtml(formatDateBr(row.DataPedido || '')) + '</td>' +
                    '<td data-label="CD">' + escapeHtml(row.cd_nome || '') + '</td>' +
                    '<td data-label="Empresa">' + escapeHtml(row.empresa_nome || '') + '</td>' +
                    '<td data-label="Fornecedor">' + escapeHtml(row.fornecedor_nome || '') + '</td>' +
                    '<td data-label="Status">' + cpPedidoStatusBadge(row.descricao_compras || row.Sts, localizacao) + '</td>' +
                    '<td data-label="Localização">' + cpLocalizacaoBadge(localizacao) + '</td>' +
                    '<td data-label="Publicado">' + cpPublicadoBadge(row.Publicado) + '</td>' +
                    '<td data-label="ENVIO FORNECEDOR">' + escapeHtml(formatDateTimeBr(row.DataHoraEnvioFornecedor || '')) + '</td>' +
                    '<td data-label="RESPOSTA FORNECEDOR">' + escapeHtml(formatDateTimeBr(row.DataHoraRespostaFornecedor || '')) + '</td>' +
                    '<td data-label="Valor" class="text-end">' + escapeHtml(formatMoneyBr(row.ValorTotalPedido || 0)) + '</td>' +
                    '<td data-label="Ações" class="text-end">' +
                    actions +
                    '</td>' +
                    '</tr>';
            }).join('');
            $('#cp-compras-grid').html(html || '<tr><td colspan="13" class="text-center text-muted">Nenhum registro encontrado.</td></tr>');
        })
        .fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível carregar os pedidos.', 'danger');
        });
}

function deleteCpCompra(id) {
    appConfirm('Excluir este pedido?', function () {
        $.post(window.cpComprasListaConfig.api + '?action=delete', { id: id }, function (response) {
            appAlert(response.message || 'Pedido excluído.', 'success');
            loadCpComprasGrid();
        }, 'json').fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível excluir.', 'danger');
        });
    });
}

let preCadastroGroups = [];
const preCadastroMasterLookups = new WeakMap();

function initPreCadastroProdutos() {
    const cfg = window.preCadastroProdutosConfig;
    window.AllopPreCadastroFotos.init();
    $('#btn-pre-cadastro-save').on('click', savePreCadastroProdutos);

    if (cfg.preCadastroId > 0) {
        loadPreCadastroEdit(cfg.preCadastroId);
    } else if (cfg.pedidoId > 0) {
        loadPreCadastroPreview(cfg.pedidoId);
    }
}

function initPreCadastroProdutosLista() {
    $('.pre-cadastro-lista-produtos').on('show.bs.collapse', function () {
        const $painel = $(this);
        if ($painel.data('carregado') || $painel.data('carregando')) {
            return;
        }

        const $grade = $painel.find('.pre-cadastro-lista-grade');
        $painel.data('carregando', true);
        $grade.text('Carregando produtos…');
        $.getJSON(window.preCadastroProdutosListaConfig.api, {
            action: 'list_products',
            id: $painel.data('id')
        }).done(function (response) {
            $grade.html(renderPreCadastroListaProdutos(response.products));
            $painel.data('carregado', true);
        }).fail(function () {
            $grade.text('Não foi possível carregar os produtos. Feche e abra o pré-cadastro para tentar novamente.');
        }).always(function () {
            $painel.data('carregando', false);
        });
    });

    $('.btn-pre-cadastro-consolidar').on('click', function () {
        const $button = $(this);
        const id = Number($button.data('id') || 0);
        if (id <= 0) {
            appOkAlert('Pre-cadastro invalido.', appAlertTitle('warning'));
            return;
        }
        appConfirm('Consolidar este pre-cadastro e gerar os produtos?', function () {
            $button.prop('disabled', true).text('Consolidando...');
            $.post(window.preCadastroProdutosListaConfig.api + '?action=consolidate', { id: id }, function (response) {
                const created = response.created || {};
                const newReferences = created.produtos || 0;
                const processed = response.processed ?? newReferences;
                appOkAlert((response.message || 'Pré-cadastro consolidado.') +
                    '\nReferências consolidadas: ' + processed +
                    '\nNovas referências: ' + newReferences +
                    '\nReferências já cadastradas: ' + (processed - newReferences) +
                    '\nFotos: ' + (created.fotos || 0), 'Pré-cadastro de Produtos', function () {
                    window.location.reload();
                });
            }, 'json').fail(function (xhr) {
                const errors = xhr.responseJSON?.errors || [];
                appOkAlert((xhr.responseJSON?.message || 'Nao foi possivel consolidar o pre-cadastro.') +
                    (errors.length ? '\n' + errors.slice(0, 12).join('\n') : ''), appAlertTitle('danger'));
                $button.prop('disabled', false).text('Consolidar');
            });
        }, 'Consolidar Pre Cadastro');
    });

    $('.btn-pre-cadastro-historico').on('click', function () {
        const $button = $(this);
        const id = Number($button.data('id') || 0);
        if (id <= 0) {
            appOkAlert('Pre-cadastro invalido.', appAlertTitle('warning'));
            return;
        }
        appConfirm('Mover este pre-cadastro para o historico?', function () {
            $button.prop('disabled', true).text('Movendo...');
            $.post(window.preCadastroProdutosListaConfig.api + '?action=history', { id: id }, function (response) {
                const moved = response.moved || {};
                appOkAlert((response.message || 'Pre-cadastro movido para o historico.') +
                    '\nCabeçalhos: ' + (moved.pre_cadastro || 0) +
                    '\nItens: ' + (moved.items || 0) +
                    '\nProdutos: ' + (moved.products || 0), 'Pre Cadastro Produtos', function () {
                    window.location.reload();
                });
            }, 'json').fail(function (xhr) {
                appOkAlert(xhr.responseJSON?.message || 'Nao foi possivel mover para o historico.', appAlertTitle('danger'));
                $button.prop('disabled', false).text('Histórico');
            });
        }, 'Histórico Pre Cadastro');
    });

    $('.btn-generate-purchase').on('click', function () {
        const $button = $(this);
        const id = Number($button.data('id') || 0);
        if (id <= 0) {
            appOkAlert('Pre-cadastro invalido.', appAlertTitle('warning'));
            return;
        }
        appConfirm('Gerar pedido de compra para este pre-cadastro?', function () {
            $button.prop('disabled', true).text('Gerando...');
            $.post(window.preCadastroProdutosListaConfig.api + '?action=generate_purchase', { id: id }, function (response) {
                const created = response.created || {};
                const moved = created.moved || {};
                appOkAlert((response.message || 'Compra gerada com sucesso.') +
                    '\nPedidos: ' + (created.pedidos || []).join(', ') +
                    '\nCompras: ' + (created.compras || 0) +
                    '\nItens: ' + (created.compras_itens || 0) +
                    '\nHistórico: ' + (moved.pre_cadastro || 0) + ' cabeçalho(s), ' + (moved.items || 0) + ' item(ns), ' + (moved.products || 0) + ' produto(s)', 'Pre Cadastro Produtos', function () {
                    window.location.reload();
                });
            }, 'json').fail(function (xhr) {
                const errors = xhr.responseJSON?.errors || [];
                appOkAlert((xhr.responseJSON?.message || 'Nao foi possivel gerar compra.') +
                    (errors.length ? '\n' + errors.slice(0, 12).join('\n') : ''), appAlertTitle('danger'));
                $button.prop('disabled', false).text('Gerar compra');
            });
        }, 'Gerar Compra');
    });
}

function renderPreCadastroListaProdutos(products) {
    if (!products.length) {
        return '<p class="text-muted mb-0">Nenhum produto neste pré-cadastro.</p>';
    }

    const rows = products.map(function (product) {
        return '<tr>' +
            '<td data-label="Produto">' + escapeHtml(product.descricao || '—') + '</td>' +
            '<td data-label="Referência">' + escapeHtml(product.referencia || '—') + '</td>' +
            '<td data-label="Tamanho">' + escapeHtml(product.tamanho || '—') + '</td>' +
            '<td data-label="Cor">' + escapeHtml(product.cor || '—') + '</td>' +
            '<td data-label="Qtde" class="text-end">' + Number(product.qtde || 0).toLocaleString('pt-BR') + '</td>' +
            '<td data-label="Compra" class="text-end">R$ ' + formatMoneyBr(product.preco_compra) + '</td>' +
            '<td data-label="Atacado" class="text-end">R$ ' + formatMoneyBr(product.preco_atacado) + '</td>' +
            '<td data-label="Varejo" class="text-end">R$ ' + formatMoneyBr(product.preco_varejo) + '</td>' +
            '</tr>';
    });

    return '<div class="table-responsive"><table class="table table-custom align-middle mb-0" aria-label="Produtos do pré-cadastro">' +
        '<thead><tr><th>Produto</th><th>Referência</th><th>Tamanho</th><th>Cor</th>' +
        '<th class="text-end">Qtde</th><th class="text-end">Compra</th><th class="text-end">Atacado</th><th class="text-end">Varejo</th>' +
        '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
}

function loadPreCadastroEdit(id) {
    $('#btn-pre-cadastro-save').prop('disabled', true);
    $.getJSON(window.preCadastroProdutosConfig.api, {
        action: 'get',
        id: id
    }).done(function (response) {
        preCadastroGroups = response.groups || [];
        renderPreCadastroPreview(response);
        if (preCadastroIsConsolidado()) {
            setPreCadastroReadOnly();
            appAlert('Pre-cadastro consolidado nao pode ser editado.', 'warning');
            return;
        }
        $('#btn-pre-cadastro-save').prop('disabled', preCadastroGroups.length === 0);
    }).fail(function (xhr) {
        appAlert(xhr.responseJSON?.message || 'Não foi possível carregar o pré-cadastro.', 'danger');
    });
}

function preCadastroIsConsolidado() {
    return preCadastroGroups.some(function (group) {
        return Number(group.consolidado || 0) === 1;
    });
}

function setPreCadastroReadOnly() {
    $('#btn-pre-cadastro-save').addClass('d-none').prop('disabled', true);
    $('.pre-cadastro-field, .pre-cadastro-toggle-input').prop('disabled', true);
    $('.pre-cadastro-select').each(function () {
        $(this).prop('disabled', true).trigger('change.select2');
    });
}

function loadPreCadastroPreview(pedidoId) {
    $.getJSON(window.preCadastroProdutosConfig.api, {
        action: 'preview',
        pedido_id: pedidoId
    }).done(function (response) {
        preCadastroGroups = response.groups || [];
        renderPreCadastroPreview(response);
        $('#btn-pre-cadastro-save').prop('disabled', preCadastroGroups.length === 0);
    }).fail(function (xhr) {
        appAlert(xhr.responseJSON?.message || 'Não foi possível gerar os dados do pré-cadastro.', 'danger');
    });
}

function renderPreCadastroPreview(response) {
    window.AllopPreCadastroFotos.reset();
    const pedido = response.pedido || {};
    $('#pre-cadastro-resumo-card').removeClass('d-none');
    $('#pre-cadastro-pedido-resumo').html(
        '<div class="col-12 col-md-3"><strong>Pedido</strong><div>' + escapeHtml(pedido.id || '') + '</div></div>' +
        '<div class="col-12 col-md-3"><strong>CD</strong><div>' + escapeHtml(pedido.cd || '') + '</div></div>' +
        '<div class="col-12 col-md-3"><strong>Empresa</strong><div>' + escapeHtml(pedido.empresa || '') + '</div></div>' +
        '<div class="col-12 col-md-3"><strong>Fornecedor</strong><div>' + escapeHtml(pedido.fornecedor || '') + '</div></div>'
    );
    const warnings = response.warnings || [];
    $('#pre-cadastro-warnings')
        .toggleClass('d-none', warnings.length === 0)
        .html(warnings.map(escapeHtml).join('<br>'));

    $('#pre-cadastro-groups').html(preCadastroGroups.map(renderPreCadastroGroup).join('') ||
        '<div class="text-center text-muted py-3">Nenhum dado gerado.</div>');
    initPreCadastroSelects();
    bindPreCadastroFields();
    if (!preCadastroIsConsolidado()) {
        lookupPreCadastroMasters();
    }
    if (!preCadastroIsEditMode()) {
        focusFirstPreCadastroItem();
    }
}

function renderPreCadastroGroup(group, groupIndex) {
    var consolidado = Number(group.consolidado || 0) === 1;
    var statusBadge = '<span class="badge ' + (consolidado ? 'bg-success' : 'bg-secondary') + '">' +
        (consolidado ? 'Consolidado' : 'Nao consolidado') + '</span>';
    return '<section class="card card-slim mb-3 pre-cadastro-group" data-group-index="' + groupIndex + '">' +
        '<div class="card-header d-flex flex-wrap justify-content-between gap-2">' +
        '<strong>Grupo ' + (groupIndex + 1) + ' - Categoria <span data-group-categoria-index="' + groupIndex + '">' + escapeHtml(group.Categoria || '-') + '</span> ' + statusBadge + '</strong>' +
        '<span>Entrega: ' + escapeHtml(formatDateBr(group.data_entrega || '') || '-') + ' | Valor: R$ ' + escapeHtml(formatMoneyBr(group.valor_total || 0)) + '</span>' +
        '</div>' +
        '<div class="card-body">' +
        '<div class="row g-3 mb-3">' +
        '<div class="col-12 col-md-2"><label class="form-label">Itens</label><input class="form-control" value="' + escapeAttr(group.Itens || 0) + '" readonly></div>' +
        '<div class="col-12 col-md-2"><label class="form-label">Tamanhos</label><input class="form-control" value="' + escapeAttr(group.Tamanhos || 0) + '" readonly></div>' +
        '<div class="col-12 col-md-2"><label class="form-label">Cores</label><input class="form-control" value="' + escapeAttr(group.Cores || 0) + '" readonly></div>' +
        '<div class="col-12 col-md-2"><label class="form-label">Qtde</label><input class="form-control" value="' + escapeAttr(group.QtdeCores || 0) + '" readonly></div>' +
        '<div class="col-12 col-md-4"><label class="form-label">Valor total</label><input class="form-control" value="R$ ' + escapeAttr(formatMoneyBr(group.valor_total || 0)) + '" readonly></div>' +
        '</div>' +
        '<div class="accordion" id="pre-cadastro-accordion-' + groupIndex + '">' +
        (group.items || []).map(function (item, itemIndex) {
            return renderPreCadastroItem(item, groupIndex, itemIndex);
        }).join('') +
        '</div>' +
        '</div>' +
        '</section>';
}

function preCadastroRefLabel(code, name) {
    const description = String(name || '').trim();
    return code && description && description !== code ? code + ' (' + description + ')' : code || '-';
}

function renderPreCadastroItem(item, groupIndex, itemIndex) {
    const path = 'data-group-index="' + groupIndex + '" data-item-index="' + itemIndex + '"';
    const itemId = 'pre-cadastro-item-' + groupIndex + '-' + itemIndex;
    const dadosTabId = itemId + '-dados';
    const tributosTabId = itemId + '-tributos';
    const fotosTabId = itemId + '-fotos';
    const expandedByDefault = !preCadastroIsEditMode() && itemIndex === 0;
    const collapseClass = expandedByDefault ? 'accordion-collapse collapse show' : 'accordion-collapse collapse';
    const buttonClass = expandedByDefault ? 'accordion-button' : 'accordion-button collapsed';
    const expanded = expandedByDefault ? 'true' : 'false';
    const itemMetrics = preCadastroItemMetrics(item);
    const r2Select = String(item.r2 || '').trim() === ''
        ? preCadastroSelect(path, 'r2', 'Categoria (R2)', 'categorias', item.r2 || '', item.r2_text || '', 'col-12 col-md-2')
        : '';
    return '<div class="accordion-item pre-cadastro-item" ' + path + '>' +
        '<h2 class="accordion-header" id="' + itemId + '-heading">' +
        '<button class="' + buttonClass + '" type="button" data-bs-toggle="collapse" data-bs-target="#' + itemId + '-collapse" aria-expanded="' + expanded + '" aria-controls="' + itemId + '-collapse">' +
        '<span><strong class="pre-cadastro-item-codigo">' + escapeHtml(item.referencia_fornecedor || '') + '</strong><span class="pre-cadastro-item-descricao ms-2">' + escapeHtml(item.descricao || '') + '</span></span>' +
        '<span class="pre-cadastro-metric-badges ms-auto me-3">' +
        preCadastroMetricBadge('Tamanhos', itemMetrics.tamanhos) +
        preCadastroMetricBadge('Cores', itemMetrics.cores) +
        preCadastroMetricBadge('Qtde', itemMetrics.qtde.toLocaleString('pt-BR')) +
        preCadastroMetricBadge('Total', 'R$ ' + formatMoneyBr(itemMetrics.valor)) +
        '</span>' +
        '<span class="pre-cadastro-ref-badges me-3">' +
        '<span class="pre-cadastro-ref-badge"><small>R1</small><strong>' + escapeHtml(preCadastroRefLabel(item.r1, item.r1_text)) + '</strong></span>' +
        '<span class="pre-cadastro-ref-badge"><small>R2</small><strong data-ref-field="r2" data-group-index="' + groupIndex + '" data-item-index="' + itemIndex + '">' + escapeHtml(preCadastroRefLabel(item.r2, item.r2_text)) + '</strong></span>' +
        '</span>' +
        '</button>' +
        '</h2>' +
        '<div id="' + itemId + '-collapse" class="' + collapseClass + ' pre-cadastro-item-collapse" aria-labelledby="' + itemId + '-heading" data-bs-parent="#pre-cadastro-accordion-' + groupIndex + '" ' + path + '>' +
        '<div class="accordion-body">' +
        '<div class="card card-slim mb-3">' +
        '<div class="card-body">' +
        '<div class="alert alert-warning mb-3 d-none pre-cadastro-master-warning" role="status">' +
        '<strong>Referência master já cadastrada.</strong> Para alterar os dados, use o Cadastro de Produtos.' +
        '</div>' +
        '<ul class="nav nav-tabs mb-3" role="tablist">' +
        '<li class="nav-item" role="presentation"><button class="nav-link active" id="' + dadosTabId + '-tab" data-bs-toggle="tab" data-bs-target="#' + dadosTabId + '" type="button" role="tab" aria-controls="' + dadosTabId + '" aria-selected="true">Dados</button></li>' +
        '<li class="nav-item" role="presentation"><button class="nav-link" id="' + tributosTabId + '-tab" data-bs-toggle="tab" data-bs-target="#' + tributosTabId + '" type="button" role="tab" aria-controls="' + tributosTabId + '" aria-selected="false">Tributos</button></li>' +
        '<li class="nav-item" role="presentation"><button class="nav-link pre-cadastro-fotos-tab" id="' + fotosTabId + '-tab" data-bs-toggle="tab" data-bs-target="#' + fotosTabId + '" type="button" role="tab" aria-controls="' + fotosTabId + '" aria-selected="false">Imagens / IA</button></li>' +
        '</ul>' +
        '<div class="tab-content">' +
        '<div class="tab-pane fade show active" id="' + dadosTabId + '" role="tabpanel" aria-labelledby="' + dadosTabId + '-tab">' +
        '<div class="row g-3">' +
        r2Select +
        preCadastroInput(path, 'r3', 'R3 (Código fornecedor)', item.r3 || '', 'col-12 col-md-2', 'text') +
        preCadastroInput(path, 'referencia_master', 'Referência master', item.referencia_master || '', 'col-12 col-md-2', 'text', true) +
        preCadastroInput(path, 'descricao', 'Descrição', item.descricao || '', 'col-12 col-md-4', 'text') +
        preCadastroInput(path, 'descricao_complementar', 'Descrição complementar', item.descricao_complementar || '', 'col-12 col-md-4', 'text') +
        preCadastroInput(path, 'codigo_fornecdor', 'Código fornecedor', item.codigo_fornecdor || '', 'col-12 col-md-3', 'text') +
        preCadastroInput(path, 'composicao', 'Composição texto', item.composicao || '', 'col-12 col-md-3', 'text') +
        preCadastroSelect(path, 'Unidade', 'Unidade', 'medidas', item.Unidade || 'PC', item.Unidade_text || 'PC - Peça', 'col-12 col-md-2') +
        preCadastroSelect(path, 'ncm', 'NCM', 'ncm', item.ncm || '', item.ncm_text || '', 'col-12 col-md-4') +
        preCadastroSelect(path, 'colecao_id', 'Coleção', 'colecoes', item.colecao_id ?? '', item.colecao_id_text || '', 'col-12 col-md-3') +
        preCadastroSelect(path, 'linha', 'Linha', 'linhas', item.linha ?? '', item.linha_text || '', 'col-12 col-md-3') +
        preCadastroSelect(path, 'Grupo', 'Grupo', 'grupos', item.Grupo || '', item.Grupo_text || '', 'col-12 col-md-3') +
        preCadastroSelect(path, 'grupo_categoria', 'Grupo/Categoria', 'subgrupos', item.grupo_categoria || '', item.grupo_categoria_text || '', 'col-12 col-md-3') +
        preCadastroSelect(path, 'composicao_id', 'Composição', 'composicoes', item.composicao_id ?? '', item.composicao_id_text || '', 'col-12 col-md-3') +
        preCadastroSelect(path, 'caracteristica_id', 'Característica', 'caracteristicas', item.caracteristica_id ?? '', item.caracteristica_id_text || '', 'col-12 col-md-3') +
        preCadastroSelect(path, 'genero_id', 'Gênero', 'generos', item.genero_id ?? '', item.genero_id_text || '', 'col-12 col-md-3') +
        preCadastroSelect(path, 'estilo', 'Estilo', 'estilos', item.estilo ?? '', item.estilo_text || '', 'col-12 col-md-3') +
        preCadastroSimNaoSelect(path, 'agrupar_cores_duplicadas', 'Somar tamanho/cor duplicado', item.agrupar_cores_duplicadas ?? 'S', 'col-12 col-md-3') +
        preCadastroSimNaoSelect(path, 'preco_cheio', 'Preço cheio', item.preco_cheio || 'N', 'col-12 col-md-3') +
        preCadastroSimNaoSelect(path, 'setor_laranja', 'Setor laranja', item.setor_laranja || 'N', 'col-12 col-md-3') +
        '</div>' +
        '</div>' +
        '<div class="tab-pane fade" id="' + tributosTabId + '" role="tabpanel" aria-labelledby="' + tributosTabId + '-tab">' +
        '<div class="row g-3">' +
        preCadastroSelect(path, 'origem', 'Origem', 'origens', item.origem ?? '', item.origem_text || '', 'col-12 col-md-2') +
        preCadastroSelect(path, 'cst_icms', 'CST ICMS', 'st_icms', item.cst_icms || '', item.cst_icms_text || '', 'col-12 col-md-2') +
        preCadastroSelect(path, 'cst_pis', 'CST PIS', 'st_pis', item.cst_pis || '', item.cst_pis_text || '', 'col-12 col-md-2') +
        preCadastroSelect(path, 'cst_cofins', 'CST COFINS', 'st_cofins', item.cst_cofins || '', item.cst_cofins_text || '', 'col-12 col-md-2') +
        preCadastroSelect(path, 'cst_ipi', 'CST IPI', 'st_ipi', item.cst_ipi || '', item.cst_ipi_text || '', 'col-12 col-md-2') +
        preCadastroSelect(path, 'cfop', 'CFOP', 'cfops', item.cfop || '', item.cfop_text || '', 'col-12 col-md-2') +
        preCadastroSelect(path, 'cfop_propria', 'CFOP própria', 'cfops', item.cfop_propria || '', item.cfop_propria_text || '', 'col-12 col-md-2') +
        preCadastroInput(path, 'aliquota_icms', 'Alíquota ICMS', item.aliquota_icms ?? '', 'col-12 col-md-2', 'number') +
        preCadastroInput(path, 'reducao_icms', 'Redução ICMS', item.reducao_icms ?? '', 'col-12 col-md-2', 'number') +
        preCadastroInput(path, 'aliquota_pis', 'Alíquota PIS', item.aliquota_pis ?? '', 'col-12 col-md-2', 'number') +
        preCadastroInput(path, 'aliquota_cofins', 'Alíquota COFINS', item.aliquota_cofins ?? '', 'col-12 col-md-2', 'number') +
        preCadastroInput(path, 'aliquota_ipi', 'Alíquota IPI', item.aliquota_ipi ?? '', 'col-12 col-md-2', 'number') +
        '</div>' +
        '</div>' +
        '<div class="tab-pane fade" id="' + fotosTabId + '" role="tabpanel" aria-labelledby="' + fotosTabId + '-tab">' +
        window.AllopPreCadastroFotos.panel(groupIndex, itemIndex) +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<div class="card card-slim grid-shell">' +
        '<div class="card-header"><strong>Produtos</strong></div>' +
        '<div class="card-body">' +
        renderPreCadastroTamanhos(item, groupIndex, itemIndex) +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>';
}

function preCadastroIsEditMode() {
    return Number(window.preCadastroProdutosConfig?.preCadastroId || 0) > 0;
}

function preCadastroItemMetrics(item) {
    const tamanhos = {};
    let cores = 0;
    let qtde = 0;
    let valor = 0;
    (item.products || []).forEach(function (product) {
        const tamanhoKey = product.compras_itens_tamanho_id || product.tamanho || product.tamanho_origem || '';
        if (tamanhoKey !== '') {
            tamanhos[tamanhoKey] = true;
        }
        cores += 1;
        qtde += Number(product.qtde || 0);
        valor += Number(product.valor_total_produto || 0);
    });
    return {
        tamanhos: Object.keys(tamanhos).length,
        cores: cores,
        qtde: qtde,
        valor: valor
    };
}

function preCadastroMetricBadge(label, value) {
    return '<span class="pre-cadastro-metric-badge"><small>' + escapeHtml(label) + '</small><strong>' + escapeHtml(value) + '</strong></span>';
}

function renderPreCadastroTamanhos(item, groupIndex, itemIndex) {
    const tamanhos = [];
    const tamanhoMap = {};
    (item.products || []).forEach(function (product, productIndex) {
        const key = product.compras_itens_tamanho_id || product.tamanho || product.tamanho_origem || productIndex;
        if (!tamanhoMap[key]) {
            tamanhoMap[key] = {
                label: product.tamanho_origem || product.tamanho || '',
                tamanho: product.tamanho || product.tamanho_origem || '',
                products: []
            };
            tamanhos.push(tamanhoMap[key]);
        }
        tamanhoMap[key].products.push({ product: product, productIndex: productIndex });
    });
    if (!tamanhos.length) {
        return '<div class="text-center text-muted py-3">Nenhum produto gerado.</div>';
    }
    return '<div class="accordion pre-cadastro-tamanhos-accordion" id="pre-cadastro-tamanhos-' + groupIndex + '-' + itemIndex + '">' +
        tamanhos.map(function (tamanho, tamanhoIndex) {
            return renderPreCadastroTamanho(tamanho, item, groupIndex, itemIndex, tamanhoIndex);
        }).join('') +
        '</div>';
}

function renderPreCadastroTamanho(tamanho, item, groupIndex, itemIndex, tamanhoIndex) {
    const collapseId = 'pre-cadastro-tamanho-' + groupIndex + '-' + itemIndex + '-' + tamanhoIndex;
    const totalQtde = tamanho.products.reduce(function (sum, row) {
        return sum + Number(row.product.qtde || 0);
    }, 0);
    const totalValor = tamanho.products.reduce(function (sum, row) {
        return sum + Number(row.product.valor_total_produto || 0);
    }, 0);
    const show = tamanhoIndex === 0 ? ' show' : '';
    const collapsed = tamanhoIndex === 0 ? '' : ' collapsed';
    return '<div class="accordion-item">' +
        '<h2 class="accordion-header">' +
        '<button class="accordion-button' + collapsed + '" type="button" data-bs-toggle="collapse" data-bs-target="#' + collapseId + '" aria-expanded="' + (tamanhoIndex === 0 ? 'true' : 'false') + '" aria-controls="' + collapseId + '">' +
        '<span><strong>Tamanho ' + escapeHtml(tamanho.label || '-') + '</strong></span>' +
        '<span class="pre-cadastro-metric-badges ms-auto me-3">' +
        preCadastroMetricBadge('Cores', tamanho.products.length) +
        preCadastroMetricBadge('Qtde', totalQtde.toLocaleString('pt-BR')) +
        preCadastroMetricBadge('Total', 'R$ ' + formatMoneyBr(totalValor)) +
        '</span>' +
        '</button>' +
        '</h2>' +
        '<div id="' + collapseId + '" class="accordion-collapse collapse' + show + '" data-bs-parent="#pre-cadastro-tamanhos-' + groupIndex + '-' + itemIndex + '">' +
        '<div class="accordion-body">' +
        '<div class="table-responsive">' +
        '<table class="table table-custom align-middle mb-0"><thead><tr><th>Cor origem</th><th>Cor</th><th>Setor laranja</th><th>Preço cheio</th><th>Referência</th><th class="text-end">Qtde</th><th class="text-end">Varejo</th><th class="text-end">Atacado</th><th class="text-end">Compra</th></tr></thead>' +
        '<tbody>' + tamanho.products.map(function (row) {
            return renderPreCadastroProduct(row.product, groupIndex, itemIndex, row.productIndex);
        }).join('') + '</tbody></table>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>';
}

function renderPreCadastroProduct(product, groupIndex, itemIndex, productIndex) {
    const path = 'data-group-index="' + groupIndex + '" data-item-index="' + itemIndex + '" data-product-index="' + productIndex + '"';
    const tamanho = product.tamanho || product.tamanho_origem || '';
    return '<tr class="pre-cadastro-product" ' + path + '>' +
        '<td data-label="Cor origem">' + escapeHtml(product.cor_origem || '') + '<input type="hidden" class="pre-cadastro-field" data-field="tamanho" value="' + escapeAttr(tamanho) + '" ' + path + '></td>' +
        '<td data-label="Cor">' + preCadastroSelect(path, 'cor', '', 'cores', product.cor || '', product.cor_text || '', '') + '</td>' +
        '<td data-label="Setor laranja">' + preCadastroSimNaoSelect(path, 'setor_laranja', '', product.setor_laranja || 'N', '') + '</td>' +
        '<td data-label="Preço cheio">' + preCadastroSimNaoSelect(path, 'preco_cheio', '', product.preco_cheio || 'N', '') + '</td>' +
        '<td data-label="Referência"><input class="form-control form-control-sm pre-cadastro-field" data-field="referencia" value="' + escapeAttr(product.referencia || '') + '" readonly ' + path + '></td>' +
        '<td data-label="Qtde" class="text-end">' + escapeHtml(Number(product.qtde || 0).toLocaleString('pt-BR')) + '</td>' +
        '<td data-label="Varejo" class="text-end pre-cadastro-price" data-price-field="preco_varejo">R$ ' + escapeHtml(formatMoneyBr(product.preco_varejo || 0)) + '</td>' +
        '<td data-label="Atacado" class="text-end pre-cadastro-price" data-price-field="preco_atacado">R$ ' + escapeHtml(formatMoneyBr(product.preco_atacado || 0)) + '</td>' +
        '<td data-label="Compra" class="text-end pre-cadastro-price" data-price-field="preco_compra">R$ ' + escapeHtml(formatMoneyBr(product.preco_compra || 0)) + '</td>' +
        '</tr>';
}

function preCadastroInput(path, field, label, value, colClass, type, readonly) {
    const r3Attrs = field === 'r3' ? ' inputmode="numeric" pattern="[0-9]{4}" maxlength="4"' : '';
    const highlightClass = field === 'r3' ? ' pre-cadastro-r3-wrap' : '';
    const inputClass = field === 'r3' ? ' pre-cadastro-r3-input' : '';
    const numericAttrs = type === 'number' ? ' step="any"' : '';
    const required = window.preCadastroProdutosConfig.requiredItemFields[field] ? ' required' : '';
    const input = '<input class="form-control pre-cadastro-field' + inputClass + '" data-field="' + field + '" type="' + (type || 'text') + '" value="' + escapeAttr(value) + '"' + r3Attrs + numericAttrs + required + (readonly ? ' readonly' : '') + ' ' + path + '>';
    return '<div class="' + colClass + highlightClass + '"><label class="form-label">' + label + '</label>' + input + '</div>';
}

function preCadastroSelect(path, field, label, type, value, text, colClass) {
    const selected = String(value ?? '').trim() !== '' ? '<option value="' + escapeAttr(value) + '" selected>' + escapeHtml(text || value) + '</option>' : '';
    const required = window.preCadastroProdutosConfig.requiredItemFields[field] ? ' required' : '';
    const html = (label ? '<label class="form-label">' + label + '</label>' : '') +
        '<select class="form-select pre-cadastro-field pre-cadastro-select" data-field="' + field + '" data-type="' + type + '"' + required + ' ' + path + '>' +
        selected +
        '</select>';
    return colClass ? '<div class="' + colClass + '">' + html + '</div>' : html;
}

function preCadastroSimNaoSelect(path, field, label, value, colClass, extraAttrs) {
    const selected = String(value || 'N');
    const active = selected === 'S';
    const control = (label ? '<label class="form-label d-block">' + label + '</label>' : '') +
        '<label class="pre-cadastro-toggle' + (active ? ' is-active' : '') + '">' +
        '<input type="hidden" class="pre-cadastro-field pre-cadastro-toggle-value" data-field="' + field + '" value="' + selected + '" ' + path + (extraAttrs || '') + '>' +
        '<input class="pre-cadastro-toggle-input" type="checkbox"' + (active ? ' checked' : '') + '>' +
        '<span class="pre-cadastro-toggle-control" aria-hidden="true"></span>' +
        '<span class="pre-cadastro-toggle-text">' + (active ? 'Sim' : 'Não') + '</span>' +
        '</label>';
    if (!colClass) {
        return control;
    }
    return '<div class="' + colClass + '">' +
        control +
        '</div>';
}

function initPreCadastroSelects() {
    $('.pre-cadastro-select').each(function () {
        const $select = $(this);
        if ($select.data('select2')) {
            return;
        }
        $select.select2({
            width: '100%',
            placeholder: 'Pesquisar',
            allowClear: true,
            ajax: {
                url: window.preCadastroProdutosConfig.api,
                dataType: 'json',
                delay: 250,
                data: params => ({
                    action: 'options',
                    type: $select.data('type'),
                    q: params.term || '',
                    grupo: preCadastroSelectGrupoParam($select),
                    categoria: preCadastroSelectCategoriaParam($select)
                }),
                processResults: response => ({ results: response.results || [] })
            }
        });
        updatePreCadastroDependentSelectEnabled($select);
    });
}

function preCadastroSelectGrupoParam($select) {
    if ($select.data('type') !== 'subgrupos') {
        return '';
    }
    const group = preCadastroGroups[Number($select.data('group-index'))];
    const item = group?.items?.[Number($select.data('item-index'))];
    return item?.Grupo || '';
}

function updatePreCadastroSubgrupoEnabled($select) {
    updatePreCadastroDependentSelectEnabled($select);
}

function preCadastroSelectCategoriaParam($select) {
    const type = $select.data('type');
    if (type !== 'composicoes' && type !== 'caracteristicas') {
        return '';
    }
    const group = preCadastroGroups[Number($select.data('group-index'))];
    const item = group?.items?.[Number($select.data('item-index'))];
    return item?.grupo_categoria || '';
}

function updatePreCadastroDependentSelectEnabled($select) {
    if ($select.data('type') !== 'subgrupos') {
        const type = $select.data('type');
        if (type !== 'composicoes' && type !== 'caracteristicas') {
            return;
        }
        const hasCategoria = String(preCadastroSelectCategoriaParam($select) || '').trim() !== '';
        $select.prop('disabled', !hasCategoria);
        if ($select.data('select2')) {
            $select.trigger('change.select2');
        }
        return;
    }
    const hasGrupo = String(preCadastroSelectGrupoParam($select) || '').trim() !== '';
    $select.prop('disabled', !hasGrupo);
    if ($select.data('select2')) {
        $select.trigger('change.select2');
    }
}

function bindPreCadastroFields() {
    $('.pre-cadastro-item-collapse')
        .off('shown.bs.collapse.preCadastroFocus')
        .on('shown.bs.collapse.preCadastroFocus', function (event) {
            if (event.target !== this) {
                return;
            }
            focusPreCadastroItem($(this));
        });
    $('.pre-cadastro-toggle-input')
        .off('change.preCadastroToggle')
        .on('change.preCadastroToggle', function () {
            const $input = $(this);
            const $toggle = $input.closest('.pre-cadastro-toggle');
            const $value = $toggle.find('.pre-cadastro-toggle-value');
            $value.val($input.is(':checked') ? 'S' : 'N');
            updatePreCadastroToggleVisual($value);
            updatePreCadastroField($value, { type: 'change' });
        });
    $('.pre-cadastro-field')
        .off('input.preCadastro change.preCadastro select2:select.preCadastro select2:clear.preCadastro')
        .on('input.preCadastro change.preCadastro select2:select.preCadastro select2:clear.preCadastro', function (event) {
            updatePreCadastroField($(this), event);
        });
    recalcPreCadastroReferences();
}

function focusFirstPreCadastroItem() {
    const $missingCategory = $('#pre-cadastro-groups select[data-field="r2"]:enabled').filter(function () {
        return !String($(this).val() || '').trim();
    }).first();
    const $item = $missingCategory.length
        ? $missingCategory.closest('.pre-cadastro-item-collapse')
        : $('.pre-cadastro-item-collapse.show').first();
    if (!$item.length) {
        return;
    }
    if (!$item.hasClass('show')) {
        bootstrap.Collapse.getOrCreateInstance($item[0], { toggle: false }).show();
        return;
    }
    focusPreCadastroItem($item);
}

function focusPreCadastroItem($scope) {
    window.setTimeout(function () {
        const $categoria = $scope.find('select[data-field="r2"]:enabled').first();
        if ($categoria.length && !String($categoria.val() || '').trim()) {
            $categoria.next('.select2-container').find('.select2-selection:visible').trigger('focus');
            return;
        }
        const $r3 = $scope.find('.pre-cadastro-r3-input:enabled:visible').first();
        $r3.trigger('focus').trigger('select');
    }, 120);
}

function updatePreCadastroToggleVisual($field) {
    const $toggle = $field.closest('.pre-cadastro-toggle');
    if (!$toggle.length) {
        return;
    }
    const active = String($field.val() || 'N') === 'S';
    $toggle.toggleClass('is-active', active);
    $toggle.find('.pre-cadastro-toggle-input').prop('checked', active);
    $toggle.find('.pre-cadastro-toggle-text').text(active ? 'Sim' : 'Não');
}

function updatePreCadastroField($field, event) {
    const group = preCadastroGroups[Number($field.data('group-index'))];
    const item = group?.items?.[Number($field.data('item-index'))];
    if (!item) {
        return;
    }
    const productIndexRaw = $field.attr('data-product-index');
    const field = $field.data('field');
    let value = $field.val() || '';
    if (field === 'r3') {
        value = String(value).replace(/\D/g, '').slice(0, 4);
        $field.val(value);
    }
    if (productIndexRaw !== undefined) {
        const product = item.products[Number(productIndexRaw)];
        if (product) {
            const previousValue = product[field];
            product[field] = value;
            if ($field.hasClass('pre-cadastro-select')) {
                product[field + '_text'] = preCadastroSelectText($field, event, previousValue ? product[field + '_text'] : '');
            }
            if (field === 'preco_cheio') {
                applyPreCadastroPrecoCheio(product, value);
                refreshPreCadastroProductPrices($field);
            }
        }
    } else {
        const previousValue = item[field];
        item[field] = value;
        if ($field.hasClass('pre-cadastro-select')) {
            item[field + '_text'] = preCadastroSelectText($field, event, previousValue ? item[field + '_text'] : '');
        }
        if (field === 'r2') {
            const codeSuffix = ' - ' + value;
            if (item.r2_text?.endsWith(codeSuffix)) {
                item.r2_text = item.r2_text.slice(0, -codeSuffix.length);
            }
            if (!String(group.Categoria || '').trim()) {
                group.Categoria = value;
                $('[data-group-categoria-index="' + $field.data('group-index') + '"]').text(value || '-');
            }
            $('.pre-cadastro-ref-badge [data-ref-field="r2"][data-group-index="' + $field.data('group-index') + '"][data-item-index="' + $field.data('item-index') + '"]').text(preCadastroRefLabel(value, item.r2_text));
        }
        const changedByUser = event.type !== 'sync' && String(previousValue || '') !== String(value || '');
        if (field === 'Grupo' && changedByUser) {
            resetPreCadastroSubgrupo($field, item);
        }
        if (field === 'grupo_categoria' && changedByUser) {
            resetPreCadastroCategoriaDependents($field, item);
        }
        if (event.type !== 'sync' && !preCadastroItemAgrupaDuplicados(item) && (field === 'setor_laranja' || field === 'preco_cheio')) {
            const sizeProductIndexes = String($field.attr('data-size-product-indexes') || '').split(',').filter(Boolean);
            if (sizeProductIndexes.length) {
                sizeProductIndexes.forEach(function (productIndex) {
                    const $productField = $('.pre-cadastro-field:enabled[data-group-index="' + $field.data('group-index') + '"][data-item-index="' + $field.data('item-index') + '"][data-product-index="' + productIndex + '"][data-field="' + field + '"]');
                    if (!$productField.length) {
                        return;
                    }
                    const product = item.products[Number(productIndex)];
                    if (product) {
                        product[field] = value;
                        if (field === 'preco_cheio') {
                            applyPreCadastroPrecoCheio(product, value);
                        }
                    }
                    $productField.val(value);
                    updatePreCadastroToggleVisual($productField);
                    refreshPreCadastroProductPrices($productField);
                });
            } else {
                const $itemFields = $('.pre-cadastro-field:enabled[data-group-index="' + $field.data('group-index') + '"][data-item-index="' + $field.data('item-index') + '"][data-field="' + field + '"]');
                $itemFields.val(value);
                $itemFields.each(function () {
                    const $itemField = $(this);
                    updatePreCadastroToggleVisual($itemField);
                    if (field === 'preco_cheio') {
                        const product = item.products[Number($itemField.attr('data-product-index'))];
                        if (product) {
                            product[field] = value;
                            applyPreCadastroPrecoCheio(product, value);
                        }
                        refreshPreCadastroProductPrices($itemField);
                    }
                });
            }
        }
    }
    recalcPreCadastroReferences();
    if (event.type !== 'sync' && (field === 'r2' || field === 'r3' || field === 'cor')) {
        lookupPreCadastroMaster(item, $field.closest('.pre-cadastro-item-collapse'));
    }
}

function preCadastroSelectText($field, event, fallback) {
    if (event.type === 'select2:clear') {
        return '';
    }
    if (event.type === 'select2:select' && event.params?.data?.text) {
        return event.params.data.text;
    }
    const optionText = $field.find('option:selected').text();
    return optionText || fallback || '';
}

function applyPreCadastroPrecoCheio(product, value) {
    const active = String(value || 'N') === 'S';
    if (active) {
        if (product.preco_atacado_anterior === undefined) {
            product.preco_atacado_anterior = product.preco_atacado;
        }
        product.preco_atacado = product.preco_varejo;
        return;
    }
    if (product.preco_atacado_anterior !== undefined) {
        product.preco_atacado = product.preco_atacado_anterior;
        delete product.preco_atacado_anterior;
    }
}

function refreshPreCadastroProductPrices($field) {
    const group = preCadastroGroups[Number($field.data('group-index'))];
    const item = group?.items?.[Number($field.data('item-index'))];
    const product = item?.products?.[Number($field.attr('data-product-index'))];
    if (!product) {
        return;
    }
    const $row = $field.closest('tr');
    ['preco_varejo', 'preco_atacado', 'preco_compra'].forEach(function (priceField) {
        $row.find('[data-price-field="' + priceField + '"]').text('R$ ' + formatMoneyBr(product[priceField] || 0));
    });
}

function resetPreCadastroSubgrupo($field, item) {
    item.grupo_categoria = '';
    item.grupo_categoria_text = '';
    const $subgrupo = $('.pre-cadastro-field[data-group-index="' + $field.data('group-index') + '"][data-item-index="' + $field.data('item-index') + '"][data-field="grupo_categoria"]');
    if (!$subgrupo.length) {
        return;
    }
    $subgrupo.val(null).empty().trigger('change');
    updatePreCadastroSubgrupoEnabled($subgrupo);
    resetPreCadastroCategoriaDependents($field, item);
}

function resetPreCadastroCategoriaDependents($field, item) {
    item.composicao_id = '';
    item.composicao_id_text = '';
    item.caracteristica_id = '';
    item.caracteristica_id_text = '';
    ['composicao_id', 'caracteristica_id'].forEach(function (fieldName) {
        const $dependent = $('.pre-cadastro-field[data-group-index="' + $field.data('group-index') + '"][data-item-index="' + $field.data('item-index') + '"][data-field="' + fieldName + '"]');
        if (!$dependent.length) {
            return;
        }
        $dependent.val(null).empty().trigger('change');
        updatePreCadastroDependentSelectEnabled($dependent);
    });
}

function recalcPreCadastroReferences() {
    preCadastroGroups.forEach(function (group, groupIndex) {
        (group.items || []).forEach(function (item, itemIndex) {
            const refMaster = String(item.r1 || '') + String(item.r2 || '') + String(item.r3 || '');
            item.referencia_master = refMaster;
            $('.pre-cadastro-field[data-group-index="' + groupIndex + '"][data-item-index="' + itemIndex + '"][data-field="referencia_master"]').val(refMaster);
            (item.products || []).forEach(function (product, productIndex) {
                const referencia = refMaster + String(product.tamanho || '') + String(product.cor || '');
                product.referencia_master = refMaster;
                product.referencia = referencia;
                $('.pre-cadastro-field[data-group-index="' + groupIndex + '"][data-item-index="' + itemIndex + '"][data-product-index="' + productIndex + '"][data-field="referencia"]').val(referencia);
            });
        });
    });
}

function applyPreCadastroMaster(item, $scope, values) {
    Object.assign(item, values);
    const $fields = $scope.find('.pre-cadastro-field').not('[data-product-index]');
    $fields.each(function () {
        const field = this.dataset.field;
        if (!Object.hasOwn(values, field)) {
            return;
        }
        const value = String(values[field] ?? '');
        if (this.tagName === 'SELECT') {
            if (value !== '') {
                const option = Array.from(this.options).find(option => option.value === value);
                if (option) {
                    option.text = item[field + '_text'] || value;
                } else {
                    this.add(new Option(item[field + '_text'] || value, value));
                }
            }
            $(this).val(value || null).trigger('change.select2');
        } else {
            this.value = value;
            updatePreCadastroToggleVisual($(this));
        }
    });
    $fields.filter('.pre-cadastro-select').each(function () {
        updatePreCadastroDependentSelectEnabled($(this));
    });
}

function setPreCadastroVariantValues($row, product, values) {
    Object.assign(product, values);
    $row.find('.pre-cadastro-toggle-value').each(function () {
        $(this).val(product[this.dataset.field] || 'N');
        updatePreCadastroToggleVisual($(this));
    });
    refreshPreCadastroProductPrices($row.find('select[data-field="cor"]'));
}

function updatePreCadastroCatalogLocks(item, $scope, lookup) {
    const consolidated = preCadastroIsConsolidado();
    const masterLocked = consolidated || Boolean(lookup.pending || lookup.master);
    $scope.find('.pre-cadastro-master-warning').toggleClass('d-none', !lookup.master);
    const $itemFields = $scope.find('.pre-cadastro-field')
        .not('[data-product-index], [data-field="r2"], [data-field="r3"], [data-field="agrupar_cores_duplicadas"]');
    $itemFields.prop('disabled', masterLocked);
    $itemFields.closest('.pre-cadastro-toggle').find('.pre-cadastro-toggle-input').prop('disabled', masterLocked);
    $itemFields.filter('select').each(function () {
        if (!masterLocked) {
            updatePreCadastroDependentSelectEnabled($(this));
        }
        $(this).trigger('change.select2');
    });

    $scope.find('.pre-cadastro-product').each(function () {
        const $row = $(this);
        const product = item.products[Number(this.dataset.productIndex)];
        const reference = String(product.referencia || '').toUpperCase();
        const variant = product.tamanho && product.cor ? lookup.registered?.get(reference) : null;
        if (variant && !lookup.originalProducts.has(product)) {
            lookup.originalProducts.set(product, {
                preco_cheio: product.preco_cheio, setor_laranja: product.setor_laranja,
                preco_atacado: product.preco_atacado, preco_atacado_anterior: product.preco_atacado_anterior
            });
            applyPreCadastroPrecoCheio(product, 'N');
            setPreCadastroVariantValues($row, product, {
                preco_cheio: variant.PrecoCheio || 'N', setor_laranja: variant.SetorLaranja || 'N'
            });
        }
        const disabled = consolidated || Boolean(lookup.pending || variant);
        this.title = variant ? 'Variação já cadastrada' : '';
        $row.find('.pre-cadastro-toggle-value, .pre-cadastro-toggle-input').prop('disabled', disabled);
        $row.find('select[data-field="cor"]').prop('disabled', disabled).trigger('change.select2');
    });
}

function lookupPreCadastroMaster(item, $scope) {
    const [r1, r2, r3] = [item.r1, item.r2, item.r3].map(value => String(value ?? '').trim());
    const reference = r1 && r1.length <= 2 && r2 && r2.length <= 2 && /^\d{4}$/.test(r3) ? r1 + r2 + r3 : '';
    const previous = preCadastroMasterLookups.get(item);
    if (previous?.reference === reference && !previous.failed) {
        updatePreCadastroCatalogLocks(item, $scope, previous);
        return previous.promise;
    }
    if (previous?.original) {
        applyPreCadastroMaster(item, $scope, previous.original);
    }
    if (previous?.originalProducts.size) {
        $scope.find('.pre-cadastro-product').each(function () {
            const product = item.products[Number(this.dataset.productIndex)];
            if (previous.originalProducts.has(product)) {
                setPreCadastroVariantValues($(this), product, previous.originalProducts.get(product));
            }
        });
    }
    const lookup = { reference, pending: Boolean(reference), originalProducts: new Map() };
    preCadastroMasterLookups.set(item, lookup);
    updatePreCadastroCatalogLocks(item, $scope, lookup);
    if (!reference) {
        return true;
    }

    lookup.promise = Promise.resolve($.getJSON(window.preCadastroProdutosConfig.api, {
        action: 'lookup_master', r1, r2, r3
    })).then(function (response) {
        if (preCadastroMasterLookups.get(item) !== lookup) {
            return false;
        }
        lookup.pending = false;
        lookup.master = response.master;
        lookup.registered = new Map((response.registered || []).map(variant => [variant.Distribuidora.toUpperCase(), variant]));
        if (lookup.master) {
            lookup.original = Object.fromEntries(Object.keys(response.master).map(field => [field, item[field]]));
            applyPreCadastroMaster(item, $scope, response.master);
        }
        updatePreCadastroCatalogLocks(item, $scope, lookup);
        return true;
    }, function () {
        lookup.failed = true;
        lookup.pending = false;
        if (preCadastroMasterLookups.get(item) === lookup) {
            updatePreCadastroCatalogLocks(item, $scope, lookup);
        }
        return false;
    });
    return lookup.promise;
}

function lookupPreCadastroMasters() {
    return Promise.all(preCadastroGroups.flatMap(function (group, groupIndex) {
        return (group.items || []).map(function (item, itemIndex) {
            return lookupPreCadastroMaster(item, $('#pre-cadastro-item-' + groupIndex + '-' + itemIndex + '-collapse'));
        });
    }));
}

function preCadastroItemAgrupaDuplicados(item) {
    const value = String(item.agrupar_cores_duplicadas ?? 'S').trim().toUpperCase();
    return ['S', 'SIM', '1', 'TRUE', 'ON'].indexOf(value) >= 0;
}

async function savePreCadastroProdutos() {
    if (preCadastroIsConsolidado()) {
        appOkAlert('Pre-cadastro consolidado nao pode ser editado.', appAlertTitle('warning'));
        setPreCadastroReadOnly();
        return;
    }

    syncPreCadastroFields();
    recalcPreCadastroReferences();
    $('#btn-pre-cadastro-save').prop('disabled', true);
    const lookups = await lookupPreCadastroMasters();
    if (lookups.includes(false)) {
        $('#btn-pre-cadastro-save').prop('disabled', false);
        appOkAlert('Não foi possível conferir as referências no cadastro de produtos. Tente gravar novamente.', appAlertTitle('warning'));
        return;
    }
    const errors = preCadastroValidationErrors();
    if (errors.length) {
        $('#btn-pre-cadastro-save').prop('disabled', false);
        appOkAlert('Revise os campos obrigatórios antes de gravar:\n' + errors.join('\n'), appAlertTitle('warning'));
        return;
    }
    const preCadastroId = Number(window.preCadastroProdutosConfig.preCadastroId || 0);
    const action = preCadastroId > 0 ? 'update' : 'save';
    $.post(window.preCadastroProdutosConfig.api + '?action=' + action, {
        id: preCadastroId,
        groups_json: JSON.stringify(preCadastroGroups)
    }, function (response) {
        const created = response.created || {};
        const voltarAoGrid = preCadastroId <= 0 ? function () {
            window.location.replace('pre_cadastro_produtos_form.php');
        } : undefined;
        appOkAlert((response.message || 'Pré-cadastro gravado.') +
            '\nCabeçalhos: ' + (created.pre_cadastro_ids || []).join(', ') +
            '\nItens: ' + (created.items || 0) +
            '\nProdutos: ' + (created.products || 0), 'Pré Cadastro Produtos', voltarAoGrid);
        if (preCadastroId > 0) {
            $('#btn-pre-cadastro-save').prop('disabled', false);
        }
    }, 'json').fail(function (xhr) {
        const errors = xhr.responseJSON?.errors || [];
        appOkAlert((xhr.responseJSON?.message || 'Não foi possível gravar o pré-cadastro.') +
            (errors.length ? '\n' + errors.join('\n') : ''), appAlertTitle('danger'));
        $('#btn-pre-cadastro-save').prop('disabled', false);
    });
}

function syncPreCadastroFields() {
    $('.pre-cadastro-field:enabled').each(function () {
        updatePreCadastroField($(this), { type: 'sync' });
    });
}

function preCadastroValidationErrors() {
    const errors = [];
    const { requiredItemFields, decimalItemFields } = window.preCadastroProdutosConfig;
    preCadastroGroups.forEach(function (group, groupIndex) {
        if (!group.items?.length) {
            errors.push('Grupo ' + (groupIndex + 1) + ': informe ao menos um item.');
        }
        (group.items || []).forEach(function (item, itemIndex) {
            const label = 'Grupo ' + (groupIndex + 1) + ', item ' + (itemIndex + 1);
            const masterExists = Boolean(preCadastroMasterLookups.get(item)?.master);
            Object.entries(requiredItemFields).forEach(function ([field, fieldLabel]) {
                if (masterExists && !['r1', 'r2', 'r3'].includes(field)) {
                    return;
                }
                const value = String(item[field] ?? '').trim();
                if (value === '') {
                    errors.push(label + ': informe ' + fieldLabel + '.');
                } else if (field === 'r3' && !/^[0-9]{4}$/.test(value)) {
                    errors.push(label + ': R3 deve conter exatamente 4 números.');
                } else if (decimalItemFields.includes(field) && !/^[+-]?(?:[0-9]+(?:[.,][0-9]+)?|[.,][0-9]+)$/.test(value)) {
                    errors.push(label + ': informe um número válido em ' + fieldLabel + '.');
                }
            });
            if (!item.products?.length) {
                errors.push(label + ': informe ao menos uma variação.');
            }
            (item.products || []).forEach(function (product, productIndex) {
                ['tamanho', 'cor'].forEach(function (field) {
                    if (!String(product[field] ?? '').trim()) {
                        errors.push(label + ', produto ' + (productIndex + 1) + ': informe ' + field + '.');
                    }
                });
            });
        });
    });
    return errors;
}

function initCpComprasForm() {
    const $form = $('#cp-compras-form');
    const id = Number($form.data('id'));
    cpCompraReadonly = false;
    cpCompraReadonlyLocalizacao = '';
    cpCompraStatusIdAtual = 0;
    cpCompraStatusDescricaoAtual = 'Aberto';
    $form.find('[name="DataPedido"]').prop('readonly', true);

    $form.find('.js-cp-compra-select').each(function () {
        const $select = $(this);
        if (!$select.find('option[value=""]').length) {
            $select.prepend(new Option('', '', false, false));
        }
        $select.select2({
            width: '100%',
            placeholder: 'Digite para pesquisar',
            allowClear: !$select.prop('required'),
            ajax: {
                url: window.cpComprasFormConfig.api,
                dataType: 'json',
                delay: 250,
                data: params => ({ action: 'options', type: $select.data('type'), q: params.term || '' }),
                processResults: response => ({ results: response.results || [] })
            }
        });
    });

    $form.find('[name="Fornecedor_id"]').on('select2:select', function (event) {
        const markupFranquia = event.params.data.markup_compra;
        const markupFranqueadora = event.params.data.markup_franqueadora;
        if (markupFranquia !== undefined && markupFranquia !== null && markupFranquia !== '') {
            $form.find('[name="MarkupFranquia"]').val(formatMoneyInput(markupFranquia || 0));
        }
        if (markupFranqueadora !== undefined && markupFranqueadora !== null && markupFranqueadora !== '') {
            $form.find('[name="MarkupFranqueadora"]').val(formatMoneyInput(markupFranqueadora || 0));
        }
        if ((markupFranquia !== undefined && markupFranquia !== null && markupFranquia !== '') ||
            (markupFranqueadora !== undefined && markupFranqueadora !== null && markupFranqueadora !== '')) {
            recalcCpCompraMarkupTotal($form);
            applyCpCompraHeaderMarkupsToItens();
        }
    });

    initCpCompraHeaderMoney($form);

    $form.find('.js-add-cp-item').on('click', function () {
        if (!$form.find('[name="Fornecedor_id"]').val()) {
            appAlert('Informe o fornecedor antes de adicionar itens.', 'warning');
            return;
        }
        syncCpCompraItensFromDom();
        cpCompraItens.forEach(function (_item, index) {
            cpCompraItensOpen[index] = false;
        });
        cpCompraItens.push(emptyCpCompraItem(false));
        const itemIndex = cpCompraItens.length - 1;
        cpCompraItensOpen[itemIndex] = true;
        cpCompraItemActiveTabs[itemIndex] = 'dados';
        renderCpCompraItens();
        focusCpCompraItemEditor(itemIndex, true);
    });

    $('#btn-cp-enviar-proposta').on('click', function () {
        enviarCpCompraProposta($form);
    });

    $('#btn-cp-enviar-fornecedor').on('click', function () {
        enviarCpCompraFornecedorAguardandoFoto($form);
    });

    $('#btn-cp-aprovar').on('click', function () {
        executarCpCompraWorkflow($form, 'aprovar', 'Aprovar este pedido?');
    });

    $('#btn-cp-recusar').on('click', function () {
        mostrarPainelRecusa($form);
    });

    $('#btn-cp-cancelar-recusa').on('click', function () {
        ocultarPainelRecusa($form, true);
    });

    $('#btn-cp-confirmar-recusa').on('click', function () {
        confirmarRecusa($form);
    });

    $('#cp-foto-input').on('change', uploadCpCompraFotos);
    $('#cp-foto-upload-block').on('dragover dragenter', '.cp-foto-dropzone', function (event) {
        event.preventDefault();
        event.stopPropagation();
        $(this).addClass('is-dragover');
    }).on('dragleave dragend drop', '.cp-foto-dropzone', function (event) {
        event.preventDefault();
        event.stopPropagation();
        $(this).removeClass('is-dragover');
    }).on('drop', '.cp-foto-dropzone', function (event) {
        const files = event.originalEvent?.dataTransfer?.files || [];
        if (!files.length) {
            return;
        }
        const input = document.getElementById('cp-foto-input');
        if (input) {
            input.files = files;
            uploadCpCompraFotos.call(input);
        }
    });
    $('#btn-aplicar-cp-rateio').on('click', aplicarCpCompraRateio);
    $('#cp-rateio-modal').on('input', '.cp-rateio-percentual, .cp-rateio-qtde, #cp-rateio-qtde-total', updateCpCompraRateioModalTotal);
    $form.on('focusin', 'input', function () {
        selectCpCompraInputContent(this);
    });
    $form.on('pointerdown click focusin', '.cp-tamanho-summary-input', function (event) {
        event.stopPropagation();
        expandirCpCompraCoresDoTamanho(this);
    });
    $('#cp-rateio-modal').on('focusin', 'input', function () {
        selectCpCompraInputContent(this);
    });
    $form.on('keydown', 'input, select', function (event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            moveCpCompraFocusToNextField(this);
        }
    });
    $form.on('click', '.cp-compra-item-header button, .cp-compra-tamanho-header button, .cp-compra-cor-header button', function (event) {
        event.stopPropagation();
    });

    $form.on('shown.bs.collapse hidden.bs.collapse', '.cp-compra-item-collapse', function (event) {
        cpCompraItensOpen[$(this).data('item-index')] = event.type === 'shown';
    });
    $form.on('shown.bs.tab', '.cp-compra-item-tabs .nav-link', function (event) {
        const $item = $(event.target).closest('.cp-compra-item');
        const itemIndex = Number($item.data('item-index'));
        const target = String($(event.target).data('bs-target') || '');
        if (target.indexOf('cp-item-grade-') === 0 || target.indexOf('#cp-item-grade-') === 0) {
            cpCompraItemActiveTabs[itemIndex] = 'grade';
        } else if (target.indexOf('cp-item-fotos-') === 0 || target.indexOf('#cp-item-fotos-') === 0) {
            cpCompraItemActiveTabs[itemIndex] = 'fotos';
        } else {
            cpCompraItemActiveTabs[itemIndex] = 'dados';
        }
    });
    $form.on('shown.bs.collapse hidden.bs.collapse', '.cp-compra-tamanho-collapse', function (event) {
        const item = cpCompraItens[Number($(this).data('item-index'))];
        const tamanho = item?.tamanhos?.[Number($(this).data('size-index'))];
        if (tamanho) {
            tamanho._aberto = event.type === 'shown';
        }
    });
    $form.on('shown.bs.collapse hidden.bs.collapse', '.cp-compra-cor-collapse', function (event) {
        const item = cpCompraItens[Number($(this).data('item-index'))];
        const tamanho = item?.tamanhos?.[Number($(this).data('size-index'))];
        const cor = tamanho?.cores?.[Number($(this).data('color-index'))];
        if (cor) {
            cor._aberto = event.type === 'shown';
        }
    });

    if (id > 0) {
        $.getJSON(window.cpComprasFormConfig.api, { action: 'get', id: id })
            .done(function (response) {
                const row = response.data || {};
                fillCpCompraHeader($form, row);
                cpCompraReadonlyLocalizacao = row.Localizacao || 'KidStok';
                cpCompraStatusIdAtual = Number(row.status_id || 0);
                cpCompraStatusDescricaoAtual = row.descricao_compras || row.Sts || 'Aberto';
                cpCompraReadonly = cpCompraPedidoSomenteVisualizacao(row);
                cpCompraItens = (row.items || []).map(mapCpCompraItemFromApi);
                cpCompraItens.forEach(function (item) {
                    recalcCpCompraItem(item);
                });
                cpCompraWorkflowSnapshot = cpCompraWorkflowSnapshotFromItens(cpCompraItens);
                cpCompraItensOpen = {};
                cpCompraItemActiveTabs = {};
                applyCpCompraReadonly($form);
                updateCpCompraWorkflowButtons(row);
                renderCpCompraItens();
                recalcCpCompraTotal();
            })
            .fail(function (xhr) {
                appAlert(xhr.responseJSON?.message || 'Não foi possível carregar o pedido.', 'danger');
            });
    } else {
        $form.find('[name="DataPedido"]').val(cpCompraBrowserLocalDateTime().date);
        $form.find('[name="Sts"]').val('Aberto');
        $form.find('[name="Sts_display"]').val('Aberto');
        cpCompraStatusIdAtual = 0;
        cpCompraStatusDescricaoAtual = 'Aberto';
        cpCompraTemFotosFornecedorAtual = 0;
        $form.find('[name="Publicado"]').val('0');
        $form.find('[name="Publicado_display"]').val(formatPublicadoCpCompra(0));
        $form.find('[name="Localizacao"]').val('KidStok');
        updateCpCompraStatusDestaque({ Sts: 'Aberto', descricao_compras: 'Aberto', Publicado: 0, Localizacao: 'KidStok' });
        toggleCpCompraMotivo($form);
        loadCpCompraDefaults($form);
        cpCompraItens = [];
        cpCompraWorkflowSnapshot = [];
        cpCompraItensOpen = {};
        cpCompraItemActiveTabs = {};
        updateCpCompraWorkflowButtons({ Localizacao: 'KidStok', Sts: 'Aberto' });
        renderCpCompraItens();
        focusCpCompraFornecedor($form);
    }

    $form.on('submit', function (event) {
        event.preventDefault();
        if (cpCompraReadonly) {
            appAlert('Pedido disponível apenas para visualização conforme status/localização atual.', 'warning');
            return;
        }
        salvarCpCompraForm($form, function (response) {
            appOkAlert(response.message || 'Pedido salvo.', 'Pedido de Compra');
            collapseCpCompraItens();
        });
    });
}

function salvarCpCompraForm($form, done) {
    if ($form.data('saving') === true) {
        return;
    }
    syncCpCompraItensFromDom();
    const inativouItemSemQuantidade = normalizeCpCompraStatuses();
    cpCompraItens.forEach(function (item, itemIndex) {
        recalcCpCompraItem(item);
        updateCpCompraNestedDisplays(itemIndex);
    });
    if (inativouItemSemQuantidade) {
        renderCpCompraItens();
    }
    $form.find('[name="ValorTotalPedido"]').val(formatMoneyInput(sumCpCompraTotal()));
    updateCpCompraResumoPedido();
    cpCompraMarcarPropostaPendenteSeNecessario($form);
    const message = validarCpCompraForm($form);
    if (message) {
        appAlert(message, 'danger');
        return;
    }
    enviarCpCompraSave($form, done);
}

function enviarCpCompraSave($form, done) {
    if ($form.data('saving') === true) {
        return;
    }
    setCpCompraSaving($form, true);
    const data = $form.serializeArray();
    data.push({ name: 'items_json', value: JSON.stringify(cpCompraItens) });
    $.post(window.cpComprasFormConfig.api + '?action=save', $.param(data), function (response) {
        if (response.id && Number($form.data('id')) === 0) {
            $form.find('[name="id"]').val(response.id);
            $form.find('[name="ID"]').val(response.id);
            $form.data('id', response.id);
            updateCpCompraWorkflowButtons({ Localizacao: 'KidStok', Sts: 'Aberto' });
        }
        updateCpCompraWorkflowButtonsFromForm();
        if (typeof done === 'function') {
            done(response);
        }
    }, 'json').fail(function (xhr) {
        appAlert(xhr.responseJSON?.message || 'Não foi possível salvar o pedido.', 'danger');
    }).always(function () {
        setCpCompraSaving($form, false);
    });
}

function selectCpCompraInputContent(input) {
    const type = String(input.type || '').toLowerCase();
    if (['hidden', 'file', 'checkbox', 'radio', 'button', 'submit'].includes(type)) {
        return;
    }
    setTimeout(function () {
        try {
            input.select();
        } catch (error) {
            // Alguns tipos nativos, como date em certos navegadores, nao aceitam select().
        }
    }, 0);
}

function setCpCompraSaving($form, saving) {
    setFormSaving($form, saving, $form.find('.btn-save-main[type="submit"]'));
}

function enviarCpCompraProposta($form) {
    if (cpCompraReadonly) {
        appAlert('Pedido disponível apenas para visualização conforme status/localização atual.', 'warning');
        return;
    }
    syncCpCompraItensFromDom();
    const itemSemCategoria = cpCompraItemSemCategoria();
    if (itemSemCategoria >= 0) {
        cpCompraItemActiveTabs[itemSemCategoria] = 'dados';
        renderCpCompraItens();
        appOkAlert('A categoria é obrigatória nos itens para enviar a proposta ao fornecedor.', appAlertTitle('warning'), function () {
            $('.cp-compra-categoria-select[data-item-index="' + itemSemCategoria + '"]').select2('open');
        });
        return;
    }
    salvarCpCompraForm($form, function () {
        executarCpCompraWorkflow($form, 'enviar_proposta', 'Enviar proposta ao fornecedor?');
    });
}

function enviarCpCompraFornecedorAguardandoFoto($form) {
    if (!cpCompraPodeEnviarFornecedorAguardandoFoto(cpCompraReadonlyLocalizacao, cpCompraStatusIdAtual, cpCompraStatusDescricaoAtual)) {
        appAlert('Esta ação só está disponível para pedido em KidStok com status Aprovado Aguardando Foto Fornecedor.', 'warning');
        return;
    }
    syncCpCompraItensFromDom();
    const itemSemCategoria = cpCompraItemSemCategoria();
    if (itemSemCategoria >= 0) {
        cpCompraItemActiveTabs[itemSemCategoria] = 'dados';
        renderCpCompraItens();
        appOkAlert('A categoria é obrigatória nos itens para enviar o pedido ao fornecedor.', appAlertTitle('warning'), function () {
            $('.cp-compra-categoria-select[data-item-index="' + itemSemCategoria + '"]').select2('open');
        });
        return;
    }
    executarCpCompraWorkflow($form, 'enviar_proposta', 'Enviar pedido ao fornecedor?');
}

function cpCompraItemSemCategoria() {
    for (let index = 0; index < cpCompraItens.length; index++) {
        const item = cpCompraItens[index];
        if (item && item.item_confirmado && String(item.Sts) !== '0' && !String(item.Categoria || '').trim()) {
            return index;
        }
    }
    return -1;
}

function mostrarPainelRecusa($form) {
    const $grupo = $('#cp-sts-motivo-group');
    $grupo.removeClass('d-none');
    $('#btn-cp-recusar').prop('disabled', true);
    setTimeout(function () {
        $form.find('[name="StsMotivo"]').trigger('focus');
    }, 50);
}

function ocultarPainelRecusa($form, limpar) {
    $('#cp-sts-motivo-group').addClass('d-none');
    $('#btn-cp-recusar').prop('disabled', false);
    if (limpar) {
        $form.find('[name="StsMotivo"]').val('');
    }
}

function confirmarRecusa($form) {
    const motivo = String($form.find('[name="StsMotivo"]').val() || '').trim();
    if (motivo === '') {
        appAlert('O motivo da recusa é obrigatório.', 'warning');
        $form.find('[name="StsMotivo"]').trigger('focus');
        return;
    }
    executarCpCompraWorkflow($form, 'recusar', '', { motivo: motivo });
}

function executarCpCompraWorkflow($form, action, confirmMessage, extraData) {
    const id = Number($form.data('id') || $form.find('[name="id"]').val() || 0);
    if (!id) {
        appAlert('Salve o pedido antes de executar esta ação.', 'warning');
        return;
    }
    const permitirEnviarFornecedorAguardandoFoto = action === 'enviar_proposta' &&
        cpCompraPodeEnviarFornecedorAguardandoFoto(cpCompraReadonlyLocalizacao, cpCompraStatusIdAtual, cpCompraStatusDescricaoAtual);
    if (cpCompraReadonly && !permitirEnviarFornecedorAguardandoFoto) {
        appAlert('Pedido disponível apenas para visualização conforme status/localização atual.', 'warning');
        return;
    }
    if (action === 'aprovar' && Number($form.find('[name="Publicado"]').val() || 0) !== 1) {
        appAlert('Pedido não publicado não pode ser aprovado.', 'warning');
        return;
    }
    const executar = function () {
        const data = Object.assign({ id: id }, extraData || {});
        if (['enviar_proposta', 'aprovar'].includes(action)) {
            if (roundCpMoney(sumCpCompraTotal()) === 0) {
                appAlert($('#cp-total-zerado-aviso').text().trim(), 'warning');
                return;
            }
            const localDateTime = cpCompraBrowserLocalDateTime();
            data.data_pedido = localDateTime.date;
            data.data_hora_envio_fornecedor = localDateTime.dateTime;
        }
        const $workflowButtons = $('#btn-cp-enviar-proposta, #btn-cp-enviar-fornecedor, #btn-cp-aprovar, #btn-cp-recusar, #btn-cp-confirmar-recusa, #btn-cp-cancelar-recusa');
        $workflowButtons.prop('disabled', true);
        $.post(window.cpComprasFormConfig.api + '?action=' + action, data, function (response) {
            appOkAlert(response.message || 'Pedido atualizado.', 'Sucesso', function () {
                window.location.href = 'cp_compras_lista.php';
            });
        }, 'json').fail(function (xhr) {
            $workflowButtons.prop('disabled', false);
            if (action === 'recusar' && !$('#cp-sts-motivo-group').hasClass('d-none')) {
                $('#btn-cp-recusar').prop('disabled', true);
            }
            appAlert(xhr.responseJSON?.message || 'Não foi possível atualizar o pedido.', 'danger');
        });
    };
    if (confirmMessage) {
        appConfirm(confirmMessage, executar);
        return;
    }
    executar();
}

function loadCpCompraDefaults($form) {
    $.getJSON(window.cpComprasFormConfig.api, { action: 'defaults' })
        .done(function (response) {
            if (response.cd) {
                setSelect2Option($form.find('[name="cd_id"]'), response.cd.id, response.cd.text);
            }
            if (response.empresa) {
                setSelect2Option($form.find('[name="empresa_id"]'), response.empresa.id, response.empresa.text);
            }
        });
}

function setSelect2Option($field, id, text) {
    if (!$field.length || !id) {
        return;
    }
    const option = new Option(text || id, id, true, true);
    $field.append(option).trigger('change');
}

function focusCpCompraFornecedor($form) {
    setTimeout(function () {
        const $fornecedor = $form.find('[name="Fornecedor_id"]');
        if ($fornecedor.length && $fornecedor.data('select2')) {
            $fornecedor.select2('open');
        }
    }, 150);
}

function focusCpCompraItemEditor(itemIndex, openSelect) {
    setTimeout(function () {
        const item = document.querySelector('.cp-compra-item[data-item-index="' + itemIndex + '"]');
        if (!item) {
            return;
        }
        item.scrollIntoView({ behavior: 'smooth', block: 'start' });

        const $referencia = $(item).find('.cp-compra-referencia-select');
        if (openSelect !== false && $referencia.length && $referencia.data('select2') && !$referencia.prop('disabled')) {
            $referencia.select2('open');
        }
    }, 150);
}

function applyCpCompraReadonly($form) {
    if (!cpCompraReadonly) {
        return;
    }
    $form.addClass('cp-compra-readonly');
    $form.find('input, select, textarea, button[type="submit"]').prop('disabled', true);
    $form.find('[name="ID"], [name="ValorTotalPedido"]').prop('disabled', false).prop('readonly', true);
    $form.find('.js-cp-compra-select').prop('disabled', true).trigger('change.select2');
    $form.find('.js-add-cp-item').prop('disabled', true);
    appAlert('Pedido disponível apenas para visualização conforme status/localização atual.', 'warning');
}

function updateCpCompraWorkflowButtons(row) {
    const localizacao = row.Localizacao || 'KidStok';
    const status = row.descricao_compras || row.Sts || 'Aberto';
    const publicado = Number(row.Publicado || 0) === 1;
    const temFotosFornecedor = Number(row.TemFotosFornecedor || 0) === 1;
    cpCompraTemFotosFornecedorAtual = temFotosFornecedor ? 1 : 0;
    const temAlteracaoParaFornecedor = cpCompraTemAlteracaoParaFornecedor();
    const pedidoId = Number($('#cp-compras-form').data('id') || $('#cp-compras-form [name="id"]').val() || 0);
    const isClosed = status === 'Aprovado' || status === 'Aprovado sem fotos' || status === 'Aprovado aguardando foto' || status === 'Aprovado Aguardando Foto Fornecedor' || status === 'Recusado';
    const podeAprovarAguardandoFoto = (status === 'Aprovado aguardando foto' || status === 'Aprovado Aguardando Foto Fornecedor') && temFotosFornecedor;
    const podeEnviarFornecedorAguardandoFoto = Boolean(pedidoId) &&
        cpCompraPodeEnviarFornecedorAguardandoFoto(localizacao, row.status_id || cpCompraStatusIdAtual, status);
    const podeEnviarProposta = Boolean(pedidoId) && localizacao === 'KidStok' && !isClosed;
    const podeAprovar = Boolean(pedidoId) && publicado && !temAlteracaoParaFornecedor &&
        !cpLocalizacaoEhFornecedor(localizacao) && (!isClosed || podeAprovarAguardandoFoto);
    const totalZerado = roundCpMoney(sumCpCompraTotal()) === 0;
    $('#btn-cp-enviar-proposta').toggleClass('d-none', totalZerado || !podeEnviarProposta);
    $('#btn-cp-enviar-fornecedor').toggleClass('d-none', totalZerado || !podeEnviarFornecedorAguardandoFoto);
    $('#btn-cp-aprovar').toggleClass('d-none', totalZerado || !podeAprovar);
    $('#cp-total-zerado-aviso').toggleClass('d-none', !(totalZerado && (podeEnviarProposta || podeEnviarFornecedorAguardandoFoto || podeAprovar)));
    $('#btn-cp-recusar').toggleClass(
        'd-none',
        !pedidoId || !publicado || temAlteracaoParaFornecedor || cpLocalizacaoEhFornecedor(localizacao) || isClosed
    );
}

function updateCpCompraWorkflowButtonsFromForm() {
    const $form = $('#cp-compras-form');
    updateCpCompraWorkflowButtons({
        Localizacao: $form.find('[name="Localizacao"]').val() || cpCompraReadonlyLocalizacao || 'KidStok',
        Sts: cpCompraStatusDescricaoAtual || $form.find('[name="Sts"]').val() || 'Aberto',
        descricao_compras: cpCompraStatusDescricaoAtual || $form.find('[name="Sts"]').val() || 'Aberto',
        status_id: cpCompraStatusIdAtual,
        Publicado: $form.find('[name="Publicado"]').val() || 0,
        TemFotosFornecedor: cpCompraTemFotosFornecedorAtual
    });
}

function cpCompraWorkflowSnapshotFromItens(items) {
    const snapshot = {};
    (items || []).forEach(function (item, itemIndex) {
        const itemKey = cpCompraSnapshotKey('item', item.id, item.referencia_fornecedor || itemIndex);
        snapshot[itemKey] = {
            entrega: cpCompraNormalizeDate(item.entrega),
            total_produto: cpCompraWorkflowMoney(item.total_produto)
        };
        (item.tamanhos || []).forEach(function (tamanho, tamanhoIndex) {
            const tamanhoKey = itemKey + '/' + cpCompraSnapshotKey('tamanho', tamanho.id, tamanho.tamanho || tamanhoIndex);
            snapshot[tamanhoKey] = {
                entrega: cpCompraNormalizeDate(tamanho.entrega),
                valor_total: cpCompraWorkflowMoney(tamanho.valor_total)
            };
            (tamanho.cores || []).forEach(function (cor, corIndex) {
                const corKey = tamanhoKey + '/' + cpCompraSnapshotKey('cor', cor.id, cor.sku || cor.cor || corIndex);
                snapshot[corKey] = {
                    preco_fornecedor: cpCompraWorkflowMoney(cor.preco_fornecedor),
                    preco_proposta: cpCompraWorkflowMoney(cor.preco_proposta),
                    valor_total_produto: cpCompraWorkflowMoney(cor.valor_total_produto),
                    preco_franqueado: cpCompraWorkflowMoney(cor.preco_franqueado),
                    preco_loja: cpCompraWorkflowMoney(cor.preco_loja)
                };
            });
        });
    });
    return snapshot;
}

function cpCompraTemAlteracaoParaFornecedor() {
    if (!cpCompraWorkflowSnapshot || Object.keys(cpCompraWorkflowSnapshot).length === 0) {
        return false;
    }
    const atual = cpCompraWorkflowSnapshotFromItens(cpCompraItens);
    const keys = Object.keys(atual);
    for (let index = 0; index < keys.length; index++) {
        const key = keys[index];
        const antes = cpCompraWorkflowSnapshot[key];
        if (!antes) {
            continue;
        }
        const agora = atual[key];
        const campos = Object.keys(agora);
        for (let campoIndex = 0; campoIndex < campos.length; campoIndex++) {
            const campo = campos[campoIndex];
            if (String(antes[campo] ?? '') !== String(agora[campo] ?? '')) {
                return true;
            }
        }
    }
    return false;
}

function cpCompraMarcarPropostaPendenteSeNecessario($form) {
    if (roundCpMoney(sumCpCompraTotal()) !== 0 && !cpCompraTemAlteracaoParaFornecedor()) {
        return;
    }
    $form.find('[name="Publicado"]').val('0');
    $form.find('[name="Publicado_display"]').val(formatPublicadoCpCompra(0));
    updateCpCompraStatusDestaque({
        Sts: cpCompraStatusDescricaoAtual || $form.find('[name="Sts"]').val() || 'Aberto',
        descricao_compras: cpCompraStatusDescricaoAtual || $form.find('[name="Sts"]').val() || 'Aberto',
        Publicado: 0,
        Localizacao: $form.find('[name="Localizacao"]').val() || 'KidStok'
    });
}

function cpCompraSnapshotKey(prefix, id, fallback) {
    return prefix + ':' + (Number(id || 0) > 0 ? 'id-' + Number(id) : 'tmp-' + String(fallback || ''));
}

function cpCompraNormalizeDate(value) {
    const date = String(value || '').trim();
    return date === '0000-00-00' ? '' : date.slice(0, 10);
}

function cpCompraWorkflowMoney(value) {
    return Math.round((Number(value) || 0) * 100);
}

function updateCpCompraStatusDestaque(row) {
    const status = row.descricao_compras || row.Sts || 'Aberto';
    const localizacao = row.Localizacao || 'KidStok';
    $('#cp-pedido-status-destaque').html(cpPedidoStatusBadge(status, localizacao));
    $('#cp-pedido-publicado-destaque')
        .replaceWith(cpPublicadoBadge(row.Publicado || 0).replace('class="badge dashboard-grid-badge', 'id="cp-pedido-publicado-destaque" class="badge dashboard-grid-badge'));
    $('#cp-pedido-localizacao-destaque')
        .replaceWith(cpLocalizacaoBadge(localizacao).replace('class="badge cp-localizacao-badge', 'id="cp-pedido-localizacao-destaque" class="badge cp-localizacao-badge'));
    $('#cp-pedido-localizacao-form').html(cpLocalizacaoBadge(localizacao, localizacao));
}

function fillCpCompraHeader($form, row) {
    updateCpCompraStatusDestaque(row);
    Object.keys(row).forEach(function (name) {
        if (name === 'items') {
            return;
        }
        const $field = $form.find('[name="' + name + '"]');
        if (!$field.length) {
            return;
        }
        if ($field.hasClass('js-cp-compra-select') && row[name]) {
            const option = new Option(row[name + '_text'] || row[name], row[name], true, true);
            $field.append(option).trigger('change');
            return;
        }
        if ($field.hasClass('cp-header-money-field')) {
            $field.val(formatMoneyInput(row[name] || 0)).trigger('change');
        } else {
            $field.val(row[name]).trigger('change');
        }
        if (name === 'Sts') {
            $form.find('[name="Sts_display"]').val(row.descricao_compras || row[name] || 'Aberto');
        }
        if (name === 'Publicado') {
            $form.find('[name="Publicado_display"]').val(formatPublicadoCpCompra(row[name]));
        }
        if (name === 'Localizacao') {
            $('#cp-pedido-localizacao-form').html(cpLocalizacaoBadge(row[name] || 'KidStok'));
        }
    });
    $form.find('[name="Inclusao_display"]').val(formatDateBr(row.Inclusao || ''));
    $form.find('[name="DataHoraEnvioFornecedor_display"]').val(formatDateTimeBr(row.DataHoraEnvioFornecedor || ''));
    $form.find('[name="DataHoraRespostaFornecedor_display"]').val(formatDateTimeBr(row.DataHoraRespostaFornecedor || ''));
    toggleCpCompraMotivo($form);
    recalcCpCompraMarkupTotal($form);
}

function toggleCpCompraMotivo($form) {
    ocultarPainelRecusa($form, false);
}

function formatPublicadoCpCompra(value) {
    return Number(value || 0) === 1 ? 'Publicado' : 'Não Publicado';
}

function cpPublicadoBadge(value) {
    const publicado = Number(value || 0) === 1;
    const className = publicado ? 'dashboard-publicado-sim' : 'dashboard-publicado-nao';
    return '<span class="badge dashboard-grid-badge ' + className + '">' +
        escapeHtml(formatPublicadoCpCompra(value)) +
        '</span>';
}

function cpPedidoStatusBadge(value, localizacao) {
    const status = String(value || 'Aberto').trim() || 'Aberto';
    const statusKey = status.toLocaleLowerCase();
    let label = status;
    let className = 'badge-status-open';
    if (statusKey === 'aprovado sem fotos' || statusKey === 'aprovado aguardando foto' || statusKey === 'aprovado aguardando foto fornecedor') {
        className = 'badge-status-awaiting-photo';
    } else if (statusKey === 'aprovado') {
        className = 'badge-status-approved';
    } else if (statusKey === 'recusado') {
        className = 'badge-status-rejected';
    }
    return '<span class="badge dashboard-grid-badge ' + className + '">' +
        escapeHtml(label) +
        '</span>';
}

function initCpCompraHeaderMoney($form) {
    $form.find('.cp-header-money-field').each(function () {
        this.value = formatMoneyInput(this.value || 0);
    });

    $form.find('[name="MarkupFranqueadora"], [name="MarkupFranquia"]')
        .off('input.cpHeaderMoney focus.cpHeaderMoney')
        .on('input.cpHeaderMoney', function () {
            this.value = formatMoneyInput(this.value);
            recalcCpCompraMarkupTotal($form);
            applyCpCompraHeaderMarkupsToItens();
        })
        .on('focus.cpHeaderMoney', function () {
            this.select();
        });

    recalcCpCompraMarkupTotal($form);
}

function recalcCpCompraMarkupTotal($form) {
    const total = parseMoneyInput($form.find('[name="MarkupFranqueadora"]').val()) +
        parseMoneyInput($form.find('[name="MarkupFranquia"]').val());
    $form.find('[name="MarkupTotal"]').val(formatMoneyInput(roundCpMoney(total)));
}

function cpCompraHeaderMarkups() {
    const $form = $('#cp-compras-form');
    return {
        franqueadora: parseMoneyInput($form.find('[name="MarkupFranqueadora"]').val()),
        franquia: parseMoneyInput($form.find('[name="MarkupFranquia"]').val()),
        total: parseMoneyInput($form.find('[name="MarkupTotal"]').val())
    };
}

function applyCpCompraHeaderMarkupsToItens() {
    cpCompraItens.forEach(function (item, itemIndex) {
        recalcCpCompraItem(item);
        updateCpCompraNestedDisplays(itemIndex);
    });
    $('#cp-compras-form [name="ValorTotalPedido"]').val(formatMoneyInput(sumCpCompraTotal()));
    updateCpCompraResumoPedido();
}

function collapseCpCompraItens() {
    cpCompraItens.forEach(function (_item, index) {
        cpCompraItensOpen[index] = false;
    });
    renderCpCompraItens();
}

function emptyCpCompraItem(confirmado) {
    return {
        id: 0,
        referencia_fornecedor: '',
        descricao: '',
        composicao: '',
        Categoria: '',
        Categoria_text: '',
        ncm: '',
        entrega: '',
        entrega_anterior: '',
        total_qtde: 0,
        total_produto: 0,
        Foto: 0,
        FotoFornecedor: 0,
        Sts: 1,
        item_confirmado: confirmado === undefined ? false : Boolean(confirmado),
        _pendingTamanhos: [],
        tamanhos: []
    };
}

function emptyCpCompraTamanho() {
    return {
        id: 0,
        tamanho: '',
        entrega: '',
        entrega_anterior: '',
        markup_franquia: 0,
        markup_loja: 0,
        qtde_total: 0,
        valor_total: 0,
        Itens: 0,
        Sts: 1,
        tem_log_preco_iteracao: 0,
        tem_log_qtde_iteracao: 0,
        tem_log_entrega_fornecedor: 0,
        _aberto: false,
        _bulk_selected: false,
        cores: []
    };
}

function emptyCpCompraCor() {
    return {
        id: 0,
        sku: '',
        cor: '',
        Qtde: 0,
        preco_fornecedor: 0,
        preco_proposta: 0,
        valor_total_produto: 0,
        preco_franqueado: 0,
        markup_franquia: 0,
        preco_loja: 0,
        markup_loja: 0,
        markup_total: 0,
        percentual: 0,
        Sts: 1,
        tem_log_preco_iteracao: 0,
        tem_log_qtde_iteracao: 0,
        _aberto: false
    };
}

function cpCompraSemImagemSrc() {
    return '../../assets/img/SemFoto.png';
}

function cpCompraStatusValue(value) {
    return String(value) === '0' ? 0 : 1;
}

function cpCompraStatusBadge(value) {
    const active = cpCompraStatusValue(value) === 1;
    return '<span class="badge cp-status-badge ' + (active ? 'cp-status-badge-active' : 'cp-status-badge-inactive') + '">' +
        (active ? 'Ativo' : 'Inativo') +
        '</span>';
}

function renderCpCompraAlteracaoBadges(temLogPreco, temLogQtde, temLogEntrega) {
    let html = '';
    if (temLogPreco) {
        html += '<span class="badge cp-preco-alterado-badge">Preço alterado</span>';
    }
    if (temLogQtde) {
        html += '<span class="badge cp-preco-alterado-badge">Qtde alterada</span>';
    }
    if (temLogEntrega) {
        html += '<span class="badge cp-entrega-alterada-badge">Entrega alterada</span>';
    }
    return html;
}

function cpCompraItemTemLogPreco(item) {
    return (item.tamanhos || []).some(function (tamanho) {
        return Number(tamanho.tem_log_preco_iteracao || 0) === 1 ||
            (tamanho.cores || []).some(function (cor) {
                return Number(cor.tem_log_preco_iteracao || 0) === 1;
            });
    });
}

function cpCompraItemTemLogEntrega(item) {
    return (item.tamanhos || []).some(function (tamanho) {
        return Number(tamanho.tem_log_entrega_fornecedor || 0) === 1;
    });
}

function mapCpCompraItemFromApi(row) {
    const tamanhos = Array.isArray(row.tamanhos) ? row.tamanhos : [];
    return {
        id: Number(row.id || row.ID || 0),
        referencia_fornecedor: row.referencia_fornecedor || '',
        descricao: row.descricao || '',
        composicao: row.composicao || '',
        Categoria: row.Categoria || '',
        Categoria_text: row.Categoria_text || '',
        ncm: row.ncm || '',
        entrega: row.entrega || '',
        entrega_anterior: row.entrega_anterior || '',
        total_qtde: Number(row.total_qtde || 0),
        total_produto: Number(row.total_produto || 0),
        Foto: Number(row.Foto || 0),
        FotoFornecedor: Number(row.FotoFornecedor || 0),
        Sts: cpCompraStatusValue(row.Sts),
        item_confirmado: true,
        _pendingTamanhos: [],
        tamanhos: tamanhos.map(function (tamanho) {
            return mapCpCompraTamanhoFromApi(tamanho, false);
        })
    };
}

function mapCpCompraTamanhoFromApi(row, aplicarMarkupInicial) {
    return Object.assign(emptyCpCompraTamanho(), {
        id: Number(row.id || row.ID || 0),
        tamanho: row.tamanho || '',
        entrega: row.entrega || '',
        entrega_anterior: row.entrega_anterior || '',
        markup_franquia: Number(row.markup_franquia || 0),
        markup_loja: Number(row.markup_loja || 0),
        qtde_total: Number(row.qtde_total || 0),
        valor_total: Number(row.valor_total || 0),
        Itens: Number(row.Itens || 0),
        Sts: cpCompraStatusValue(row.Sts),
        tem_log_preco_iteracao: Number(row.tem_log_preco_iteracao || 0),
        tem_log_qtde_iteracao: Number(row.tem_log_qtde_iteracao || 0),
        tem_log_entrega_fornecedor: Number(row.tem_log_entrega_fornecedor || 0),
        cores: (row.cores || []).map(function (cor) {
            return Object.assign(emptyCpCompraCor(), {
                id: Number(cor.id || cor.ID || 0),
                sku: cor.sku || '',
                cor: cor.cor || '',
                Qtde: Number(cor.Qtde || 0),
                preco_fornecedor: Number(cor.preco_fornecedor || 0),
                preco_proposta: Number(cor.preco_proposta || 0),
                valor_total_produto: Number(cor.valor_total_produto || 0),
                preco_franqueado: Number(cor.preco_franqueado || 0),
                markup_franquia: Number(cor.markup_franquia || 0),
                preco_loja: Number(cor.preco_loja || 0),
                markup_loja: Number(cor.markup_loja || 0),
                markup_total: Number(cor.markup_total || 0),
                percentual: Number(cor.percentual || 0),
                Sts: cpCompraStatusValue(cor.Sts),
                tem_log_preco_iteracao: Number(cor.tem_log_preco_iteracao || 0),
                tem_log_qtde_iteracao: Number(cor.tem_log_qtde_iteracao || 0),
                _aplicar_markup_inicial: aplicarMarkupInicial === true,
                _preco_franqueado_manual: cpCompraPrecoManualCarregado(cor, 'preco_franqueado'),
                _preco_loja_manual: cpCompraPrecoManualCarregado(cor, 'preco_loja'),
                _qtde_manual: true,
                _initial_qtde: Number(cor.Qtde || 0),
                _loaded_from_api: true
            });
        })
    });
}

function cpCompraPrecoManualCarregado(cor, campo) {
    const precoProposta = Number(cor.preco_proposta || 0);
    const markupTotal = Number(cor.markup_total || 0);
    const markupFranquia = Number(cor.markup_franquia || 0);
    const precoLojaCalculado = roundCpMoney(precoProposta * markupTotal);
    const esperado = campo === 'preco_loja'
        ? precoLojaCalculado
        : (markupFranquia > 0 ? roundCpMoney(precoLojaCalculado / markupFranquia) : 0);
    return Math.abs(roundCpMoney(Number(cor[campo] || 0)) - esperado) >= 0.01;
}

function renderCpCompraItensLegacy() {
    const html = cpCompraItens.map(function (item, index) {
        const collapseId = 'cp-compra-item-collapse-' + index;
        const isOpen = cpCompraItensOpen[index] === true;
        const collapseClass = isOpen ? ' show' : '';
        const collapsedClass = isOpen ? '' : ' collapsed';
        const referencia = item.referencia_fornecedor || 'Item ' + (index + 1);
        const descricao = item.descricao || 'Sem descricao';
        const composicao = item.composicao || 'N/A';
        const dadosTabId = 'cp-item-dados-' + index;
        const gradeTabId = 'cp-item-grade-' + index;
        const fotosTabId = 'cp-item-fotos-' + index;
        const temLogPrecoItem = cpCompraItemTemLogPreco(item);
        const temLogEntregaItem = cpCompraItemTemLogEntrega(item);
        const itemAlteracaoBadges = renderCpCompraAlteracaoBadges(temLogPrecoItem, false, temLogEntregaItem);
        return '<section class="accordion-item card card-slim mb-3 cp-compra-item" data-item-index="' + index + '">' +
            '<div class="accordion-header card-header bg-table-header cp-compra-item-header cursor-pointer' + collapsedClass + '" data-bs-toggle="collapse" data-bs-target="#' + collapseId + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '" aria-controls="' + collapseId + '">' +
            '<div class="d-flex align-items-center cp-compra-item-title">' +
            '<span class="cp-compra-chevron transition-icon" aria-hidden="true"></span>' +
            cpCompraItemThumbHtml(index, item) +
            '<div>' +
            '<span class="fw-bold text-dark">' + escapeHtml(referencia) + '</span>' +
            '<div class="extra-small text-muted">' + escapeHtml(descricao) + '</div>' +
            '<div class="extra-small text-muted">Composição: ' + escapeHtml(composicao) + '</div>' +
            '</div>' +
            '</div>' +
            '<div class="d-flex align-items-center gap-4 cp-compra-item-summary">' +
            cpCompraStatusBadge(item.Sts) +
            '<div class="text-end d-none d-md-block">' +
            '<small class="text-muted d-block extra-small text-uppercase">Tamanhos</small>' +
            '<span>' + Number((item.tamanhos || []).length) + '</span>' +
            '</div>' +
            '<div class="text-end d-none d-md-block">' +
            '<small class="text-muted d-block extra-small text-uppercase">Total do Item</small>' +
            '<span class="fw-bold text-success cp-compra-item-total">R$ ' + escapeHtml(formatMoneyBr(item.total_produto || 0)) + '</span>' +
            '</div>' +
            ((cpCompraReadonly && !itemAlteracaoBadges) ? '' : '<div class="d-flex flex-wrap gap-2 cp-compra-item-actions" onclick="event.stopPropagation();">' +
                itemAlteracaoBadges +
                (cpCompraReadonly ? '' : '<button class="btn btn-sm btn-outline-primary btn-rateio-item" type="button" onclick="ratearCpCompraItem(' + index + ')">Ratear</button>' +
                '<button class="btn btn-sm btn-outline-danger btn-delete btn-icon-only" title="Excluir" aria-label="Excluir" type="button" onclick="removeCpCompraItem(' + index + ')"></button>') +
                '</div>') +
            '</div>' +
            '</div>' +
            '<div id="' + collapseId + '" class="collapse cp-compra-item-collapse' + collapseClass + '" data-item-index="' + index + '">' +
            '<div class="card-body border-top">' +
            '<ul class="nav nav-tabs cp-compra-item-tabs" role="tablist">' +
            '<li class="nav-item" role="presentation"><button class="nav-link" id="' + dadosTabId + '-tab" data-bs-toggle="tab" data-bs-target="#' + dadosTabId + '" type="button" role="tab">Dados</button></li>' +
            '<li class="nav-item" role="presentation"><button class="nav-link active" id="' + gradeTabId + '-tab" data-bs-toggle="tab" data-bs-target="#' + gradeTabId + '" type="button" role="tab">Grade e pre&ccedil;os</button></li>' +
            '<li class="nav-item" role="presentation"><button class="nav-link" id="' + fotosTabId + '-tab" data-bs-toggle="tab" data-bs-target="#' + fotosTabId + '" type="button" role="tab">Fotos</button></li>' +
            '</ul>' +
            '<div class="tab-content cp-compra-item-tab-content">' +
            '<div class="tab-pane fade" id="' + dadosTabId + '" role="tabpanel" aria-labelledby="' + dadosTabId + '-tab">' +
            '<div class="row g-3">' +
            referenceSelectHtml(index, item.referencia_fornecedor, 'col-12 col-lg-5', item.item_confirmado) +
            fieldHtml(index, null, 'descricao', 'Descrição', item.descricao, 'col-12 col-lg-5', 'text', null, true) +
            fieldHtml(index, null, 'entrega', 'Entrega', item.entrega, 'col-12 col-lg-2', 'date') +
            fieldHtml(index, null, 'composicao', 'Composição', item.composicao, 'col-12 col-md-3', 'text', null, true) +
            itemCategoriaSelectHtml(index, item, 'col-12 col-md-3') +
            fieldHtml(index, null, 'ncm', 'NCM', item.ncm, 'col-12 col-md-2', 'text', null, true) +
            fieldHtml(index, null, 'total_qtde', 'Quantidade total', item.total_qtde, 'col-12 col-md-2', 'number', '1', true) +
            fieldHtml(index, null, 'total_produto', 'Total Item', item.total_produto, 'col-12 col-md-2', 'money', null, true) +
            itemStatusSelectHtml(index, item.Sts, 'col-12 col-md-2') +
            confirmCpCompraItemButtonHtml(index, item, 'col-12 col-md-2') +
            '</div>' +
            '</div>' +
            '<div class="tab-pane fade show active" id="' + gradeTabId + '" role="tabpanel" aria-labelledby="' + gradeTabId + '-tab">' +
            (item.item_confirmado
                ? renderCpCompraTamanhosV2(index, item.tamanhos || [])
                : '<div class="text-center text-muted py-3">Confirme o item para inserir os tamanhos.</div>') +
            '</div>' +
            '<div class="tab-pane fade" id="' + fotosTabId + '" role="tabpanel" aria-labelledby="' + fotosTabId + '-tab">' +
            renderCpCompraItemFotosTab(index, item) +
            '</div>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '</section>';
    }).join('');
    $('#cp-compras-itens').html(html || '<div class="text-center text-muted py-3">Nenhum item informado.</div>');
    initCpCompraReferenciaSelects();
    initCpCompraCategoriaSelects();
    initCpCompraNestedFields();
    loadCpCompraItemThumbs();
    updateCpCompraResumoPedido();
}

function renderCpCompraItens() {
    const html = cpCompraItens.map(function (item, index) {
        const collapseId = 'cp-compra-item-collapse-' + index;
        const collapseClass = ' show';
        const referencia = item.referencia_fornecedor || 'Item ' + (index + 1);
        const descricao = item.descricao || 'Novo item';
        const composicao = item.composicao || '';
        const tamanhosAtivos = (item.tamanhos || []).filter(function (tamanho) {
            return String(tamanho.Sts) !== '0';
        }).length;
        const activeTab = cpCompraItemActiveTabs[index] || 'dados';
        const dadosTabId = 'cp-item-dados-' + index;
        const gradeTabId = 'cp-item-grade-' + index;
        const fotosTabId = 'cp-item-fotos-' + index;
        const temLogPrecoItem = cpCompraItemTemLogPreco(item);
        const temLogEntregaItem = cpCompraItemTemLogEntrega(item);
        const itemAlteracaoBadges = renderCpCompraAlteracaoBadges(temLogPrecoItem, false, temLogEntregaItem);

        return '<section class="accordion-item card card-slim mb-3 cp-compra-item" data-item-index="' + index + '">' +
            '<div class="cp-compra-item-header">' +
            '<div class="cp-compra-item-main">' +
            cpCompraItemThumbHtml(index, item) +
            '<div class="cp-compra-item-title">' +
            '<span class="cp-compra-item-kicker">Referencia ' + escapeHtml(referencia) + '</span>' +
            '<strong>' + escapeHtml(descricao) + '</strong>' +
            '<small>' + escapeHtml(composicao || 'Composicao nao informada') + '</small>' +
            '<div class="cp-compra-item-badges">' +
            cpCompraStatusBadge(item.Sts) +
            '<span class="badge cp-item-pill">NCM ' + escapeHtml(item.ncm || '-') + '</span>' +
            '<span class="badge cp-item-pill">' + Number(item.Foto || 0) + ' fotos KidStok</span>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '<div class="cp-compra-item-summary">' +
            '<div class="cp-summary-box"><small>Pe&ccedil;as</small><strong class="cp-compra-item-pecas">' + escapeHtml(cpCompraItemPecas(item).toLocaleString('pt-BR', { maximumFractionDigits: 0 })) + '</strong></div>' +
            '<div class="cp-summary-box"><small>Tamanhos ativos</small><strong>' + tamanhosAtivos + '</strong></div>' +
            '<div class="cp-summary-box"><small>Total do item</small><strong class="cp-compra-item-total">R$ ' + escapeHtml(formatMoneyBr(item.total_produto || 0)) + '</strong></div>' +
            '</div>' +
            '</div>' +
            '<div id="' + collapseId + '" class="collapse cp-compra-item-collapse' + collapseClass + '" data-item-index="' + index + '">' +
            '<div class="cp-compra-item-toolbar">' +
            '<ul class="nav nav-tabs cp-compra-item-tabs" role="tablist">' +
            '<li class="nav-item" role="presentation"><button class="nav-link' + (activeTab === 'dados' ? ' active' : '') + '" id="' + dadosTabId + '-tab" data-bs-toggle="tab" data-bs-target="#' + dadosTabId + '" type="button" role="tab">Dados</button></li>' +
            '<li class="nav-item" role="presentation"><button class="nav-link' + (activeTab === 'grade' ? ' active' : '') + '" id="' + gradeTabId + '-tab" data-bs-toggle="tab" data-bs-target="#' + gradeTabId + '" type="button" role="tab">Grade e pre&ccedil;os</button></li>' +
            '<li class="nav-item" role="presentation"><button class="nav-link' + (activeTab === 'fotos' ? ' active' : '') + '" id="' + fotosTabId + '-tab" data-bs-toggle="tab" data-bs-target="#' + fotosTabId + '" type="button" role="tab">Fotos</button></li>' +
            '</ul>' +
            ((cpCompraReadonly && !itemAlteracaoBadges) ? '' : '<div class="cp-compra-item-actions">' +
                itemAlteracaoBadges +
                (cpCompraReadonly ? '' : '<button class="btn btn-sm btn-outline-primary btn-rateio-item" type="button" onclick="ratearCpCompraItem(' + index + ')">Ratear</button>' +
                '<button class="btn btn-sm btn-outline-danger btn-delete" type="button" onclick="removeCpCompraItem(' + index + ')">Excluir</button>') +
                '</div>') +
            '</div>' +
            '<div class="card-body">' +
            '<div class="tab-content cp-compra-item-tab-content">' +
            '<div class="tab-pane fade' + (activeTab === 'dados' ? ' show active' : '') + '" id="' + dadosTabId + '" role="tabpanel" aria-labelledby="' + dadosTabId + '-tab">' +
            '<div class="row g-3">' +
            referenceSelectHtml(index, item.referencia_fornecedor, 'col-12 col-lg-3', item.item_confirmado) +
            fieldHtml(index, null, 'descricao', 'Descricao', item.descricao, 'col-12 col-lg-4', 'text', null, true) +
            fieldHtml(index, null, 'entrega', 'Entrega', item.entrega, 'col-12 col-lg-3', 'date') +
            itemStatusSelectHtml(index, item.Sts, 'col-12 col-md-2') +
            fieldHtml(index, null, 'composicao', 'Composicao', item.composicao, 'col-12 col-lg-4', 'text', null, true) +
            itemCategoriaSelectHtml(index, item, 'col-12 col-md-3') +
            fieldHtml(index, null, 'ncm', 'NCM', item.ncm, 'col-12 col-md-3', 'text', null, true) +
            fieldHtml(index, null, 'total_produto', 'Total do item', item.total_produto, 'col-12 col-md-3', 'money', null, true) +
            confirmCpCompraItemButtonHtml(index, item, 'col-12 col-md-2') +
            '</div>' +
            '</div>' +
            '<div class="tab-pane fade' + (activeTab === 'grade' ? ' show active' : '') + '" id="' + gradeTabId + '" role="tabpanel" aria-labelledby="' + gradeTabId + '-tab">' +
            (item.item_confirmado
                ? renderCpCompraTamanhosV2(index, item.tamanhos || [])
                : '<div class="text-center text-muted py-3">Confirme o item para inserir os tamanhos.</div>') +
            '</div>' +
            '<div class="tab-pane fade' + (activeTab === 'fotos' ? ' show active' : '') + '" id="' + fotosTabId + '" role="tabpanel" aria-labelledby="' + fotosTabId + '-tab">' +
            renderCpCompraItemFotosTab(index, item) +
            '</div>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '</section>';
    }).join('');

    $('#cp-compras-itens').html(html || '<div class="text-center text-muted py-3">Nenhum item informado.</div>');
    initCpCompraReferenciaSelects();
    initCpCompraCategoriaSelects();
    initCpCompraNestedFields();
    loadCpCompraItemThumbs();
}

function renderCpCompraTamanhosV2(itemIndex, tamanhos) {
    if (!tamanhos.length) {
        return '<div class="cp-compra-empty-nested">Nenhum tamanho informado.</div>';
    }
    const item = cpCompraItens[itemIndex] || { tamanhos: tamanhos };
    return renderCpCompraBulkToolbar(itemIndex, item) +
        '<div class="accordion cp-compra-tamanhos-accordion" id="cp-tamanhos-' + itemIndex + '">' +
        tamanhos.map(function (tamanho, tamanhoIndex) {
            const collapseId = 'cp-tamanho-collapse-' + itemIndex + '-' + tamanhoIndex;
            const aberto = tamanho._aberto !== false;
            const tamanhoInativo = String(tamanho.Sts) === '0';
            const medias = cpCompraTamanhoMedias(tamanho);
            const temLogPreco = Number(tamanho.tem_log_preco_iteracao || 0) === 1 ||
                (tamanho.cores || []).some(function (cor) { return Number(cor.tem_log_preco_iteracao || 0) === 1; });
            const temLogQtde = Number(tamanho.tem_log_qtde_iteracao || 0) === 1 ||
                (tamanho.cores || []).some(function (cor) { return Number(cor.tem_log_qtde_iteracao || 0) === 1; });
            return '<section class="accordion-item cp-compra-tamanho" data-item-index="' + itemIndex + '" data-size-index="' + tamanhoIndex + '">' +
                '<div class="accordion-header cp-compra-tamanho-header' + ((temLogPreco || temLogQtde) ? ' cp-preco-alterado-header' : '') + (aberto ? '' : ' collapsed') + '" data-bs-toggle="collapse" data-bs-target="#' + collapseId + '" aria-expanded="' + (aberto ? 'true' : 'false') + '">' +
                '<div class="cp-compra-tamanho-title">' +
                '<strong>' + escapeHtml(tamanho.tamanho || (tamanhoIndex + 1)) + '</strong>' + renderCpCompraAlteracaoBadges(temLogPreco, temLogQtde) +
                '</div>' +
                '<div class="cp-compra-tamanho-summary cp-compra-tamanho-summary-v2">' +
                '<div class="cp-compra-summary-metric cp-compra-summary-metric-input cp-compra-summary-metric-quantity" onclick="event.stopPropagation();"><small>Quantidade total</small>' +
                '<input class="form-control form-control-sm cp-compra-tamanho-field cp-tamanho-summary-qtde cp-tamanho-summary-input" type="number" min="0" step="1" inputmode="numeric"' +
                ((tamanhoInativo || cpCompraReadonly) ? ' readonly' : '') +
                ' value="' + escapeAttr(tamanho.qtde_total || 0) + '" ' + cpNestedDataAttrs(itemIndex, tamanhoIndex, null, 'qtde_total') + '></div>' +
                cpCompraMediaMetricHtml('Fornecedor medio', medias.preco_fornecedor, medias.diff.preco_fornecedor, 'cp-tamanho-summary-preco-fornecedor') +
                cpCompraMediaMetricHtml('Proposto medio', medias.preco_proposta, medias.diff.preco_proposta, 'cp-tamanho-summary-preco-proposta') +
                cpCompraMediaMetricHtml('Franqueado medio', medias.preco_franqueado, medias.diff.preco_franqueado, 'cp-tamanho-summary-preco-franqueado') +
                cpCompraMediaMetricHtml('Loja medio', medias.preco_loja, medias.diff.preco_loja, 'cp-tamanho-summary-preco-loja') +
                '<div class="cp-compra-summary-metric"><small>Valor total</small><span class="fw-bold text-success cp-tamanho-summary-total">R$ ' + escapeHtml(formatMoneyBr(tamanho.valor_total || 0)) + '</span></div>' +
                '</div>' +
                '<div class="d-flex gap-2 align-items-center cp-compra-tamanho-actions" onclick="event.stopPropagation();">' +
                (item._bulk_edit_open ? '<label class="cp-bulk-destino"><input class="cp-bulk-destino-field" type="checkbox" onchange="toggleCpCompraBulkDestino(' + itemIndex + ', ' + tamanhoIndex + ', this.checked)"' + (tamanho._bulk_selected ? ' checked' : '') + (cpCompraReadonly ? ' disabled' : '') + '><span>Destino</span></label>' : '') +
                cpCompraTamanhoStatus(itemIndex, tamanhoIndex, tamanho.Sts, 'cp-tamanho-status-action') +
                ((cpCompraReadonly || tamanhoInativo) ? '' :
                    '<button class="btn btn-sm btn-outline-danger btn-delete btn-icon-only" type="button" title="Excluir tamanho" aria-label="Excluir tamanho" onclick="removeCpCompraTamanho(' + itemIndex + ', ' + tamanhoIndex + ')"></button>') +
                '</div></div>' +
                '<div id="' + collapseId + '" class="accordion-collapse collapse cp-compra-tamanho-collapse' + (aberto ? ' show' : '') + '" data-item-index="' + itemIndex + '" data-size-index="' + tamanhoIndex + '">' +
                '<div class="accordion-body">' +
                cpCompraTamanhoInput(itemIndex, tamanhoIndex, 'tamanho', 'Tamanho', tamanho.tamanho, '', 'hidden', true) +
                cpCompraTamanhoInput(itemIndex, tamanhoIndex, 'valor_total', 'Total do tamanho', tamanho.valor_total, '', 'hidden', true) +
                renderCpCompraCores(itemIndex, tamanhoIndex, tamanho.cores || [], tamanhoInativo) +
                '</div></div></section>';
        }).join('') + '</div>';
}

function cpCompraMediaMetricHtml(label, value, different, className) {
    return '<div class="cp-compra-summary-metric"><small>' + label + '</small><span class="' + className + (different ? ' cp-preco-medio-diferente' : '') + '">R$ ' + escapeHtml(formatMoneyBr(value || 0)) + '</span></div>';
}

function cpCompraTamanhoMedias(tamanho) {
    const campos = ['preco_fornecedor', 'preco_proposta', 'preco_franqueado', 'preco_loja'];
    const result = { diff: {} };
    const cores = (tamanho.cores || []).filter(function (cor) {
        return String(cor.Sts) !== '0';
    });
    campos.forEach(function (campo) {
        let soma = 0;
        let qtdeTotal = 0;
        const valores = [];
        cores.forEach(function (cor) {
            const qtde = Math.max(0, parseInt(Number(cor.Qtde || 0), 10) || 0);
            const preco = roundCpMoney(cor[campo] || 0);
            if (qtde > 0) {
                soma += preco * qtde;
                qtdeTotal += qtde;
            }
            valores.push(preco);
        });
        result[campo] = qtdeTotal > 0 ? roundCpMoney(soma / qtdeTotal) : 0;
        result.diff[campo] = cpCompraValoresDiferentes(valores);
    });
    return result;
}

function cpCompraValoresDiferentes(values) {
    const rounded = values
        .map(function (value) { return Math.round((Number(value) || 0) * 100); })
        .filter(function (value, index, list) { return list.indexOf(value) === index; });
    return rounded.length > 1;
}

function renderCpCompraBulkToolbar(itemIndex, item) {
    if (cpCompraReadonly) {
        return '';
    }
    const open = item._bulk_edit_open === true;
    const tamanhosAtivos = (item.tamanhos || []).filter(function (tamanho) {
        return String(tamanho.Sts) !== '0';
    });
    const todosSelecionados = tamanhosAtivos.length > 0 && tamanhosAtivos.every(function (tamanho) {
        return tamanho._bulk_selected === true;
    });
    const bulkSelectLabel = todosSelecionados ? 'Desmarcar todos' : 'Selecionar todos';
    return '<div class="cp-bulk-toolbar mb-3">' +
        '<div class="d-flex flex-wrap gap-2 justify-content-between align-items-center">' +
        '<button class="btn btn-sm btn-outline-primary btn-bulk-edit" type="button" onclick="toggleCpCompraBulkEdit(' + itemIndex + ')">Editar em Massa</button>' +
        (open ? '<div class="d-flex flex-wrap gap-2 cp-bulk-actions">' +
            '<button class="btn btn-sm btn-outline-secondary btn-bulk-select" type="button" onclick="selecionarTodosCpCompraBulk(' + itemIndex + ')">' + bulkSelectLabel + '</button>' +
            '<button class="btn btn-sm btn-orange btn-bulk-apply" type="button" onclick="aplicarCpCompraBulk(' + itemIndex + ')">Aplicar aos selecionados</button>' +
            '</div>' : '') +
        '</div>' +
        (open ? '<div class="row g-2 mt-2">' +
            '<div class="col-12 col-md-2"><label class="form-label">Quantidade total</label><input class="form-control cp-bulk-qtde" type="number" min="0" step="1" inputmode="numeric" data-item-index="' + itemIndex + '"></div>' +
            '<div class="col-12 col-md-4"><label class="form-label">Pre&ccedil;o proposto</label><div class="input-group cp-money-input-group"><span class="input-group-text">R$</span><input class="form-control cp-money-field text-end cp-bulk-preco" type="text" inputmode="numeric" data-item-index="' + itemIndex + '"><button class="btn btn-orange btn-sync" type="button" onclick="calcularAplicarCpCompraBulk(' + itemIndex + ')" title="Calcular Franqueado e Loja pelos markups do pedido e aplicar aos destinos selecionados">Calcular e aplicar</button></div></div>' +
            '<div class="col-12 col-md-3"><label class="form-label">Franqueado</label><div class="input-group cp-money-input-group"><span class="input-group-text">R$</span><input class="form-control cp-money-field text-end cp-bulk-franqueado" type="text" inputmode="numeric" data-item-index="' + itemIndex + '"></div></div>' +
            '<div class="col-12 col-md-3"><label class="form-label">Loja</label><div class="input-group cp-money-input-group"><span class="input-group-text">R$</span><input class="form-control cp-money-field text-end cp-bulk-loja" type="text" inputmode="numeric" data-item-index="' + itemIndex + '"></div></div>' +
            '</div>' : '') +
        '</div>';
}

function renderCpCompraTamanhos(itemIndex, tamanhos) {
    if (!tamanhos.length) {
        return '<div class="cp-compra-empty-nested">Nenhum tamanho informado.</div>';
    }
    const item = cpCompraItens[itemIndex] || { tamanhos: tamanhos };
    return '<div class="accordion cp-compra-tamanhos-accordion" id="cp-tamanhos-' + itemIndex + '">' +
        tamanhos.map(function (tamanho, tamanhoIndex) {
            const collapseId = 'cp-tamanho-collapse-' + itemIndex + '-' + tamanhoIndex;
            const aberto = tamanho._aberto !== false;
            const rateio = cpCompraTamanhoPercentualTotal(tamanho);
            const rateioModo = cpCompraItemRateioModo(item);
            const tamanhoInativo = String(tamanho.Sts) === '0';
            const rateioClass = tamanhoInativo ? 'text-muted' : (roundCpPercent(rateio) === 100 ? 'text-success' : 'text-danger');
            const totalCores = Number((tamanho.cores || []).length);
            const temLogPreco = Number(tamanho.tem_log_preco_iteracao || 0) === 1 ||
                (tamanho.cores || []).some(function (cor) { return Number(cor.tem_log_preco_iteracao || 0) === 1; });
            const temLogQtde = Number(tamanho.tem_log_qtde_iteracao || 0) === 1 ||
                (tamanho.cores || []).some(function (cor) { return Number(cor.tem_log_qtde_iteracao || 0) === 1; });
            return '<section class="accordion-item cp-compra-tamanho" data-item-index="' + itemIndex + '" data-size-index="' + tamanhoIndex + '">' +
                '<div class="accordion-header cp-compra-tamanho-header' + ((temLogPreco || temLogQtde) ? ' cp-preco-alterado-header' : '') + (aberto ? '' : ' collapsed') + '" data-bs-toggle="collapse" data-bs-target="#' + collapseId + '" aria-expanded="' + (aberto ? 'true' : 'false') + '">' +
                '<div class="cp-compra-tamanho-title"><strong>Tamanho ' + escapeHtml(tamanho.tamanho || (tamanhoIndex + 1)) + '</strong>' + renderCpCompraAlteracaoBadges(temLogPreco, temLogQtde) + '</div>' +
                '<div class="cp-compra-tamanho-summary">' +
                '<div class="cp-compra-summary-metric"><small>Quantidade</small><span class="cp-tamanho-summary-qtde">' + escapeHtml(tamanho.qtde_total || 0) + '</span></div>' +
                '<div class="cp-compra-summary-metric"><small>Cores</small><span class="cp-tamanho-summary-cores">' + totalCores + '</span></div>' +
                '<div class="cp-compra-summary-metric"><small>Rateio</small><span class="cp-tamanho-summary-rateio ' + rateioClass + '">' + escapeHtml(rateioModo) + '</span></div>' +
                '<div class="cp-compra-summary-metric"><small>Total</small><span class="fw-bold text-success cp-tamanho-summary-total">R$ ' + escapeHtml(formatMoneyBr(tamanho.valor_total || 0)) + '</span></div>' +
                '</div>' +
                '<div class="d-flex gap-2 align-items-center cp-compra-tamanho-actions" onclick="event.stopPropagation();">' +
                cpCompraTamanhoStatus(itemIndex, tamanhoIndex, tamanho.Sts, 'cp-tamanho-status-action') +
                ((cpCompraReadonly || tamanhoInativo) ? '' :
                    '<button class="btn btn-sm btn-outline-danger btn-delete btn-icon-only" type="button" title="Excluir tamanho" aria-label="Excluir tamanho" onclick="removeCpCompraTamanho(' + itemIndex + ', ' + tamanhoIndex + ')"></button>') +
                '</div></div>' +
                '<div id="' + collapseId + '" class="accordion-collapse collapse cp-compra-tamanho-collapse' + (aberto ? ' show' : '') + '" data-item-index="' + itemIndex + '" data-size-index="' + tamanhoIndex + '">' +
                '<div class="accordion-body">' +
                '<div class="row g-3 mb-3">' +
                cpCompraTamanhoInput(itemIndex, tamanhoIndex, 'tamanho', 'Tamanho', tamanho.tamanho, 'col-12 col-md-2', 'text', true) +
                cpCompraTamanhoInput(itemIndex, tamanhoIndex, 'qtde_total', 'Quantidade total', tamanho.qtde_total, 'col-12 col-md-2', 'number', tamanhoInativo) +
                cpCompraTamanhoInput(itemIndex, tamanhoIndex, 'valor_total', 'Total do tamanho', tamanho.valor_total, 'col-12 col-md-2', 'money', true) +
                '<div class="col-12 col-md-2"><label class="form-label">Rateio</label><input class="form-control ' + rateioClass + ' fw-bold cp-tamanho-rateio-total" value="' + escapeAttr(rateioModo) + '" readonly></div>' +
                cpCompraPrecoPropostoMedioHtml(itemIndex, tamanhoIndex, tamanhoInativo) +
                '</div>' +
                renderCpCompraCores(itemIndex, tamanhoIndex, tamanho.cores || [], tamanhoInativo) +
                '</div></div></section>';
        }).join('') + '</div>';
}

function cpCompraPrecoPropostoMedioHtml(itemIndex, tamanhoIndex, readonly) {
    const disabled = (readonly || cpCompraReadonly) ? ' disabled' : '';
    const readonlyAttr = (readonly || cpCompraReadonly) ? ' readonly' : '';
    return '<div class="col-12 col-md-3">' +
        '<label class="form-label">Preço proposto médio</label>' +
        '<div class="input-group cp-money-input-group">' +
        '<span class="input-group-text">R$</span>' +
        '<input class="form-control cp-money-field text-end cp-preco-proposto-medio" type="text" inputmode="numeric" value="0,00"' + readonlyAttr +
        ' data-item-index="' + itemIndex + '" data-size-index="' + tamanhoIndex + '">' +
        '<button class="btn btn-outline-primary btn-aplicar-preco-proposto" type="button"' + disabled +
        ' onclick="aplicarCpCompraPrecoPropostoMedio(' + itemIndex + ', ' + tamanhoIndex + ')">Aplicar</button>' +
        '</div>' +
        '</div>';
}

function renderCpCompraCores(itemIndex, tamanhoIndex, cores, tamanhoInativo) {
    if (!cores.length) {
        return '<div class="cp-compra-empty-nested">Nenhuma cor informada para este tamanho.</div>';
    }
    return '<div class="table-responsive cp-compra-cores-grid">' +
        '<table class="table table-sm table-striped align-middle mb-0 cp-compra-cores-table">' +
        '<thead><tr>' +
        '<th>Cor e SKU</th>' +
        '<th class="text-end" style="width: 120px;">Quantidade</th>' +
        '<th class="text-end" style="width: 170px;">Pre&ccedil;o proposto</th>' +
        '<th class="text-end">Fornecedor</th>' +
        '<th class="text-end">Franqueado</th>' +
        '<th class="text-end">Loja</th>' +
        '<th class="text-end">Total da cor</th>' +
        '<th class="text-end" style="width: 210px;">A&ccedil;&otilde;es</th>' +
        '</tr></thead><tbody>' +
        cores.map(function (cor, corIndex) {
        const temLogPreco = Number(cor.tem_log_preco_iteracao || 0) === 1;
        const temLogQtde = Number(cor.tem_log_qtde_iteracao || 0) === 1;
        const corInativa = String(cor.Sts) === '0';
        const readonlyCor = tamanhoInativo || corInativa || cpCompraReadonly;
        const rowClass = (temLogPreco || temLogQtde) ? ' class="cp-compra-cor cp-preco-alterado-header"' : ' class="cp-compra-cor"';
        return '<tr' + rowClass + ' data-item-index="' + itemIndex + '" data-size-index="' + tamanhoIndex + '" data-color-index="' + corIndex + '">' +
            '<td data-label="Cor e SKU"><span class="fw-semibold">' + escapeHtml(cor.cor || 'Cor ' + (corIndex + 1)) + '</span>' +
            '<small class="d-block text-muted">' + escapeHtml(cor.sku || '-') + '</small>' +
            renderCpCompraAlteracaoBadges(temLogPreco, temLogQtde) + '</td>' +
            '<td data-label="Quantidade">' + cpCompraCorInput(itemIndex, tamanhoIndex, corIndex, 'Qtde', 'Quantidade', cor.Qtde, '', 'number', readonlyCor) + '</td>' +
            '<td data-label="Pre&ccedil;o proposto">' + cpCompraCorInput(itemIndex, tamanhoIndex, corIndex, 'preco_proposta', 'Pre&ccedil;o proposto', cor.preco_proposta, '', 'money', readonlyCor) + '</td>' +
            '<td data-label="Fornecedor" class="text-end"><span class="cp-cor-summary-preco-fornecedor">R$ ' + escapeHtml(formatMoneyBr(cor.preco_fornecedor || 0)) + '</span></td>' +
            '<td data-label="Franqueado">' + cpCompraCorInput(itemIndex, tamanhoIndex, corIndex, 'preco_franqueado', 'Franqueado', cor.preco_franqueado, '', 'money', readonlyCor) + '</td>' +
            '<td data-label="Loja">' + cpCompraCorInput(itemIndex, tamanhoIndex, corIndex, 'preco_loja', 'Loja', cor.preco_loja, '', 'money', readonlyCor) + '</td>' +
            '<td data-label="Total da cor" class="text-end"><span class="fw-bold text-success cp-cor-summary-total">R$ ' + escapeHtml(formatMoneyBr(cor.valor_total_produto || 0)) + '</span></td>' +
            '<td data-label="Ações" class="text-end"><div class="d-flex gap-2 justify-content-end cp-compra-cor-actions">' +
            cpCompraCorStatusGrid(itemIndex, tamanhoIndex, corIndex, cor.Sts) +
            '<button class="btn btn-sm btn-outline-secondary btn-price-log btn-icon-only" type="button" title="Visualizar alteracao de precos" aria-label="Visualizar alteracao de precos" onclick="openCpCompraCorLog(' + itemIndex + ', ' + tamanhoIndex + ', ' + corIndex + ')"></button>' +
            ((cpCompraReadonly || tamanhoInativo) ? '' : '<button class="btn btn-sm btn-outline-danger btn-delete btn-icon-only" type="button" title="Excluir cor" aria-label="Excluir cor" onclick="removeCpCompraCor(' + itemIndex + ', ' + tamanhoIndex + ', ' + corIndex + ')"></button>') +
            '</div></td></tr>';
    }).join('') + '</tbody></table></div>';
}

function cpCompraTamanhoInput(itemIndex, tamanhoIndex, name, label, value, colClass, type, readonly) {
    return cpCompraNestedInput('tamanho', itemIndex, tamanhoIndex, null, name, label, value, colClass, type, readonly);
}

function cpCompraCorInput(itemIndex, tamanhoIndex, corIndex, name, label, value, colClass, type, readonly) {
    return cpCompraNestedInput('cor', itemIndex, tamanhoIndex, corIndex, name, label, value, colClass, type, readonly);
}

function cpCompraNestedInput(level, itemIndex, tamanhoIndex, corIndex, name, label, value, colClass, type, readonly) {
    const isMoney = type === 'money';
    const isPercent = type === 'percent';
    const inputType = isMoney || isPercent ? 'text' : (type || 'text');
    const displayValue = isMoney ? formatMoneyInput(value || 0) : (isPercent ? formatPercentInput(value || 0) : escapeAttr(value || ''));
    const readonlyAttr = (readonly || cpCompraReadonly) ? ' readonly' : '';
    const inputMode = (isMoney || isPercent || inputType === 'number') ? ' inputmode="decimal"' : '';
    const destaqueClass = level === 'cor' && (name === 'Qtde' || name === 'preco_proposta' || name === 'preco_franqueado' || name === 'preco_loja') ? ' cp-compra-campo-destaque' : '';
    const className = 'form-control cp-compra-' + level + '-field' + (isMoney ? ' cp-money-field text-end' : '') + (isPercent ? ' cp-percentual-field text-end' : '') + destaqueClass;
    const attrs = cpNestedDataAttrs(itemIndex, tamanhoIndex, corIndex, name);
    const input = '<input class="' + className + '" type="' + inputType + '"' + inputMode + readonlyAttr + ' value="' + displayValue + '" ' + attrs + '>';
    if (!colClass) {
        return isMoney ? moneyInputGroup(input, true) : input;
    }
    return '<div class="' + colClass + '"><label class="form-label">' + label + '</label>' + (isMoney ? moneyInputGroup(input, false) : input) + '</div>';
}

function cpCompraTamanhoStatus(itemIndex, tamanhoIndex, value, colClass) {
    const disabled = cpCompraReadonly ? ' disabled' : '';
    return '<div class="' + colClass + '">' +
        cpCompraStatusToggleHtml('cp-compra-tamanho-field', cpNestedDataAttrs(itemIndex, tamanhoIndex, null, 'Sts'), value, disabled, 'toggleCpCompraNestedStatus(this)') +
        '</div>';
}

function cpCompraCorStatus(itemIndex, tamanhoIndex, corIndex, value, colClass, readonly) {
    const disabled = (readonly || cpCompraReadonly) ? ' disabled' : '';
    return '<div class="' + colClass + '">' +
        cpCompraStatusToggleHtml('cp-compra-cor-field', cpNestedDataAttrs(itemIndex, tamanhoIndex, corIndex, 'Sts'), value, disabled, 'toggleCpCompraNestedStatus(this)') +
        '</div>';
}

function cpCompraCorStatusGrid(itemIndex, tamanhoIndex, corIndex, value) {
    const disabled = cpCompraReadonly ? ' disabled' : '';
    return cpCompraStatusToggleHtml('cp-compra-cor-field', cpNestedDataAttrs(itemIndex, tamanhoIndex, corIndex, 'Sts'), value, disabled, 'toggleCpCompraNestedStatus(this)');
}

function cpCompraStatusToggleHtml(hiddenClass, attrs, value, disabled, changeHandler) {
    const statusValue = String(value) === '0' ? 0 : 1;
    return '<label class="cp-status-toggle' + (statusValue === 1 ? ' is-active' : '') + '">' +
        '<input type="hidden" class="' + hiddenClass + ' cp-status-toggle-value" value="' + statusValue + '" ' + attrs + '>' +
        '<input class="cp-status-toggle-input" type="checkbox"' + (statusValue === 1 ? ' checked' : '') + disabled + ' onchange="' + changeHandler + '">' +
        '<span class="cp-status-toggle-control" aria-hidden="true"></span>' +
        '<span class="cp-status-toggle-text">' + (statusValue === 1 ? 'Ativo' : 'Inativo') + '</span>' +
        '</label>';
}

function toggleCpCompraNestedStatus(input) {
    const $input = $(input);
    const active = $input.is(':checked');
    const $toggle = $input.closest('.cp-status-toggle');
    const $value = $toggle.find('.cp-status-toggle-value');
    $value.val(active ? '1' : '0');
    updateCpCompraStatusToggleVisual($toggle, active ? 1 : 0);
    updateCpCompraNestedField($value);
}

function updateCpCompraStatusToggleVisual($toggle, value) {
    const active = String(value) !== '0';
    $toggle.toggleClass('is-active', active);
    $toggle.find('.cp-status-toggle-input').prop('checked', active);
    $toggle.find('.cp-status-toggle-text').text(active ? 'Ativo' : 'Inativo');
}

function cpNestedDataAttrs(itemIndex, tamanhoIndex, corIndex, name) {
    return 'data-item-index="' + itemIndex + '" data-size-index="' + tamanhoIndex + '"' +
        (corIndex === null ? '' : ' data-color-index="' + corIndex + '"') +
        ' data-field="' + name + '"';
}

function fieldHtml(itemIndex, detailIndex, name, label, value, colClass, type, step, readonly) {
    const isMoney = type === 'money';
    const attr = cpDataAttrs(itemIndex, detailIndex, name);
    const inputType = isMoney ? 'text' : (type || 'text');
    const stepAttr = step ? ' step="' + step + '"' : '';
    const readonlyAttr = (readonly || cpCompraReadonly) ? ' readonly' : '';
    const inputModeAttr = inputType === 'number' || isMoney ? ' inputmode="numeric"' : '';
    const className = 'form-control cp-compra-field' + (isMoney ? ' cp-money-field text-end' : '');
    const displayValue = isMoney ? formatMoneyInput(value || 0) : escapeAttr(value || '');
    const input = '<input class="' + className + '" type="' + inputType + '"' + stepAttr + inputModeAttr + readonlyAttr + ' value="' + displayValue + '" ' + attr + '>';
    return '<div class="' + colClass + '"><label class="form-label">' + label + '</label>' + (isMoney ? moneyInputGroup(input, false) : input) + '</div>';
}

function referenceSelectHtml(itemIndex, value, colClass, readonly) {
    const selected = value ? '<option value="' + escapeAttr(value) + '" selected>' + escapeHtml(value) + '</option>' : '';
    const disabledAttr = (readonly || cpCompraReadonly) ? ' disabled' : '';
    return '<div class="' + colClass + '">' +
        '<label class="form-label">Referência</label>' +
        '<select class="form-select cp-compra-field cp-compra-referencia-select" data-item-index="' + itemIndex + '" data-field="referencia_fornecedor"' + disabledAttr + '>' +
        selected +
        '</select>' +
        '</div>';
}

function itemCategoriaSelectHtml(itemIndex, item, colClass) {
    const value = item.Categoria || '';
    const text = item.Categoria_text || value;
    const selected = value ? '<option value="' + escapeAttr(value) + '" selected>' + escapeHtml(text) + '</option>' : '';
    const disabledAttr = cpCompraReadonly ? ' disabled' : '';
    return '<div class="' + colClass + '">' +
        '<label class="form-label">Categoria</label>' +
        '<select class="form-select cp-compra-field cp-compra-categoria-select" data-item-index="' + itemIndex + '" data-field="Categoria"' + disabledAttr + '>' +
        selected +
        '</select>' +
        '</div>';
}

function initCpCompraReferenciaSelects() {
    if (cpCompraReadonly) {
        return;
    }

    $('.cp-compra-referencia-select').each(function () {
        const $select = $(this);
        if ($select.data('select2')) {
            return;
        }
        $select.select2({
            width: '100%',
            placeholder: 'Digite a referência',
            allowClear: true,
            ajax: {
                url: window.cpComprasFormConfig.api,
                dataType: 'json',
                delay: 250,
                data: params => ({
                    action: 'options',
                    type: 'referencias',
                    fornecedor_id: $('#cp-compras-form [name="Fornecedor_id"]').val() || '',
                    q: params.term || ''
                }),
                processResults: function (response) {
                    const itemIndex = Number($select.data('item-index'));
                    const used = cpCompraReferenciasUsadas(itemIndex);
                    return {
                        results: (response.results || []).filter(function (row) {
                            return !used.includes(String(row.id || ''));
                        })
                    };
                }
            }
        });
    });

    $('.cp-compra-referencia-select').off('select2:opening.cpReferencia').on('select2:opening.cpReferencia', function (event) {
        if (!$('#cp-compras-form [name="Fornecedor_id"]').val()) {
            event.preventDefault();
            appAlert('Informe o fornecedor antes de pesquisar referências.', 'warning');
        }
    });

    $('.cp-compra-referencia-select').off('select2:select.cpReferencia').on('select2:select.cpReferencia', function (event) {
        const itemIndex = Number($(this).data('item-index'));
        const codigoReferencia = event.params.data.id;
        if (cpCompraReferenciaDuplicada(codigoReferencia, itemIndex)) {
            $(this).val(null).trigger('change');
            appAlert('A referência ' + codigoReferencia + ' já foi incluída neste pedido.', 'warning');
            return;
        }
        loadCpCompraReferenciaItem(itemIndex, codigoReferencia);
    });
}

function initCpCompraCategoriaSelects() {
    if (cpCompraReadonly) {
        return;
    }

    $('.cp-compra-categoria-select').each(function () {
        const $select = $(this);
        if ($select.data('select2')) {
            return;
        }
        $select.select2({
            width: '100%',
            placeholder: 'Digite para pesquisar',
            allowClear: true,
            ajax: {
                url: window.cpComprasFormConfig.api,
                dataType: 'json',
                delay: 250,
                data: params => ({ action: 'options', type: 'categorias', q: params.term || '' }),
                processResults: response => ({ results: response.results || [] })
            }
        });
    });

    $('.cp-compra-categoria-select')
        .off('select2:select.cpCategoria select2:clear.cpCategoria')
        .on('select2:select.cpCategoria select2:clear.cpCategoria', function (event) {
            const itemIndex = Number($(this).data('item-index'));
            if (!cpCompraItens[itemIndex]) {
                return;
            }
            cpCompraItens[itemIndex].Categoria = $(this).val() || '';
            cpCompraItens[itemIndex].Categoria_text = event.type === 'select2:select' && event.params?.data?.text ? event.params.data.text : '';
        });
}

function cpCompraReferenciasUsadas(ignoreIndex) {
    return cpCompraItens
        .map(function (item, index) {
            return Number(ignoreIndex) === index ? '' : String(item.referencia_fornecedor || '').trim();
        })
        .filter(Boolean);
}

function cpCompraReferenciaDuplicada(referencia, ignoreIndex) {
    return cpCompraReferenciasUsadas(ignoreIndex).includes(String(referencia || '').trim());
}

function initCpCompraNestedFields() {
    $('.cp-compra-field[data-field="entrega"]')
        .off('change.cpItemEntrega input.cpItemEntrega')
        .on('change.cpItemEntrega input.cpItemEntrega', function () {
            updateCpCompraItemEntrega($(this));
        });

    $('.cp-compra-field[data-field="Sts"]')
        .off('change.cpItemStatus')
        .on('change.cpItemStatus', function () {
            updateCpCompraItemStatus($(this));
        });

    $('.cp-compra-tamanho-field, .cp-compra-cor-field')
        .off('input.cpNested change.cpNested')
        .on('input.cpNested change.cpNested', function () {
            const $field = $(this);
            updateCpCompraNestedField($field);
        })
        .off('focus.cpNested')
        .on('focus.cpNested', function () {
            if (this.type !== 'date') {
                this.select();
            }
            if ($(this).data('field') === 'qtde_total') {
                expandirCpCompraCoresDoTamanho(this);
            }
        });

    $('.cp-percentual-field')
        .off('input.cpPercentual')
        .on('input.cpPercentual', function () {
            updateCpCompraNestedField($(this));
        })
        .off('blur.cpPercentual')
        .on('blur.cpPercentual', function () {
            this.value = formatPercentInput(parsePercentInput(this.value));
        });

    $('.cp-money-field')
        .off('input.cpMoney')
        .on('input.cpMoney', function () {
            this.value = formatMoneyInput(this.value);
            if ($(this).hasClass('cp-compra-cor-field')) {
                updateCpCompraNestedField($(this));
            }
        })
        .off('click.cpMoneySelect')
        .on('click.cpMoneySelect', function () {
            this.select();
        });
}

function expandirCpCompraCoresDoTamanho(field) {
    const $tamanho = $(field).closest('.cp-compra-tamanho');
    const itemIndex = Number($tamanho.data('item-index'));
    const tamanhoIndex = Number($tamanho.data('size-index'));
    const collapse = $tamanho.find('.cp-compra-tamanho-collapse').get(0);
    if (cpCompraItens[itemIndex]?.tamanhos?.[tamanhoIndex]) {
        cpCompraItens[itemIndex].tamanhos[tamanhoIndex]._aberto = true;
    }
    if (!collapse) {
        return;
    }
    const abrir = function () {
        bootstrap.Collapse.getOrCreateInstance(collapse, { toggle: false }).show();
    };
    abrir();
    setTimeout(abrir, 0);
}

function updateCpCompraItemStatus($field) {
    const itemIndex = Number($field.data('item-index'));
    const item = cpCompraItens[itemIndex];
    if (!item) {
        return;
    }
    const status = normalizeCpCompraValue('Sts', $field.val()) === 0 ? 0 : 1;
    item.Sts = status;
    (item.tamanhos || []).forEach(function (tamanho) {
        tamanho.Sts = status;
        (tamanho.cores || []).forEach(function (cor) {
            cor.Sts = status;
        });
    });
    recalcCpCompraItem(item);
    cpCompraItensOpen[itemIndex] = true;
    renderCpCompraItens();
    recalcCpCompraTotal();
}

function updateCpCompraItemEntrega($field) {
    const itemIndex = Number($field.data('item-index'));
    const item = cpCompraItens[itemIndex];
    if (!item) {
        return;
    }

    const entrega = String($field.val() || '');
    item.entrega = entrega;
    cascadeCpCompraItemEntrega(item, entrega);
    updateCpCompraNestedDisplays(itemIndex);
    updateCpCompraWorkflowButtonsFromForm();
}

function cascadeCpCompraItemEntrega(item, entrega) {
    (item.tamanhos || []).forEach(function (tamanho) {
        tamanho.entrega = entrega;
    });
    (item._pendingTamanhos || []).forEach(function (tamanho) {
        tamanho.entrega = entrega;
    });
}

function updateCpCompraNestedField($field) {
    const itemIndex = Number($field.data('item-index'));
    const tamanhoIndex = Number($field.data('size-index'));
    const corIndexRaw = $field.attr('data-color-index');
    const name = $field.data('field');
    const item = cpCompraItens[itemIndex];
    const tamanho = item?.tamanhos?.[tamanhoIndex];
    if (!tamanho) {
        return;
    }
    if (String(tamanho.Sts) === '0' && name !== 'Sts') {
        return;
    }
    if (corIndexRaw === undefined) {
        tamanho[name] = normalizeCpCompraValue(name, $field.val());
        if (name === 'qtde_total') {
            (tamanho.cores || []).forEach(function (cor) {
                delete cor._qtde_manual;
            });
        }
        if (name === 'Sts') {
            cascadeCpCompraTamanhoStatus(tamanho, tamanho[name]);
            cpCompraItensOpen[itemIndex] = true;
            tamanho._aberto = true;
            recalcCpCompraItem(item);
            renderCpCompraItens();
            recalcCpCompraTotal();
            return;
        }
    } else {
        const cor = tamanho.cores[Number(corIndexRaw)];
        if (!cor) {
            return;
        }
        if (name === 'Sts' && $field.val() === '1' && String(item.Sts) === '0') {
            (item.tamanhos || []).forEach(function (outroTamanho) {
                cascadeCpCompraTamanhoStatus(outroTamanho, 0);
            });
            item.Sts = 1;
        }
        cor[name] = normalizeCpCompraValue(name, $field.val());
        if (name === 'Qtde') {
            cor._qtde_manual = true;
        }
        if (name === 'preco_franqueado') {
            cor._preco_franqueado_manual = true;
        }
        if (name === 'preco_loja') {
            cor._preco_loja_manual = true;
        }
        if (name === 'Sts') {
            updateCpCompraTamanhoStatusFromCores(tamanho);
            cpCompraItensOpen[itemIndex] = true;
            tamanho._aberto = true;
            recalcCpCompraItem(item);
            renderCpCompraItens();
            recalcCpCompraTotal();
            return;
        }
    }
    recalcCpCompraItem(item);
    updateCpCompraNestedDisplays(itemIndex);
    $('#cp-compras-form [name="ValorTotalPedido"]').val(formatMoneyInput(sumCpCompraTotal()));
    updateCpCompraResumoPedido();
    updateCpCompraWorkflowButtonsFromForm();
}

function moveCpCompraFocusToNextField(field) {
    const fields = $('#cp-compras-form')
        .find('input:not([type="hidden"]):not([readonly]):not(:disabled), select:not(:disabled), textarea:not([readonly]):not(:disabled), button:not(:disabled)')
        .filter(':visible')
        .toArray();
    const index = fields.indexOf(field);
    if (index >= 0 && fields[index + 1]) {
        fields[index + 1].focus();
    }
}

function cascadeCpCompraTamanhoStatus(tamanho, status) {
    const statusValue = Number(status) === 0 ? 0 : 1;
    tamanho.Sts = statusValue;
    (tamanho.cores || []).forEach(function (cor) {
        cor.Sts = statusValue;
    });
}

function updateCpCompraTamanhoStatusFromCores(tamanho) {
    tamanho.Sts = (tamanho.cores || []).some(function (cor) {
        return String(cor.Sts) !== '0';
    }) ? 1 : 0;
}

function cpCompraTamanhoPercentualTotal(tamanho) {
    if (String(tamanho.Sts) === '0') {
        return 0;
    }
    return (tamanho.cores || []).reduce(function (total, cor) {
        return String(cor.Sts) === '0' ? total : total + Number(cor.percentual || 0);
    }, 0);
}

function cpCompraItemTemRateioManual(item) {
    return (item.tamanhos || []).some(function (tamanho) {
        return (tamanho.cores || []).some(function (cor) {
            return roundCpPercent(cor.percentual || 0) > 0;
        });
    });
}

function cpCompraItemRateioModo(item) {
    return cpCompraItemTemRateioManual(item) ? 'Manual' : 'Automático';
}

function roundCpPercent(value) {
    return Math.round((Number(value) || 0) * 10000) / 10000;
}

function roundCpPercentDisplay(value) {
    return Math.round((Number(value) || 0) * 100) / 100;
}

function parsePercentInput(value) {
    return Number(String(value || '0').replace(/\./g, '').replace(',', '.')) || 0;
}

function formatPercentInput(value) {
    return Number(value || 0).toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function loadCpCompraReferenciaItem(itemIndex, codigoReferencia) {
    const fornecedorId = $('#cp-compras-form [name="Fornecedor_id"]').val();
    if (!fornecedorId) {
        appAlert('Informe o fornecedor antes de selecionar referências.', 'warning');
        return;
    }

    syncCpCompraItensFromDom();
    const previousEntrega = cpCompraItens[itemIndex]?.entrega || '';
    $.getJSON(window.cpComprasFormConfig.api, {
        action: 'referencia',
        fornecedor_id: fornecedorId,
        codigo_referencia: codigoReferencia
    }).done(function (response) {
        const itemData = Object.assign(emptyCpCompraItem(false), response.data || {});
        itemData.entrega = itemData.entrega || previousEntrega;
        itemData.item_confirmado = false;
        itemData._pendingTamanhos = (itemData.tamanhos || []).map(function (tamanho) {
            return mapCpCompraTamanhoFromApi(tamanho, true);
        });
        cascadeCpCompraItemEntrega(itemData, itemData.entrega || '');
        itemData.tamanhos = [];
        cpCompraItens[itemIndex] = itemData;
        cpCompraItensOpen[itemIndex] = true;
        renderCpCompraItens();
        recalcCpCompraTotal();
    }).fail(function (xhr) {
        appAlert(xhr.responseJSON?.message || 'Não foi possível carregar a referência.', 'danger');
    });
}

function selectHtml(itemIndex, detailIndex, name, label, value, colClass, options) {
    const attr = cpDataAttrs(itemIndex, detailIndex, name);
    const opts = options.map(function (option) {
        const selected = String(option.id) === String(value) ? ' selected' : '';
        return '<option value="' + escapeHtml(option.id) + '"' + selected + '>' + escapeHtml(option.text) + '</option>';
    }).join('');
    const disabledAttr = cpCompraReadonly ? ' disabled' : '';
    return '<div class="' + colClass + '"><label class="form-label">' + label + '</label><select class="form-select cp-compra-field" ' + attr + disabledAttr + '>' + opts + '</select></div>';
}

function cpCompraItemThumbHtml(itemIndex, item) {
    const src = item._foto_kidstok_src || cpCompraSemImagemSrc();
    const canUpload = Boolean(item.item_confirmado) && cpCompraPodeAlterarFoto('kidstok');
    return '<div class="cp-item-thumb-wrap" onclick="event.stopPropagation();">' +
        '<button class="cp-item-thumb-button" type="button" title="Selecionar foto KidStok" aria-label="Selecionar foto KidStok" onclick="openCpCompraFotoUpload(' + itemIndex + ')"' + (canUpload ? '' : '') + '>' +
        '<img class="cp-item-thumb-img" data-item-index="' + itemIndex + '" src="' + escapeAttr(src) + '" alt="Sem imagem">' +
        '</button>' +
        '<input class="cp-item-foto-input d-none" type="file" accept="image/png,image/jpeg,image/webp" onchange="uploadCpCompraFotosFromItem(this, ' + itemIndex + ')">' +
        '<input type="hidden" class="cp-compra-field" value="' + (Number(item.Foto || 0) === 1 ? 1 : 0) + '" ' + cpDataAttrs(itemIndex, null, 'Foto') + '>' +
        '</div>';
}

function renderCpCompraItemFotosTab(itemIndex, item) {
    if (!item.item_confirmado) {
        return '<div class="text-center text-muted py-3">Confirme o item para inserir ou visualizar fotos.</div>';
    }
    return '<div class="cp-item-fotos-tab">' +
        '<input type="hidden" class="cp-compra-field" value="' + (Number(item.Foto || 0) === 1 ? 1 : 0) + '" ' + cpDataAttrs(itemIndex, null, 'Foto') + '>' +
        '<div class="cp-item-fotos-panels">' +
        cpCompraFotoPanelHtml(itemIndex, item, 'kidstok') +
        cpCompraFotoPanelHtml(itemIndex, item, 'fornecedor') +
        '</div>' +
        '</div>';
}

function cpCompraFotoPanelHtml(itemIndex, item, origem) {
    const isKidStok = origem !== 'fornecedor';
    const hasPhoto = Number(isKidStok ? item.Foto : item.FotoFornecedor || 0) === 1;
    const title = isKidStok ? 'Fotos KidStok' : 'Fotos do fornecedor';
    const description = isKidStok
        ? 'Clique na miniatura principal ou gerencie todas as fotos.'
        : 'Imagens recebidas junto a referencia do produto.';
    const buttonLabel = isKidStok ? 'Gerenciar fotos' : 'Ver fotos';
    const buttonClass = isKidStok ? 'btn-orange btn-manage-photos cp-foto-kidstok' : 'btn-orange btn-view cp-foto-fornecedor';
    const disabledAttr = item.item_confirmado ? '' : ' disabled';
    return '<section class="cp-item-foto-panel">' +
        '<h6>' + title + '</h6>' +
        '<p>' + description + '</p>' +
        '<div class="cp-item-foto-preview cp-item-fotos-gallery" data-item-index="' + itemIndex + '" data-origem="' + origem + '">' +
        renderCpCompraFotoPreview(hasPhoto ? (isKidStok ? item._foto_kidstok_src : item._foto_fornecedor_src) : '', hasPhoto, origem) +
        '</div>' +
        '<button class="btn btn-sm ' + buttonClass + '" type="button" onclick="openCpCompraFotos(' + itemIndex + ', \'' + origem + '\')"' + disabledAttr + '>' + buttonLabel + '</button>' +
        '</section>';
}

function renderCpCompraFotoPreview(src, hasPhoto, origem) {
    const origemLabel = origem === 'fornecedor' ? 'fornecedor' : 'KidStok';
    const imageSrc = src || cpCompraSemImagemSrc();
    const emptyText = hasPhoto ? 'Foto disponivel.' : 'Nenhuma foto disponivel' + (origem === 'fornecedor' ? ' do fornecedor.' : ' na KidStok.');
    return '<button class="cp-item-foto-mini" type="button" title="Ver fotos" onclick="openCpCompraFotosFromPreview(this)">' +
        '<img src="' + escapeAttr(imageSrc) + '" alt="' + (hasPhoto ? 'Foto ' + origemLabel : 'Sem foto') + '">' +
        '</button>' +
        '<span>' + emptyText + '</span>';
}

function openCpCompraFotosFromPreview(button) {
    const $gallery = $(button).closest('.cp-item-fotos-gallery');
    const itemIndex = Number($gallery.data('item-index'));
    const origem = String($gallery.data('origem') || 'kidstok');
    openCpCompraFotos(itemIndex, origem);
}

function photoButtonHtml(itemIndex, item) {
    const hasKidStokPhoto = Number(item.Foto || 0) === 1;
    const hasFornecedorPhoto = Number(item.FotoFornecedor || 0) === 1;
    const isConfirmed = Boolean(item.item_confirmado);
    const podeAlterarKidStok = cpCompraPodeAlterarFoto('kidstok');
    const kidStokLabel = isConfirmed ? (hasKidStokPhoto || !podeAlterarKidStok ? 'Ver Fotos' : 'Inserir Fotos') : 'Confirmar item';
    const fornecedorLabel = isConfirmed ? 'Ver Fotos' : 'Confirmar item';
    const kidStokBadge = fotoBadgeHtml(hasKidStokPhoto);
    const fornecedorBadge = fotoBadgeHtml(hasFornecedorPhoto);
    const disabledAttr = isConfirmed ? '' : ' disabled';
    const kidStokStateClass = fotoStateClass(hasKidStokPhoto);
    const fornecedorStateClass = fotoStateClass(hasFornecedorPhoto);
    return '<div class="text-start cp-compra-item-photo" onclick="event.stopPropagation();">' +
        '<input type="hidden" class="cp-compra-field" value="' + (hasKidStokPhoto ? 1 : 0) + '" ' + cpDataAttrs(itemIndex, null, 'Foto') + '>' +
        '<div class="cp-fotos-actions">' +
        '<div class="cp-fotos-action"><small class="text-muted d-block extra-small text-uppercase">Fotos KidStok</small>' +
        '<button class="btn btn-sm btn-photo cp-foto-kidstok ' + kidStokStateClass + '" type="button" onclick="openCpCompraFotos(' + itemIndex + ', \'kidstok\')"' + disabledAttr + '>' + kidStokLabel + kidStokBadge + '</button></div>' +
        '<div class="cp-fotos-action"><small class="text-muted d-block extra-small text-uppercase">Fotos Fornecedor</small>' +
        '<button class="btn btn-sm btn-photo cp-foto-fornecedor ' + fornecedorStateClass + '" type="button" onclick="openCpCompraFotos(' + itemIndex + ', \'fornecedor\')"' + disabledAttr + '>' + fornecedorLabel + fornecedorBadge + '</button></div>' +
        '</div>' +
        '</div>';
}

function fotoBadgeHtml(hasPhoto) {
    return hasPhoto ? '<span class="badge cp-foto-badge cp-foto-badge-sim ms-2">Sim</span>' : '<span class="badge cp-foto-badge cp-foto-badge-nao ms-2">Não</span>';
}

function fotoStateClass(hasPhoto) {
    return hasPhoto ? 'btn-photo-sim' : 'btn-photo-nao';
}

function openCpCompraCorLog(itemIndex, tamanhoIndex, corIndex) {
    const item = cpCompraItens[itemIndex];
    const tamanho = item?.tamanhos?.[tamanhoIndex];
    const cor = tamanho?.cores?.[corIndex];
    const pedidoId = Number($('#cp-compras-form').data('id') || $('#cp-compras-form [name="id"]').val() || 0);
    const corId = Number(cor?.id || 0);
    if (!pedidoId || !corId) {
        appAlert('Salve o pedido antes de consultar o log da cor.', 'warning');
        return;
    }

    const $modal = ensureCpCompraCorLogModal();
    $modal.find('.modal-body').html('<div class="text-center text-muted py-4">Carregando log...</div>');
    bootstrap.Modal.getOrCreateInstance($modal[0]).show();

    $.getJSON(window.cpComprasFormConfig.api, {
        action: 'cor_log_ultimo',
        pedido_id: pedidoId,
        cor_id: corId
    }).done(function (response) {
        $modal.find('.modal-body').html(renderCpCompraCorLog(response.data || null, cor));
    }).fail(function (xhr) {
        $modal.find('.modal-body').html('<div class="alert alert-danger mb-0">' + escapeHtml(xhr.responseJSON?.message || 'Não foi possível carregar o log da cor.') + '</div>');
    });
}

function ensureCpCompraCorLogModal() {
    let $modal = $('#cp-cor-log-modal');
    if (!$modal.length) {
        $('body').append(
            '<div class="modal fade" id="cp-cor-log-modal" tabindex="-1" aria-hidden="true">' +
            '<div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">' +
            '<div class="modal-content">' +
            '<div class="modal-header">' +
            '<h5 class="modal-title">Última alteração de preços</h5>' +
            '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>' +
            '</div>' +
            '<div class="modal-body"></div>' +
            '<div class="modal-footer">' +
            '<button type="button" class="btn btn-orange" data-bs-dismiss="modal">OK</button>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '</div>'
        );
        $modal = $('#cp-cor-log-modal');
    }
    return $modal;
}

function renderCpCompraCorLog(log, corAtual) {
    if (!log) {
        return '<div class="alert alert-info mb-0">Nenhum registro de alteração encontrado para esta cor.</div>';
    }

    const tituloCor = [
        corAtual?.cor || log.cor || 'Cor',
        corAtual?.sku || log.sku || ''
    ].filter(Boolean).join(' - ');
    const usuario = log.Usuario || '-';
    const dataHora = formatDateTimeSecondsBr(log.data_hora || '');
    const rows = [
        ['Quantidade', formatNumberBr(log.Qtde), formatNumberBr(corAtual?.Qtde || 0)],
        ['Preço fornecedor', 'R$ ' + formatMoneyBr(log.preco_fornecedor || 0), 'R$ ' + formatMoneyBr(corAtual?.preco_fornecedor || 0)],
        ['Preço proposto', 'R$ ' + formatMoneyBr(log.preco_proposta || 0), 'R$ ' + formatMoneyBr(corAtual?.preco_proposta || 0)],
        ['Preço franqueado', 'R$ ' + formatMoneyBr(log.preco_franqueado || 0), 'R$ ' + formatMoneyBr(corAtual?.preco_franqueado || 0)],
        ['Preço loja', 'R$ ' + formatMoneyBr(log.preco_loja || 0), 'R$ ' + formatMoneyBr(corAtual?.preco_loja || 0)],
        ['Total da cor', 'R$ ' + formatMoneyBr(log.valor_total_produto || 0), 'R$ ' + formatMoneyBr(corAtual?.valor_total_produto || 0)]
    ];

    return '<div class="mb-3">' +
        '<div class="fw-bold mb-2">' + escapeHtml(tituloCor) + '</div>' +
        '<div class="cp-cor-log-meta mb-3">' +
        '<div class="cp-cor-log-meta-item"><span>Usuário</span><strong>' + escapeHtml(usuario) + '</strong></div>' +
        '<div class="cp-cor-log-meta-item"><span>Data/Hora</span><strong>' + escapeHtml(dataHora || '-') + '</strong></div>' +
        '</div>' +
        '<div class="text-muted">Comparativo entre o último log e os valores atuais da cor.</div>' +
        '</div>' +
        '<div class="table-responsive">' +
        '<table class="table table-custom align-middle mb-0">' +
        '<thead><tr><th>Campo</th><th>Anterior</th><th>Atual</th></tr></thead>' +
        '<tbody>' +
        rows.map(function (row) {
            const changedClass = String(row[1]) !== String(row[2]) ? ' class="cp-log-preco-atualizado"' : '';
            return '<tr><td class="fw-bold">' + escapeHtml(row[0]) + '</td><td>' + escapeHtml(row[1] ?? '-') + '</td><td' + changedClass + '>' + escapeHtml(row[2] ?? '-') + '</td></tr>';
        }).join('') +
        '</tbody></table></div>';
}

function formatNumberBr(value) {
    return Number(value || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

function openCpCompraFotos(itemIndex, origem) {
    syncCpCompraItensFromDom();
    const $form = $('#cp-compras-form');
    const pedidoId = Number($form.data('id') || $form.find('[name="id"]').val() || 0);
    const fornecedorId = $form.find('[name="Fornecedor_id"]').val() || '';
    const item = cpCompraItens[itemIndex] || null;
    const referencia = item ? (item.referencia_fornecedor || '') : '';

    if (!pedidoId) {
        appAlert('Salve o pedido antes de inserir ou visualizar fotos.', 'warning');
        return;
    }
    if (!fornecedorId || !referencia) {
        appAlert('Informe fornecedor e referência antes de acessar fotos.', 'warning');
        return;
    }

    cpCompraFotoItemIndex = itemIndex;
    cpCompraFotoOrigem = origem === 'fornecedor' ? 'fornecedor' : 'kidstok';
    $('#cp-foto-referencia').text(referencia);
    $('#cp-fotos-modal .modal-title').text(cpCompraFotoOrigem === 'fornecedor' ? 'Fotos Fornecedor' : 'Fotos KidStok');
    const podeAlterarFoto = cpCompraPodeAlterarFoto(cpCompraFotoOrigem);
    $('#cp-foto-input').val('').prop('disabled', !podeAlterarFoto);
    $('#cp-foto-upload-block').toggleClass('d-none', !podeAlterarFoto);
    $('#cp-fotos-list').html('<div class="text-center text-muted py-4">Carregando fotos...</div>');

    const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('cp-fotos-modal'));
    modal.show();
    loadCpCompraFotos();
}

function openCpCompraFotoUpload(itemIndex) {
    if (!cpCompraItens[itemIndex]?.item_confirmado) {
        appAlert('Confirme o item antes de inserir fotos.', 'warning');
        return;
    }
    const context = cpCompraFotoContextForItem(itemIndex, 'kidstok');
    if (!context) {
        return;
    }
    if (!cpCompraPodeAlterarFoto('kidstok')) {
        openCpCompraFotos(itemIndex, 'kidstok');
        return;
    }
    const $input = $('.cp-compra-item[data-item-index="' + itemIndex + '"] .cp-item-foto-input').first();
    if ($input.length) {
        $input.val('');
        $input.trigger('click');
    }
}

function uploadCpCompraFotosFromItem(input, itemIndex) {
    cpCompraFotoItemIndex = itemIndex;
    cpCompraFotoOrigem = 'kidstok';
    uploadCpCompraFotos.call(input, true);
}

function cpCompraFotoContextForItem(itemIndex, origem, silent) {
    const $form = $('#cp-compras-form');
    const pedidoId = Number($form.data('id') || $form.find('[name="id"]').val() || 0);
    const fornecedorId = $form.find('[name="Fornecedor_id"]').val() || '';
    const item = cpCompraItens[itemIndex] || null;
    const referencia = item ? (item.referencia_fornecedor || '') : '';
    if (!pedidoId) {
        if (!silent) {
            appAlert('Salve o pedido antes de inserir ou visualizar fotos.', 'warning');
        }
        return null;
    }
    if (!fornecedorId || !referencia) {
        if (!silent) {
            appAlert('Informe fornecedor e referÃªncia antes de acessar fotos.', 'warning');
        }
        return null;
    }
    return {
        itemIndex: itemIndex,
        origem: origem === 'fornecedor' ? 'fornecedor' : 'kidstok',
        pedidoId: pedidoId,
        fornecedorId: fornecedorId,
        referencia: referencia
    };
}

function loadCpCompraFotos() {
    const context = cpCompraFotoContext();
    if (!context) {
        return;
    }

    $.getJSON(window.cpComprasFormConfig.api, {
        action: context.origem === 'fornecedor' ? 'fotos_fornecedor_list' : 'fotos_list',
        pedido_id: context.pedidoId,
        referencia: context.referencia,
        fornecedor_id: context.fornecedorId
    }).done(function (response) {
        renderCpCompraFotos(response.data || []);
        if (context.origem === 'kidstok') {
            updateCpCompraFotoFlag(context.itemIndex, Number(response.count || 0) > 0 ? 1 : 0);
        } else {
            updateCpCompraFotoFornecedorFlag(context.itemIndex, Number(response.count || 0) > 0 ? 1 : 0);
        }
    }).fail(function (xhr) {
        $('#cp-fotos-list').html('<div class="alert alert-danger mb-0">' + escapeHtml(xhr.responseJSON?.message || 'Não foi possível carregar as fotos.') + '</div>');
    });
}

function loadCpCompraItemThumbs() {
    cpCompraItens.forEach(function (item, itemIndex) {
        if (!item.item_confirmado) {
            return;
        }
        loadCpCompraItemFotosInline(itemIndex, 'kidstok');
        loadCpCompraItemFotosInline(itemIndex, 'fornecedor');
    });
}

function loadCpCompraItemFotosInline(itemIndex, origem) {
    const context = cpCompraFotoContextForItem(itemIndex, origem, true);
    if (!context) {
        $('.cp-item-fotos-gallery[data-item-index="' + itemIndex + '"][data-origem="' + origem + '"]').html('<span>Salve o pedido para visualizar fotos.</span>');
        return;
    }
    $.getJSON(window.cpComprasFormConfig.api, {
        action: context.origem === 'fornecedor' ? 'fotos_fornecedor_list' : 'fotos_list',
        pedido_id: context.pedidoId,
        referencia: context.referencia,
        fornecedor_id: context.fornecedorId
    }).done(function (response) {
        const fotos = response.data || [];
        renderCpCompraItemInlineFotos(itemIndex, context.origem, fotos);
        if (context.origem === 'kidstok') {
            updateCpCompraFotoFlag(itemIndex, Number(response.count || fotos.length || 0) > 0 ? 1 : 0, fotos[0]?.src || '');
        } else {
            if (cpCompraItens[itemIndex]) {
                cpCompraItens[itemIndex]._foto_fornecedor_src = fotos[0]?.src || '';
            }
            updateCpCompraFotoFornecedorFlag(itemIndex, Number(response.count || fotos.length || 0) > 0 ? 1 : 0);
        }
    }).fail(function () {
        $('.cp-item-fotos-gallery[data-item-index="' + itemIndex + '"][data-origem="' + origem + '"]').html('<span>N&atilde;o foi poss&iacute;vel carregar as fotos.</span>');
    });
}

function renderCpCompraItemInlineFotos(itemIndex, origem, fotos) {
    const $gallery = $('.cp-item-fotos-gallery[data-item-index="' + itemIndex + '"][data-origem="' + origem + '"]');
    if (!$gallery.length) {
        return;
    }
    const src = fotos.length ? (fotos[0]?.src || '') : '';
    $gallery.html(renderCpCompraFotoPreview(src, fotos.length > 0, origem));
}

function uploadCpCompraFotos(showSuccessMessage) {
    const shouldShowSuccessMessage = showSuccessMessage === true;
    const context = cpCompraFotoContext();
    if (!context || !cpCompraPodeAlterarFoto(context.origem)) {
        $('#cp-foto-input').val('');
        return;
    }

    const files = this.files || [];
    if (!files.length) {
        return;
    }

    const formData = new FormData();
    formData.append('pedido_id', context.pedidoId);
    formData.append('referencia', context.referencia);
    formData.append('fornecedor_id', context.fornecedorId);
    formData.append('origem', context.origem);
    Array.from(files).forEach(function (file) {
        formData.append('fotos[]', file);
    });

    $('#cp-fotos-list').html('<div class="text-center text-muted py-4">Enviando fotos...</div>');
    $.ajax({
        url: window.cpComprasFormConfig.api + '?action=fotos_upload',
        method: 'POST',
        data: formData,
        dataType: 'json',
        processData: false,
        contentType: false
    }).done(function (response) {
        if (shouldShowSuccessMessage) {
            appAlert('Foto inserida com sucesso', 'success');
        }
        if (context.origem === 'kidstok') {
            updateCpCompraFotoFlag(context.itemIndex, 1);
        } else {
            updateCpCompraFotoFornecedorFlag(context.itemIndex, 1);
        }
        $('#cp-foto-input').val('');
        $('.cp-compra-item[data-item-index="' + context.itemIndex + '"] .cp-item-foto-input').val('');
        loadCpCompraFotos();
        loadCpCompraItemFotosInline(context.itemIndex, context.origem);
    }).fail(function (xhr) {
        $('#cp-fotos-list').html('<div class="alert alert-danger mb-0">' + escapeHtml(xhr.responseJSON?.message || 'Não foi possível inserir as fotos.') + '</div>');
        appAlert(xhr.responseJSON?.message || 'Não foi possível inserir as fotos.', 'danger');
    });
}

function deleteCpCompraFoto(fotoId) {
    const context = cpCompraFotoContext();
    if (!context || !cpCompraPodeAlterarFoto(context.origem)) {
        return;
    }
    appConfirm('Excluir esta foto?', function () {
        $.post(window.cpComprasFormConfig.api + '?action=fotos_delete', {
            pedido_id: context.pedidoId,
            referencia: context.referencia,
            fornecedor_id: context.fornecedorId,
            origem: context.origem,
            foto_id: fotoId
        }, function (response) {
            if (context.origem === 'kidstok') {
                updateCpCompraFotoFlag(context.itemIndex, Number(response.count || 0) > 0 ? 1 : 0);
            } else {
                updateCpCompraFotoFornecedorFlag(context.itemIndex, Number(response.count || 0) > 0 ? 1 : 0);
            }
            loadCpCompraFotos();
            loadCpCompraItemFotosInline(context.itemIndex, context.origem);
        }, 'json').fail(function (xhr) {
            appAlert(xhr.responseJSON?.message || 'Não foi possível excluir a foto.', 'danger');
        });
    });
}

function cpCompraFotoContext() {
    const $form = $('#cp-compras-form');
    const itemIndex = cpCompraFotoItemIndex;
    const item = cpCompraItens[itemIndex] || null;
    if (!item) {
        return null;
    }
    return {
        itemIndex: itemIndex,
        origem: cpCompraFotoOrigem,
        pedidoId: Number($form.data('id') || $form.find('[name="id"]').val() || 0),
        fornecedorId: $form.find('[name="Fornecedor_id"]').val() || '',
        referencia: item.referencia_fornecedor || ''
    };
}

function renderCpCompraFotos(fotos) {
    const $list = $('#cp-fotos-list');
    $('#cp-foto-count').text(fotos.length + (fotos.length === 1 ? ' foto' : ' fotos'));
    if (!fotos.length) {
        $list.html('<div class="text-center text-muted py-4">Nenhuma foto inserida para esta referência.</div>');
        return;
    }

    $list.html(fotos.map(function (foto) {
        const deleteButton = cpCompraPodeAlterarFoto(cpCompraFotoOrigem)
            ? '<button class="btn btn-sm btn-outline-danger btn-delete btn-icon-only cp-foto-delete" title="Excluir" aria-label="Excluir" type="button" onclick="deleteCpCompraFoto(' + Number(foto.id || 0) + ')"></button>'
            : '';
        return '<figure class="cp-foto-card">' +
            '<img src="' + escapeAttr(foto.src || '') + '" alt="Foto ' + escapeAttr(foto.Sequencia || '') + '" title="Ampliar foto" onclick="openCpCompraFotoPreview(this)">' +
            '<figcaption><span>Foto ' + escapeHtml(foto.Sequencia || '') + '</span>' + deleteButton + '</figcaption>' +
            '</figure>';
    }).join(''));
}

function renderCpCompraFotos(fotos) {
    const $list = $('#cp-fotos-list');
    const context = cpCompraFotoContext();
    $('#cp-foto-count').text(fotos.length + (fotos.length === 1 ? ' foto' : ' fotos'));
    if (!fotos.length) {
        const origemTexto = cpCompraFotoOrigem === 'fornecedor' ? 'do fornecedor' : 'na KidStok';
        $list.html('<div class="cp-foto-modal-empty">' +
            '<img src="' + escapeAttr(cpCompraSemImagemSrc()) + '" alt="Sem foto">' +
            '<span>Nenhuma foto dispon&iacute;vel ' + origemTexto + '.</span>' +
            '</div>');
        if (context) {
            renderCpCompraItemInlineFotos(context.itemIndex, context.origem, []);
            if (context.origem === 'kidstok') {
                updateCpCompraFotoFlag(context.itemIndex, 0, '');
            } else {
                if (cpCompraItens[context.itemIndex]) {
                    cpCompraItens[context.itemIndex]._foto_fornecedor_src = '';
                }
                updateCpCompraFotoFornecedorFlag(context.itemIndex, 0);
            }
        }
        return;
    }
    $list.html(renderCpCompraFotosCards(fotos, cpCompraFotoOrigem, cpCompraFotoItemIndex));
    if (context) {
        renderCpCompraItemInlineFotos(context.itemIndex, context.origem, fotos);
        if (context.origem === 'kidstok') {
            updateCpCompraFotoFlag(context.itemIndex, 1, fotos[0]?.src || '');
        }
    }
}

function renderCpCompraFotosCards(fotos, origem, itemIndex) {
    return fotos.map(function (foto) {
        const origemNormalizada = origem === 'fornecedor' ? 'fornecedor' : 'kidstok';
        const deleteButton = cpCompraPodeAlterarFoto(origemNormalizada)
            ? '<button class="btn btn-sm btn-outline-danger btn-delete btn-icon-only cp-foto-delete" title="Excluir" aria-label="Excluir" type="button" onclick="deleteCpCompraFotoFromItem(' + Number(itemIndex) + ', \'' + origemNormalizada + '\', ' + Number(foto.id || 0) + ')"></button>'
            : '';
        return '<figure class="cp-foto-card">' +
            '<img src="' + escapeAttr(foto.src || '') + '" alt="Foto ' + escapeAttr(foto.Sequencia || '') + '" title="Ampliar foto" onclick="openCpCompraFotoPreview(this)">' +
            '<figcaption><span>Foto ' + escapeHtml(foto.Sequencia || '') + '</span>' + deleteButton + '</figcaption>' +
            '</figure>';
    }).join('');
}

function deleteCpCompraFotoFromItem(itemIndex, origem, fotoId) {
    cpCompraFotoItemIndex = itemIndex;
    cpCompraFotoOrigem = origem === 'fornecedor' ? 'fornecedor' : 'kidstok';
    deleteCpCompraFoto(fotoId);
}

function openCpCompraFotoPreview(image) {
    const src = image ? image.getAttribute('src') : '';
    if (!src) {
        return;
    }
    const title = image.getAttribute('alt') || 'Foto';
    $('#cp-foto-preview-title').text(title);
    $('#cp-foto-preview-img').attr('src', src).attr('alt', title + ' ampliada');
    bootstrap.Modal.getOrCreateInstance(document.getElementById('cp-foto-preview-modal')).show();
}

function updateCpCompraFotoFlag(itemIndex, value, src) {
    if (!cpCompraItens[itemIndex]) {
        return;
    }
    cpCompraItens[itemIndex].Foto = value;
    cpCompraItens[itemIndex]._foto_kidstok_src = value && src ? src : (value ? cpCompraItens[itemIndex]._foto_kidstok_src : '');
    $('.cp-compra-field[data-item-index="' + itemIndex + '"][data-field="Foto"]').val(value);
    $('.cp-item-thumb-img[data-item-index="' + itemIndex + '"]')
        .attr('src', cpCompraItens[itemIndex]._foto_kidstok_src || cpCompraSemImagemSrc())
        .attr('alt', value ? 'Foto KidStok' : 'Sem imagem');
    const $button = $('.cp-compra-item[data-item-index="' + itemIndex + '"] .cp-foto-kidstok');
    if ($button.length) {
        if ($button.hasClass('btn-photo')) {
            $button.toggleClass('btn-photo-sim', Boolean(value)).toggleClass('btn-photo-nao', !Boolean(value));
            $button.html((value || !cpCompraPodeAlterarFoto('kidstok') ? 'Ver Fotos' : 'Inserir Fotos') + fotoBadgeHtml(Boolean(value)));
        } else {
            $button.text('Gerenciar fotos');
        }
    }
}

function updateCpCompraFotoFornecedorFlag(itemIndex, value) {
    if (!cpCompraItens[itemIndex]) {
        return;
    }
    cpCompraItens[itemIndex].FotoFornecedor = value;
    cpCompraItens[itemIndex]._foto_fornecedor_src = value ? (cpCompraItens[itemIndex]._foto_fornecedor_src || '') : '';
    const $button = $('.cp-compra-item[data-item-index="' + itemIndex + '"] .cp-foto-fornecedor');
    if ($button.length) {
        if ($button.hasClass('btn-photo')) {
            $button.toggleClass('btn-photo-sim', Boolean(value)).toggleClass('btn-photo-nao', !Boolean(value));
            $button.html('Ver Fotos' + fotoBadgeHtml(Boolean(value)));
        } else {
            $button.text('Ver fotos');
        }
    }
    updateCpCompraWorkflowButtons({
        Localizacao: $('#cp-compras-form [name="Localizacao"]').val() || 'KidStok',
        Sts: $('#cp-compras-form [name="Sts_display"]').val() || $('#cp-compras-form [name="Sts"]').val() || 'Aberto',
        Publicado: $('#cp-compras-form [name="Publicado"]').val() || 0,
        TemFotosFornecedor: value
    });
}

function itemStatusSelectHtml(itemIndex, value, colClass) {
    const statusValue = String(value) === '0' ? 0 : 1;
    const disabled = cpCompraReadonly ? ' disabled' : '';
    return '<div class="' + colClass + '">' +
        '<label class="cp-status-toggle' + (statusValue === 1 ? ' is-active' : '') + '">' +
        '<input type="hidden" class="cp-compra-field cp-compra-item-status-value" value="' + statusValue + '" ' + cpDataAttrs(itemIndex, null, 'Sts') + '>' +
        '<input class="cp-status-toggle-input" type="checkbox"' + (statusValue === 1 ? ' checked' : '') + disabled + ' onchange="toggleCpCompraItemStatus(this)">' +
        '<span class="cp-status-toggle-control" aria-hidden="true"></span>' +
        '<span class="cp-status-toggle-text">' + (statusValue === 1 ? 'Ativo' : 'Inativo') + '</span>' +
        '</label>' +
        '</div>';
}

function toggleCpCompraItemStatus(input) {
    const $input = $(input);
    const active = $input.is(':checked');
    const $toggle = $input.closest('.cp-status-toggle');
    const $value = $toggle.find('.cp-compra-item-status-value');
    $value.val(active ? '1' : '0');
    updateCpCompraStatusToggleVisual($toggle, active ? 1 : 0);
    updateCpCompraItemStatus($value);
}

function confirmCpCompraItemButtonHtml(itemIndex, item, colClass) {
    if (cpCompraReadonly || item.item_confirmado) {
        return '';
    }
    return '<div class="' + colClass + ' cp-compra-confirm-wrapper">' +
        '<button class="btn btn-sm btn-confirm-item" type="button" onclick="confirmCpCompraItem(' + itemIndex + ')">Confirmar</button>' +
        '</div>';
}

function moneyInputGroup(inputHtml, small) {
    return '<div class="input-group' + (small ? ' input-group-sm' : '') + ' cp-money-input-group"><span class="input-group-text">R$</span>' + inputHtml + '</div>';
}

function updateCpCompraItemTotalDisplay(itemIndex) {
    const item = cpCompraItens[itemIndex] || null;
    if (!item) {
        return;
    }
    const total = roundCpMoney(item.total_produto || 0);
    const $item = $('.cp-compra-item[data-item-index="' + itemIndex + '"]');
    $item.find('[data-field="total_qtde"]').val(parseInt(item.total_qtde || 0, 10));
    $item.find('[data-field="total_produto"]').val(formatMoneyInput(total));
    $item.find('.cp-compra-item-pecas').text(cpCompraItemPecas(item).toLocaleString('pt-BR', { maximumFractionDigits: 0 }));
    $item.find('.cp-compra-item-total').text('R$ ' + formatMoneyBr(total));
}

function cpLocalizacaoBadge(localizacao, label) {
    const value = localizacao || 'KidStok';
    const className = value === 'KidStok' ? 'badge-localizacao-kidstok' :
        cpLocalizacaoEhFornecedor(value) ? 'badge-localizacao-fornecedor' : 'badge-localizacao-allop';
    return '<span class="badge cp-localizacao-badge ' + className + '">' + escapeHtml(label || value) + '</span>';
}

function cpDataAttrs(itemIndex, detailIndex, name) {
    const detail = detailIndex === null ? '' : ' data-detail-index="' + detailIndex + '"';
    return 'data-item-index="' + itemIndex + '"' + detail + ' data-field="' + name + '"';
}

function addCpCompraTamanho(itemIndex) {
    syncCpCompraItensFromDom();
    if (!cpCompraItens[itemIndex] || !cpCompraItens[itemIndex].item_confirmado) {
        appAlert('Confirme o item antes de inserir tamanhos.', 'warning');
        return;
    }
    const tamanho = emptyCpCompraTamanho();
    tamanho.entrega = cpCompraItens[itemIndex].entrega || '';
    cpCompraItensOpen[itemIndex] = true;
    cpCompraItens[itemIndex].tamanhos.push(tamanho);
    renderCpCompraItens();
}

function addCpCompraCor(itemIndex, tamanhoIndex) {
    syncCpCompraItensFromDom();
    const tamanho = cpCompraItens[itemIndex]?.tamanhos?.[tamanhoIndex];
    if (!tamanho) {
        return;
    }
    cpCompraItensOpen[itemIndex] = true;
    tamanho._aberto = true;
    tamanho.cores.push(emptyCpCompraCor());
    renderCpCompraItens();
}

function cpCompraItemCoresAtivas(item) {
    const map = {};
    (item.tamanhos || []).forEach(function (tamanho) {
        if (String(tamanho.Sts) === '0') {
            return;
        }
        (tamanho.cores || []).forEach(function (cor) {
            const nome = String(cor.cor || '').trim();
            if (nome && String(cor.Sts) !== '0') {
                map[nome] = true;
            }
        });
    });
    return Object.keys(map).sort();
}

function cpCompraTamanhoTemQuantidadeInformada(tamanho) {
    const qtdeTotal = Math.max(0, parseInt(Number(tamanho.qtde_total || 0), 10) || 0);
    if (qtdeTotal > 0) {
        return true;
    }
    return (tamanho.cores || []).some(function (cor) {
        return String(cor.Sts) !== '0' && Math.max(0, parseInt(Number(cor.Qtde || 0), 10) || 0) > 0;
    });
}

function cpCompraItemRateioStatus(item) {
    if (String(item.Sts) === '0') {
        return { ok: false, message: 'Item inativo não entra no rateio.' };
    }
    const tamanhosAtivos = (item.tamanhos || []).filter(function (tamanho) {
        return String(tamanho.Sts) !== '0';
    });
    if (!tamanhosAtivos.length) {
        return { ok: false, message: 'Informe ao menos um tamanho ativo para ratear o item.' };
    }
    const tamanhosRateio = tamanhosAtivos.filter(function (tamanho) {
        return !cpCompraTamanhoTemQuantidadeInformada(tamanho);
    });
    if (!tamanhosRateio.length) {
        return { ok: false, message: 'Não há tamanhos ativos sem quantidade informada para receber o rateio.' };
    }
    let referencia = null;
    for (let index = 0; index < tamanhosRateio.length; index++) {
        const tamanho = tamanhosRateio[index];
        const cores = (tamanho.cores || [])
            .filter(function (cor) { return String(cor.Sts) !== '0' && String(cor.cor || '').trim() !== ''; })
            .map(function (cor) { return String(cor.cor || '').trim(); })
            .sort();
        if (!cores.length) {
            return { ok: false, message: 'O tamanho ' + (tamanho.tamanho || index + 1) + ' não possui cores ativas para rateio.' };
        }
        if (referencia === null) {
            referencia = cores;
        } else if (referencia.length !== cores.length || referencia.join('|') !== cores.join('|')) {
            return { ok: false, message: 'Todos os tamanhos do item devem ter a mesma quantidade e o mesmo conjunto de cores para permitir rateio.' };
        }
    }
    return { ok: true, cores: referencia || [] };
}

function cpCompraItemPercentualTotal(item) {
    const rateios = {};
    const tamanhosAtivos = (item.tamanhos || []).filter(function (tamanho) {
        return String(tamanho.Sts) !== '0';
    });
    const tamanhosReferencia = tamanhosAtivos.filter(function (tamanho) {
        return !cpCompraTamanhoTemQuantidadeInformada(tamanho);
    }).concat(tamanhosAtivos.filter(function (tamanho) {
        return cpCompraTamanhoTemQuantidadeInformada(tamanho);
    }));
    tamanhosReferencia.some(function (tamanho) {
        (tamanho.cores || []).forEach(function (cor) {
            const nome = String(cor.cor || '').trim();
            if (nome && String(cor.Sts) !== '0' && rateios[nome] === undefined) {
                rateios[nome] = Number(cor.percentual || 0);
            }
        });
        return Object.keys(rateios).length > 0;
    });
    return Object.keys(rateios).reduce(function (total, cor) {
        return roundCpPercent(total + Number(rateios[cor] || 0));
    }, 0);
}

function cpCompraItemPercentualCor(item, corNome) {
    corNome = String(corNome || '').trim();
    const tamanhosAtivos = (item.tamanhos || []).filter(function (tamanho) {
        return String(tamanho.Sts) !== '0';
    });
    const tamanhosReferencia = tamanhosAtivos.filter(function (tamanho) {
        return !cpCompraTamanhoTemQuantidadeInformada(tamanho);
    }).concat(tamanhosAtivos.filter(function (tamanho) {
        return cpCompraTamanhoTemQuantidadeInformada(tamanho);
    }));
    for (let tamanhoIndex = 0; tamanhoIndex < tamanhosReferencia.length; tamanhoIndex++) {
        const tamanho = tamanhosReferencia[tamanhoIndex];
        for (let corIndex = 0; corIndex < (tamanho.cores || []).length; corIndex++) {
            const cor = tamanho.cores[corIndex];
            if (String(cor.Sts) !== '0' && String(cor.cor || '').trim() === corNome) {
                return Number(cor.percentual || 0);
            }
        }
    }
    return 0;
}

function applyCpCompraItemRateio(item, rateios) {
    if (String(item.Sts) === '0') {
        return;
    }
    (item.tamanhos || []).forEach(function (tamanho) {
        if (String(tamanho.Sts) === '0') {
            return;
        }
        if (cpCompraTamanhoTemQuantidadeInformada(tamanho)) {
            (tamanho.cores || []).forEach(function (cor) {
                if (String(cor.Sts) !== '0' && Math.max(0, parseInt(Number(cor.Qtde || 0), 10) || 0) > 0) {
                    cor._qtde_manual = true;
                }
            });
            return;
        }
        (tamanho.cores || []).forEach(function (cor) {
            const nome = String(cor.cor || '').trim();
            cor.percentual = String(cor.Sts) === '0' ? 0 : Number(rateios[nome] || 0);
            delete cor._qtde_manual;
        });
    });
}

function ratearCpCompraItem(itemIndex) {
    syncCpCompraItensFromDom();
    const item = cpCompraItens[itemIndex];
    if (!item) {
        return;
    }
    const status = cpCompraItemRateioStatus(item);
    if (!status.ok) {
        appAlert(status.message, 'warning');
        return;
    }
    cpCompraRateioContext = {
        itemIndex: itemIndex,
        tamanhoIndex: null
    };
    renderCpCompraRateioItemModal(item, status.cores);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('cp-rateio-modal')).show();
}

function ratearCpCompraTamanho(itemIndex, tamanhoIndex) {
    syncCpCompraItensFromDom();
    const tamanho = cpCompraItens[itemIndex]?.tamanhos?.[tamanhoIndex];
    if (!tamanho) {
        return;
    }

    const coresAtivas = (tamanho.cores || []).filter(function (cor) {
        return String(cor.Sts) !== '0';
    });
    if (!coresAtivas.length) {
        appAlert('Informe ao menos uma cor ativa para ratear este tamanho.', 'warning');
        return;
    }

    cpCompraRateioContext = {
        itemIndex: itemIndex,
        tamanhoIndex: tamanhoIndex
    };
    renderCpCompraRateioModal(tamanho, coresAtivas);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('cp-rateio-modal')).show();
}

function renderCpCompraRateioItemModal(item, cores) {
    $('#cp-rateio-modal .modal-title').text('Rateio das Cores');
    $('#cp-rateio-modal .modal-header .text-muted.small').text('Informe o percentual de rateio das cores do item.');
    $('#cp-rateio-alert').addClass('d-none').text('');
    $('#cp-rateio-tamanho').closest('.col-12').find('label').text('Item');
    $('#cp-rateio-tamanho').val(item.referencia_fornecedor || '');
    $('#cp-rateio-qtde-total').closest('.col-12').addClass('d-none');
    $('#cp-rateio-total-percentual').closest('.col-12').removeClass('d-none');

    const rows = cores.map(function (corNome, index) {
        return '<tr data-cor="' + escapeAttr(corNome) + '">' +
            '<td>' + escapeHtml(corNome || 'Cor ' + (index + 1)) + '</td>' +
            '<td><input class="form-control form-control-sm text-end cp-rateio-percentual" inputmode="decimal" value="' + escapeAttr(formatPercentInput(cpCompraItemPercentualCor(item, corNome))) + '"></td>' +
            '</tr>';
    }).join('');

    $('#cp-rateio-content').html(
        '<div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-2">' +
        '<span class="text-muted small">A soma dos percentuais das cores deve totalizar 100%.</span>' +
        '<button class="btn btn-sm btn-outline-primary" type="button" onclick="distribuirCpCompraRateioIgual()">Dividir igualmente</button>' +
        '</div>' +
        '<div class="table-responsive"><table class="table table-sm table-striped align-middle mb-0">' +
        '<thead><tr><th>Cor</th><th class="text-end" style="width: 180px;">Percentual</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>'
    );
    updateCpCompraRateioModalTotal();
}

function renderCpCompraRateioModal(tamanho, coresAtivas) {
    $('#cp-rateio-modal .modal-title').text('Rateio de Quantidades');
    $('#cp-rateio-modal .modal-header .text-muted.small').text('Informe a quantidade total do tamanho e a quantidade de cada cor.');
    $('#cp-rateio-alert').addClass('d-none').text('');
    $('#cp-rateio-tamanho').closest('.col-12').find('label').text('Tamanho');
    $('#cp-rateio-qtde-total').closest('.col-12').removeClass('d-none');
    $('#cp-rateio-tamanho').val(tamanho.tamanho || '');
    $('#cp-rateio-qtde-total').val(parseInt(tamanho.qtde_total || 0, 10) || 0);

    const rows = coresAtivas.map(function (cor) {
        const originalIndex = (tamanho.cores || []).indexOf(cor);
        return '<tr data-color-index="' + originalIndex + '">' +
            '<td>' + escapeHtml(cor.cor || 'Cor ' + (originalIndex + 1)) + '</td>' +
            '<td><input class="form-control form-control-sm text-end cp-rateio-qtde" type="number" min="0" step="1" inputmode="numeric" value="' + escapeAttr(parseInt(cor.Qtde || 0, 10) || 0) + '"></td>' +
            '<td><input class="form-control form-control-sm text-end cp-rateio-percentual" inputmode="decimal" value="' + escapeAttr(formatPercentInput(cor.percentual || 0)) + '"></td>' +
            '</tr>';
    }).join('');

    $('#cp-rateio-content').html(
        '<div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-2">' +
        '<span class="text-muted small">Informe percentual ou quantidade por cor. O sistema recalcula o outro campo automaticamente.</span>' +
        '<button class="btn btn-sm btn-outline-primary" type="button" onclick="distribuirCpCompraRateioIgual()">Dividir igualmente</button>' +
        '</div>' +
        '<div class="table-responsive"><table class="table table-sm table-striped align-middle mb-0">' +
        '<thead><tr><th>Cor</th><th class="text-end" style="width: 140px;">Qtde</th><th class="text-end" style="width: 180px;">Percentual</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>'
    );
    updateCpCompraRateioModalTotal();
}

function updateCpCompraRateioModalTotal(event) {
    $('#cp-rateio-alert').addClass('d-none').text('');
    if (cpCompraRateioContext && cpCompraRateioContext.tamanhoIndex === null) {
        let totalItemPercentual = 0;
        $('#cp-rateio-content tbody tr').each(function () {
            totalItemPercentual = roundCpPercent(totalItemPercentual + parsePercentInput($(this).find('.cp-rateio-percentual').val()));
        });
        const validoItem = roundCpPercent(totalItemPercentual) === 100;
        $('#cp-rateio-total-percentual')
            .val(formatPercentInput(totalItemPercentual) + '%')
            .toggleClass('text-success', validoItem)
            .toggleClass('text-danger', !validoItem);
        return;
    }
    const qtdeTotal = Math.max(0, parseInt(String($('#cp-rateio-qtde-total').val() || '0').replace(/\D/g, ''), 10) || 0);
    const $rows = $('#cp-rateio-content tbody tr');
    const forcarQuantidade = event === 'quantidade';
    const $source = event && event.target ? $(event.target) : $();
    const percentuaisDigitados = [];
    let totalPercentual = 0;

    $rows.each(function () {
        const percentual = parsePercentInput($(this).find('.cp-rateio-percentual').val());
        percentuaisDigitados.push(percentual);
        totalPercentual = roundCpPercent(totalPercentual + percentual);
    });

    const atualizarPorPercentual = !forcarQuantidade && (!$source.length ||
        $source.hasClass('cp-rateio-percentual') ||
        ($source.is('#cp-rateio-qtde-total') && totalPercentual > 0));
    let qtdeAplicada = 0;

    if (atualizarPorPercentual) {
        $rows.each(function (index) {
            const percentual = percentuaisDigitados[index] || 0;
            let qtde = qtdeTotal > 0 ? Math.floor(qtdeTotal * percentual / 100) : 0;
            $(this).find('.cp-rateio-qtde').val(qtde);
            qtdeAplicada += qtde;
        });
        if ($rows.length && qtdeTotal > 0 && roundCpPercent(totalPercentual) === 100) {
            let sobra = qtdeTotal - qtdeAplicada;
            let rowIndex = 0;
            while (sobra > 0) {
                const $input = $rows.eq(rowIndex % $rows.length).find('.cp-rateio-qtde');
                $input.val((parseInt($input.val() || '0', 10) || 0) + 1);
                sobra -= 1;
                rowIndex += 1;
            }
            qtdeAplicada = qtdeTotal;
        }
    } else {
        const qties = [];
        $rows.each(function () {
            const qtde = Math.max(0, parseInt(String($(this).find('.cp-rateio-qtde').val() || '0').replace(/\D/g, ''), 10) || 0);
            qties.push(qtde);
            qtdeAplicada += qtde;
        });

        totalPercentual = 0;
        $rows.each(function (index) {
            const $row = $(this);
            const qtde = qties[index] || 0;
            const percentual = qtdeTotal > 0
                ? (qtdeAplicada === qtdeTotal && index === $rows.length - 1
                    ? roundCpPercentDisplay(100 - totalPercentual)
                    : roundCpPercentDisplay((qtde / qtdeTotal) * 100))
                : 0;
            totalPercentual = roundCpPercentDisplay(totalPercentual + percentual);
            $row.find('.cp-rateio-percentual').val(formatPercentInput(percentual));
        });

        if (qtdeAplicada !== qtdeTotal) {
            totalPercentual = qtdeTotal > 0 ? roundCpPercentDisplay((qtdeAplicada / qtdeTotal) * 100) : 0;
        }
    }

    const valido = qtdeTotal > 0 && qtdeAplicada === qtdeTotal && roundCpPercent(totalPercentual) === 100;
    $('#cp-rateio-total-percentual')
        .val(formatPercentInput(totalPercentual) + '%')
        .toggleClass('text-success', valido)
        .toggleClass('text-danger', !valido);
}

function distribuirCpCompraRateioIgual() {
    const $rows = $('#cp-rateio-content tbody tr');
    if (!$rows.length) {
        return;
    }
    if (cpCompraRateioContext && cpCompraRateioContext.tamanhoIndex === null) {
        $('#cp-rateio-alert').addClass('d-none').text('');
        const basePercentual = roundCpPercentDisplay(100 / $rows.length);
        let totalPercentualItem = 0;
        $rows.each(function (index) {
            const percentual = index === $rows.length - 1
                ? roundCpPercentDisplay(100 - totalPercentualItem)
                : basePercentual;
            totalPercentualItem = roundCpPercentDisplay(totalPercentualItem + percentual);
            $(this).find('.cp-rateio-percentual').val(formatPercentInput(percentual));
        });
        updateCpCompraRateioModalTotal();
        return;
    }
    const qtdeTotal = Math.max(0, parseInt(String($('#cp-rateio-qtde-total').val() || '0').replace(/\D/g, ''), 10) || 0);
    if (qtdeTotal <= 0) {
        $('#cp-rateio-alert').removeClass('d-none').text('Informe a quantidade total antes de dividir.');
        return;
    }
    $('#cp-rateio-alert').addClass('d-none').text('');
    const base = Math.floor(qtdeTotal / $rows.length);
    let restante = qtdeTotal - (base * $rows.length);
    let totalPercentual = 0;
    $rows.each(function (index) {
        const qtde = base + (restante > 0 ? 1 : 0);
        const percentual = index === $rows.length - 1
            ? roundCpPercentDisplay(100 - totalPercentual)
            : roundCpPercentDisplay((qtde / qtdeTotal) * 100);
        totalPercentual = roundCpPercentDisplay(totalPercentual + percentual);
        $(this).find('.cp-rateio-qtde').val(qtde);
        $(this).find('.cp-rateio-percentual').val(formatPercentInput(percentual));
        restante -= 1;
    });
    $('#cp-rateio-total-percentual')
        .val(formatPercentInput(totalPercentual) + '%')
        .toggleClass('text-success', roundCpPercentDisplay(totalPercentual) === 100)
        .toggleClass('text-danger', roundCpPercentDisplay(totalPercentual) !== 100);
}

function aplicarCpCompraRateio() {
    const context = cpCompraRateioContext;
    if (context && context.tamanhoIndex === null) {
        const item = cpCompraItens[context.itemIndex] || null;
        if (!item) {
            return;
        }
        const rateiosItem = {};
        let totalPercentualItem = 0;
        let invalidoItem = false;
        $('#cp-rateio-content tbody tr').each(function () {
            const corNome = String($(this).data('cor') || '').trim();
            const percentual = parsePercentInput($(this).find('.cp-rateio-percentual').val());
            if (percentual < 0 || percentual > 100) {
                invalidoItem = true;
            }
            rateiosItem[corNome] = percentual;
            totalPercentualItem = roundCpPercent(totalPercentualItem + percentual);
        });
        if (invalidoItem) {
            $('#cp-rateio-alert').removeClass('d-none').text('Cada percentual deve estar entre 0% e 100%.');
            return;
        }
        if (roundCpPercent(totalPercentualItem) !== 100) {
            $('#cp-rateio-alert').removeClass('d-none').text('O rateio das cores do item deve totalizar 100%. Total atual: ' + formatPercentInput(totalPercentualItem) + '%.');
            return;
        }
        applyCpCompraItemRateio(item, rateiosItem);
        cpCompraItensOpen[context.itemIndex] = true;
        (item.tamanhos || []).forEach(function (tamanho) {
            tamanho._aberto = true;
        });
        recalcCpCompraItem(item);
        renderCpCompraItens();
        recalcCpCompraTotal();
        const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('cp-rateio-modal'));
        $('#cp-rateio-modal').one('hidden.bs.modal', function () {
            focusCpCompraQuantidadeTamanho(context.itemIndex);
        });
        modal.hide();
        return;
    }
    const tamanho = context ? cpCompraItens[context.itemIndex]?.tamanhos?.[context.tamanhoIndex] : null;
    if (!tamanho) {
        return;
    }

    const qtdeTotal = Math.max(0, parseInt(String($('#cp-rateio-qtde-total').val() || '0').replace(/\D/g, ''), 10) || 0);
    let totalPercentual = 0;
    let totalQtdeCores = 0;
    const rateios = [];

    $('#cp-rateio-content tbody tr').each(function () {
        const corIndex = Number($(this).data('color-index'));
        const qtde = Math.max(0, parseInt(String($(this).find('.cp-rateio-qtde').val() || '0').replace(/\D/g, ''), 10) || 0);
        const percentual = parsePercentInput($(this).find('.cp-rateio-percentual').val());
        totalQtdeCores += qtde;
        totalPercentual = roundCpPercent(totalPercentual + percentual);
        rateios.push({
            corIndex: corIndex,
            qtde: qtde,
            percentual: percentual,
            invalido: percentual < 0 || percentual > 100
        });
    });

    if (qtdeTotal <= 0) {
        $('#cp-rateio-alert').removeClass('d-none').text('Informe a quantidade total do tamanho.');
        return;
    }
    if (totalQtdeCores !== qtdeTotal) {
        $('#cp-rateio-alert').removeClass('d-none').text('A soma das quantidades das cores deve bater com a quantidade total. Total informado: ' + qtdeTotal + '. Soma das cores: ' + totalQtdeCores + '.');
        return;
    }

    if (rateios.some(function (row) { return row.invalido; })) {
        $('#cp-rateio-alert').removeClass('d-none').text('Cada percentual deve estar entre 0% e 100%.');
        return;
    }
    if (roundCpPercent(totalPercentual) !== 100) {
        $('#cp-rateio-alert').removeClass('d-none').text('O rateio do tamanho deve totalizar 100%. Total atual: ' + formatPercentInput(totalPercentual) + '%.');
        return;
    }

    rateios.forEach(function (row) {
        if (tamanho.cores[row.corIndex]) {
            tamanho.cores[row.corIndex].Qtde = row.qtde;
            tamanho.cores[row.corIndex].percentual = row.percentual;
            delete tamanho.cores[row.corIndex]._qtde_manual;
        }
    });

    tamanho.qtde_total = qtdeTotal;
    cpCompraItensOpen[context.itemIndex] = true;
    tamanho._aberto = true;
    recalcCpCompraItem(cpCompraItens[context.itemIndex]);
    renderCpCompraItens();
    recalcCpCompraTotal();
    bootstrap.Modal.getOrCreateInstance(document.getElementById('cp-rateio-modal')).hide();
}

function confirmCpCompraItem(itemIndex) {
    syncCpCompraItensFromDom();
    const item = cpCompraItens[itemIndex] || null;
    if (!item) {
        return;
    }
    if (!item.referencia_fornecedor) {
        appAlert('Selecione a referência antes de confirmar o item.', 'warning');
        return;
    }

    item.item_confirmado = true;
    item.tamanhos = (item._pendingTamanhos && item._pendingTamanhos.length) ? item._pendingTamanhos : item.tamanhos;
    cascadeCpCompraItemEntrega(item, item.entrega || '');
    const rateioStatus = cpCompraItemRateioStatus(item);
    if (!rateioStatus.ok) {
        appAlert(rateioStatus.message + ' Não será possível informar rateio para este item enquanto houver divergência.', 'warning');
    }
    item._pendingTamanhos = [];
    cpCompraItensOpen[itemIndex] = false;
    recalcCpCompraItem(item);
    renderCpCompraItens();
    recalcCpCompraTotal();
}

function focusCpCompraQuantidadeTamanho(itemIndex) {
    setTimeout(function () {
        const $field = $('.cp-compra-tamanho-field[data-item-index="' + itemIndex + '"][data-field="qtde_total"]').first();
        if ($field.length) {
            $field.trigger('focus').select();
        }
    }, 80);
}

function aplicarCpCompraPrecoPropostoMedio(itemIndex, tamanhoIndex) {
    syncCpCompraItensFromDom();
    const item = cpCompraItens[itemIndex] || null;
    const tamanho = item?.tamanhos?.[tamanhoIndex] || null;
    if (!item || !tamanho || cpCompraReadonly || String(tamanho.Sts) === '0') {
        return;
    }
    const $field = $('.cp-preco-proposto-medio[data-item-index="' + itemIndex + '"][data-size-index="' + tamanhoIndex + '"]');
    const preco = roundCpMoney(parseMoneyInput($field.val()));
    if (preco <= 0) {
        appAlert('Informe o preço proposto médio antes de aplicar.', 'warning');
        $field.trigger('focus');
        return;
    }

    (tamanho.cores || []).forEach(function (cor) {
        cor.preco_proposta = preco;
    });
    cpCompraItensOpen[itemIndex] = true;
    tamanho._aberto = true;
    recalcCpCompraItem(item);
    updateCpCompraNestedDisplays(itemIndex);
    $('#cp-compras-form [name="ValorTotalPedido"]').val(formatMoneyInput(sumCpCompraTotal()));
    updateCpCompraResumoPedido();
}

function toggleCpCompraBulkEdit(itemIndex) {
    syncCpCompraItensFromDom();
    const item = cpCompraItens[itemIndex] || null;
    if (!item || cpCompraReadonly) {
        return;
    }
    item._bulk_edit_open = item._bulk_edit_open !== true;
    cpCompraItensOpen[itemIndex] = true;
    renderCpCompraItens();
}

function toggleCpCompraBulkDestino(itemIndex, tamanhoIndex, checked) {
    const tamanho = cpCompraItens[itemIndex]?.tamanhos?.[tamanhoIndex];
    if (tamanho) {
        tamanho._bulk_selected = checked === true;
    }
}

function selecionarTodosCpCompraBulk(itemIndex) {
    const item = cpCompraItens[itemIndex] || null;
    if (!item) {
        return;
    }
    const tamanhosAtivos = (item.tamanhos || []).filter(function (tamanho) {
        return String(tamanho.Sts) !== '0';
    });
    const todosSelecionados = tamanhosAtivos.length > 0 && tamanhosAtivos.every(function (tamanho) {
        return tamanho._bulk_selected === true;
    });
    const proximoEstado = !todosSelecionados;
    (item.tamanhos || []).forEach(function (tamanho) {
        tamanho._bulk_selected = String(tamanho.Sts) !== '0' && proximoEstado;
    });
    cpCompraItensOpen[itemIndex] = true;
    renderCpCompraItens();
}

function calcularAplicarCpCompraBulk(itemIndex) {
    const item = cpCompraItens[itemIndex];
    if (!item || cpCompraReadonly) {
        return;
    }
    const $item = $('.cp-compra-item[data-item-index="' + itemIndex + '"]');
    const $preco = $item.find('.cp-bulk-preco');
    const preco = roundCpMoney(parseMoneyInput($preco.val()));
    if (!Number.isFinite(preco) || preco <= 0) {
        appAlert('Informe um preço proposto maior que zero para calcular.', 'warning');
        $preco.trigger('focus');
        return;
    }
    const markups = cpCompraHeaderMarkups();
    if (!Number.isFinite(markups.total) || !Number.isFinite(markups.franquia) || markups.total <= 0 || markups.franquia <= 0) {
        appAlert('Informe Markup Franquia e Markup Total maiores que zero para calcular.', 'warning');
        return;
    }
    if (!(item.tamanhos || []).some(function (tamanho) { return tamanho._bulk_selected === true; })) {
        appAlert('Selecione ao menos um tamanho de destino.', 'warning');
        return;
    }
    const precos = { preco_proposta: preco };
    applyCpCompraDetailMarkups(precos, markups, true);
    $item.find('.cp-bulk-franqueado').val(formatMoneyInput(precos.preco_franqueado));
    $item.find('.cp-bulk-loja').val(formatMoneyInput(precos.preco_loja));
    aplicarCpCompraBulk(itemIndex);
}

function aplicarCpCompraBulk(itemIndex) {
    syncCpCompraItensFromDom();
    const item = cpCompraItens[itemIndex] || null;
    if (!item || cpCompraReadonly) {
        return;
    }
    const $item = $('.cp-compra-item[data-item-index="' + itemIndex + '"]');
    const qtdeRaw = String($item.find('.cp-bulk-qtde').val() || '').trim();
    const precoRaw = String($item.find('.cp-bulk-preco').val() || '').trim();
    const franqueadoRaw = String($item.find('.cp-bulk-franqueado').val() || '').trim();
    const lojaRaw = String($item.find('.cp-bulk-loja').val() || '').trim();
    const alterarQtde = qtdeRaw !== '';
    const alterarPreco = precoRaw !== '';
    const alterarFranqueado = franqueadoRaw !== '';
    const alterarLoja = lojaRaw !== '';
    if (!alterarQtde && !alterarPreco && !alterarFranqueado && !alterarLoja) {
        appAlert('Informe quantidade, preÃ§o proposto, franqueado ou loja antes de aplicar.', 'warning');
        return;
    }
    const qtde = alterarQtde ? Math.max(0, parseInt(qtdeRaw.replace(/\D/g, ''), 10) || 0) : null;
    const preco = alterarPreco ? roundCpMoney(parseMoneyInput(precoRaw)) : null;
    const franqueado = alterarFranqueado ? roundCpMoney(parseMoneyInput(franqueadoRaw)) : null;
    const loja = alterarLoja ? roundCpMoney(parseMoneyInput(lojaRaw)) : null;
    const destinos = (item.tamanhos || []).filter(function (tamanho) {
        return tamanho._bulk_selected === true;
    });
    if (!destinos.length) {
        appAlert('Selecione ao menos um tamanho de destino.', 'warning');
        return;
    }
    destinos.forEach(function (tamanho) {
        if (alterarQtde) {
            aplicarCpCompraQuantidadeTamanho(tamanho, qtde);
        }
        if (alterarPreco) {
            (tamanho.cores || []).forEach(function (cor) {
                cor.preco_proposta = preco;
            });
        }
        if (alterarFranqueado) {
            (tamanho.cores || []).forEach(function (cor) {
                cor.preco_franqueado = franqueado;
                cor._preco_franqueado_manual = true;
            });
        }
        if (alterarLoja) {
            (tamanho.cores || []).forEach(function (cor) {
                cor.preco_loja = loja;
                cor._preco_loja_manual = true;
            });
        }
        tamanho._bulk_selected = false;
        tamanho._aberto = true;
    });
    cpCompraItensOpen[itemIndex] = true;
    recalcCpCompraItem(item);
    renderCpCompraItens();
    recalcCpCompraTotal();
}

function aplicarCpCompraQuantidadeTamanho(tamanho, qtdeTotal) {
    const coresAtivas = (tamanho.cores || []).filter(function (cor) {
        return String(cor.Sts) !== '0' || qtdeTotal > 0;
    });
    if (!coresAtivas.length) {
        tamanho.qtde_total = 0;
        tamanho.Sts = 0;
        return;
    }
    const pesos = cpCompraPesosDistribuicao(coresAtivas);
    let restante = qtdeTotal;
    coresAtivas.forEach(function (cor, index) {
        const qtde = index === coresAtivas.length - 1
            ? restante
            : Math.floor(qtdeTotal * pesos[index]);
        cor.Qtde = Math.max(0, qtde);
        restante -= cor.Qtde;
    });
    (tamanho.cores || []).forEach(function (cor) {
        cor.Sts = Number(cor.Qtde || 0) > 0 ? 1 : 0;
        cor._qtde_manual = true;
    });
    tamanho.qtde_total = qtdeTotal;
    updateCpCompraTamanhoStatusFromCores(tamanho);
    if (qtdeTotal <= 0) {
        tamanho.Sts = 0;
    }
}

function cpCompraPesosDistribuicao(cores) {
    const qtdeAtual = cores.reduce(function (total, cor) {
        return total + Math.max(0, parseInt(Number(cor.Qtde || 0), 10) || 0);
    }, 0);
    let base = qtdeAtual > 0
        ? cores.map(function (cor) { return Math.max(0, parseInt(Number(cor.Qtde || 0), 10) || 0); })
        : cores.map(function (cor) {
            const inicial = Math.max(0, parseInt(Number(cor._initial_qtde || 0), 10) || 0);
            return inicial > 0 ? inicial : Math.max(0, Number(cor.percentual || 0));
        });
    let total = base.reduce(function (sum, value) { return sum + Number(value || 0); }, 0);
    if (total <= 0) {
        base = cores.map(function () { return 1; });
        total = base.length;
    }
    return base.map(function (value) {
        return Number(value || 0) / total;
    });
}

function removeCpCompraItem(itemIndex) {
    syncCpCompraItensFromDom();
    appConfirm('Excluir este item?', function () {
        const openBefore = Object.assign({}, cpCompraItensOpen);
        const activeTabsBefore = Object.assign({}, cpCompraItemActiveTabs);
        cpCompraItens.splice(itemIndex, 1);
        cpCompraItensOpen = {};
        cpCompraItemActiveTabs = {};
        cpCompraItens.forEach(function (_item, index) {
            const previousIndex = index >= itemIndex ? index + 1 : index;
            cpCompraItensOpen[index] = openBefore[previousIndex] === true;
            cpCompraItemActiveTabs[index] = activeTabsBefore[previousIndex] || 'dados';
        });
        renderCpCompraItens();
        recalcCpCompraTotal();
    });
}

function removeCpCompraTamanho(itemIndex, tamanhoIndex) {
    syncCpCompraItensFromDom();
    appConfirm('Excluir este tamanho?', function () {
        cpCompraItens[itemIndex]?.tamanhos?.splice(tamanhoIndex, 1);
        cpCompraItensOpen[itemIndex] = true;
        renderCpCompraItens();
        recalcCpCompraTotal();
    });
}

function removeCpCompraCor(itemIndex, tamanhoIndex, corIndex) {
    syncCpCompraItensFromDom();
    appConfirm('Excluir esta cor?', function () {
        cpCompraItens[itemIndex]?.tamanhos?.[tamanhoIndex]?.cores?.splice(corIndex, 1);
        cpCompraItensOpen[itemIndex] = true;
        if (cpCompraItens[itemIndex]?.tamanhos?.[tamanhoIndex]) {
            cpCompraItens[itemIndex].tamanhos[tamanhoIndex]._aberto = true;
        }
        renderCpCompraItens();
        recalcCpCompraTotal();
    });
}

function syncCpCompraItensFromDom() {
    $('.cp-compra-field').each(function () {
        const $field = $(this);
        const itemIndex = Number($field.data('item-index'));
        const detailIndexRaw = $field.attr('data-detail-index');
        const name = $field.data('field');
        const value = $field.val();
        if (!cpCompraItens[itemIndex]) {
            return;
        }
        if (detailIndexRaw !== undefined) {
            return;
        }
        cpCompraItens[itemIndex][name] = normalizeCpCompraValue(name, value);
    });

    $('.cp-compra-tamanho-field, .cp-compra-cor-field').each(function () {
        const $field = $(this);
        const item = cpCompraItens[Number($field.data('item-index'))];
        const tamanho = item?.tamanhos?.[Number($field.data('size-index'))];
        if (!tamanho) {
            return;
        }
        const corIndexRaw = $field.attr('data-color-index');
        const target = corIndexRaw === undefined ? tamanho : tamanho.cores[Number(corIndexRaw)];
        if (target) {
            target[$field.data('field')] = normalizeCpCompraValue($field.data('field'), $field.val());
        }
    });

    cpCompraItens.forEach(function (item) {
        cascadeCpCompraItemEntrega(item, item.entrega || '');
        recalcCpCompraItem(item);
    });
}

function normalizeCpCompraValue(name, value) {
    if (name === 'Qtde' || name === 'qtde_total' || name === 'total_qtde' || name === 'Itens') {
        return parseInt(String(value || '0').replace(/\D/g, ''), 10) || 0;
    }
    if (name === 'percentual') {
        return parsePercentInput(value);
    }
    const moneyColumns = ['total_produto', 'preco_fornecedor', 'preco_proposta', 'valor_total_produto', 'preco_franqueado', 'preco_loja'];
    if (moneyColumns.includes(name)) {
        return parseMoneyInput(value);
    }
    const numeric = ['Foto', 'Sts', 'markup_franquia', 'markup_loja', 'markup_total', 'valor_total'];
    if (numeric.includes(name)) {
        return Number(String(value || '0').replace(',', '.')) || 0;
    }
    return value || '';
}

function recalcCpCompraItem(item) {
    let totalItem = 0;
    let totalQtdeItem = 0;
    const markups = cpCompraHeaderMarkups();
    (item.tamanhos || []).forEach(function (tamanho) {
        if (String(item.Sts) === '0') {
            tamanho.Sts = 0;
            tamanho.qtde_total = 0;
        } else if ((tamanho.cores || []).length) {
            updateCpCompraTamanhoStatusFromCores(tamanho);
        }
        const tamanhoAtivo = String(tamanho.Sts) !== '0';
        if (!tamanhoAtivo) {
            tamanho.qtde_total = 0;
        }
        const coresAtivas = (tamanho.cores || []).filter(function (cor) {
            return tamanhoAtivo && String(cor.Sts) !== '0';
        });
        const totalPercentual = cpCompraTamanhoPercentualTotal(tamanho);
        const temRateioItem = roundCpPercent(totalPercentual) > 0;
        const totalQtde = Math.max(0, parseInt(Number(tamanho.qtde_total || 0), 10) || 0);
        const temQtdeManual = coresAtivas.some(function (cor) {
            return cor._qtde_manual === true;
        });
        let qtdeAplicada = 0;

        (tamanho.cores || []).forEach(function (cor) {
            if (!tamanhoAtivo || String(cor.Sts) === '0') {
                cor.Qtde = 0;
            } else if (temQtdeManual) {
                cor.Qtde = Math.max(0, parseInt(Number(cor.Qtde || 0), 10) || 0);
            } else if (coresAtivas.length && (!temRateioItem || roundCpPercent(totalPercentual) !== 100)) {
                cor.Qtde = Math.floor(totalQtde / coresAtivas.length);
            } else {
                cor.Qtde = Math.floor(totalQtde * Number(cor.percentual || 0) / 100);
            }
            qtdeAplicada += Number(cor.Qtde || 0);
        });
        if (!temQtdeManual && coresAtivas.length && (!temRateioItem || roundCpPercent(totalPercentual) === 100)) {
            let sobra = totalQtde - qtdeAplicada;
            let corSobraIndex = 0;
            while (sobra > 0) {
                coresAtivas[corSobraIndex % coresAtivas.length].Qtde += 1;
                sobra -= 1;
                corSobraIndex += 1;
            }
        }
        if (temQtdeManual) {
            tamanho.qtde_total = qtdeAplicada;
        }
        let totalTamanho = 0;
        (tamanho.cores || []).forEach(function (cor) {
            if (cor._aplicar_markup_inicial === true) {
                applyCpCompraDetailMarkups(cor, markups, true);
                delete cor._aplicar_markup_inicial;
            }
            cor.valor_total_produto = (!tamanhoAtivo || String(cor.Sts) === '0')
                ? 0
                : roundCpMoney(Number(cor.Qtde || 0) * Number(cor.preco_proposta || 0));
            totalTamanho += Number(cor.valor_total_produto || 0);
        });
        tamanho.valor_total = roundCpMoney(totalTamanho);
        tamanho.Itens = coresAtivas.length;
        tamanho.markup_franquia = roundCpMoney(markups.franquia || 0);
        tamanho.markup_loja = roundCpMoney(markups.franqueadora || 0);
        const totalQtdeCores = (tamanho.cores || []).reduce(function (sum, cor) {
            return sum + (String(cor.Sts) !== '0' ? Math.max(0, parseInt(Number(cor.Qtde || 0), 10) || 0) : 0);
        }, 0);
        totalQtdeItem += tamanhoAtivo ? (totalQtdeCores || Math.max(0, parseInt(Number(tamanho.qtde_total || 0), 10) || 0)) : 0;
        totalItem += totalTamanho;
    });
    item.total_qtde = totalQtdeItem;
    item.total_produto = roundCpMoney(totalItem);
}

function applyCpCompraDetailMarkups(detail, markups, force) {
    const precoProposta = Number(detail.preco_proposta || 0);
    detail.markup_franquia = roundCpMoney(markups.franquia || 0);
    detail.markup_loja = roundCpMoney(markups.franqueadora || 0);
    detail.markup_total = roundCpMoney(markups.total || 0);
    if (force === true || detail._preco_loja_manual !== true) {
        detail.preco_loja = roundCpMoney(precoProposta * Number(detail.markup_total || 0));
    }
    if (force === true || detail._preco_franqueado_manual !== true) {
        detail.preco_franqueado = Number(detail.markup_franquia || 0) > 0
            ? roundCpMoney(Number(detail.preco_loja || 0) / Number(detail.markup_franquia || 0))
            : 0;
    }
}

function updateCpCompraNestedDisplays(itemIndex) {
    const item = cpCompraItens[itemIndex] || null;
    if (!item) {
        return;
    }
    (item.tamanhos || []).forEach(function (tamanho, tamanhoIndex) {
        const $tamanho = $('.cp-compra-tamanho[data-item-index="' + itemIndex + '"][data-size-index="' + tamanhoIndex + '"]');
        const rateio = cpCompraTamanhoPercentualTotal(tamanho);
        const rateioModo = cpCompraItemRateioModo(item);
        const tamanhoInativo = String(tamanho.Sts) === '0';
        const rateioValido = !tamanhoInativo && roundCpPercent(rateio) === 100;
        $tamanho.find('.cp-tamanho-rateio-total')
            .val(rateioModo)
            .toggleClass('text-muted', tamanhoInativo)
            .toggleClass('text-success', rateioValido)
            .toggleClass('text-danger', !tamanhoInativo && !rateioValido);
        const $tamanhoStatus = $tamanho.find('.cp-compra-tamanho-field[data-field="Sts"]');
        $tamanhoStatus.val(String(tamanho.Sts));
        updateCpCompraStatusToggleVisual($tamanhoStatus.closest('.cp-status-toggle'), tamanho.Sts);
        $tamanho.find('.cp-tamanho-summary-qtde').text(tamanho.qtde_total || 0);
        $tamanho.find('.cp-compra-tamanho-field[data-field="qtde_total"]').val(parseInt(tamanho.qtde_total || 0, 10));
        $tamanho.find('.cp-tamanho-summary-rateio')
            .text(rateioModo)
            .toggleClass('text-muted', tamanhoInativo)
            .toggleClass('text-success', rateioValido)
            .toggleClass('text-danger', !tamanhoInativo && !rateioValido);
        $tamanho.find('.cp-tamanho-summary-total').text('R$ ' + formatMoneyBr(tamanho.valor_total || 0));
        $tamanho.find('.cp-compra-tamanho-field[data-field="valor_total"]').val(formatMoneyInput(tamanho.valor_total || 0));
        const medias = cpCompraTamanhoMedias(tamanho);
        $tamanho.find('.cp-tamanho-summary-preco-fornecedor')
            .text('R$ ' + formatMoneyBr(medias.preco_fornecedor || 0))
            .toggleClass('cp-preco-medio-diferente', medias.diff.preco_fornecedor);
        $tamanho.find('.cp-tamanho-summary-preco-proposta')
            .text('R$ ' + formatMoneyBr(medias.preco_proposta || 0))
            .toggleClass('cp-preco-medio-diferente', medias.diff.preco_proposta);
        $tamanho.find('.cp-tamanho-summary-preco-franqueado')
            .text('R$ ' + formatMoneyBr(medias.preco_franqueado || 0))
            .toggleClass('cp-preco-medio-diferente', medias.diff.preco_franqueado);
        $tamanho.find('.cp-tamanho-summary-preco-loja')
            .text('R$ ' + formatMoneyBr(medias.preco_loja || 0))
            .toggleClass('cp-preco-medio-diferente', medias.diff.preco_loja);
        (tamanho.cores || []).forEach(function (cor, corIndex) {
            const $cor = $('.cp-compra-cor[data-item-index="' + itemIndex + '"][data-size-index="' + tamanhoIndex + '"][data-color-index="' + corIndex + '"]');
            $cor.find('.cp-compra-cor-field[data-field="Qtde"]').val(parseInt(cor.Qtde || 0, 10));
            $cor.find('.cp-compra-cor-field[data-field="preco_proposta"]').val(formatMoneyInput(cor.preco_proposta || 0));
            $cor.find('.cp-compra-cor-field[data-field="preco_franqueado"]').val(formatMoneyInput(cor.preco_franqueado || 0));
            $cor.find('.cp-compra-cor-field[data-field="preco_loja"]').val(formatMoneyInput(cor.preco_loja || 0));
            $cor.find('.cp-compra-cor-field[data-field="valor_total_produto"]').val(formatMoneyInput(cor.valor_total_produto || 0));
            const $corStatus = $cor.find('.cp-compra-cor-field[data-field="Sts"]');
            $corStatus.val(String(cor.Sts));
            updateCpCompraStatusToggleVisual($corStatus.closest('.cp-status-toggle'), cor.Sts);
            $cor.find('.cp-cor-summary-percentual').text(formatPercentInput(cor.percentual || 0) + '%');
            $cor.find('.cp-cor-summary-qtde').text(parseInt(cor.Qtde || 0, 10));
            $cor.find('.cp-cor-summary-preco-proposta').text('R$ ' + formatMoneyBr(cor.preco_proposta || 0));
            $cor.find('.cp-cor-summary-preco-fornecedor').text('R$ ' + formatMoneyBr(cor.preco_fornecedor || 0));
            $cor.find('.cp-cor-summary-preco-franqueado').text('R$ ' + formatMoneyBr(cor.preco_franqueado || 0));
            $cor.find('.cp-cor-summary-preco-loja').text('R$ ' + formatMoneyBr(cor.preco_loja || 0));
            $cor.find('.cp-cor-summary-total').text('R$ ' + formatMoneyBr(cor.valor_total_produto || 0));
        });
    });
    updateCpCompraItemTotalDisplay(itemIndex);
}

function recalcCpCompraTotal() {
    syncCpCompraItensFromDom();
    cpCompraItens.forEach(function (_item, itemIndex) {
        updateCpCompraNestedDisplays(itemIndex);
    });
    $('#cp-compras-form [name="ValorTotalPedido"]').val(formatMoneyInput(sumCpCompraTotal()));
    updateCpCompraResumoPedido();
}

function sumCpCompraTotal() {
    let total = 0;
    cpCompraItens.forEach(function (item) {
        total += Number(item.total_produto || 0);
    });
    return total;
}

function cpCompraItemPecas(item) {
    if (!item || String(item.Sts) === '0') {
        return 0;
    }
    return (item.tamanhos || []).reduce(function (total, tamanho) {
        if (String(tamanho.Sts) === '0') {
            return total;
        }
        const cores = tamanho.cores || [];
        if (cores.length) {
            return total + cores.reduce(function (sum, cor) {
                return sum + (String(cor.Sts) !== '0' ? Math.max(0, parseInt(Number(cor.Qtde || 0), 10) || 0) : 0);
            }, 0);
        }
        return total + Math.max(0, parseInt(Number(tamanho.qtde_total || 0), 10) || 0);
    }, 0);
}

function updateCpCompraResumoPedido() {
    const resumo = cpCompraItens.reduce(function (acc, item) {
        const itemAtivo = String(item.Sts) !== '0';
        acc.itens.total += 1;
        if (itemAtivo) {
            acc.itens.ativos += 1;
            acc.pecas += cpCompraItemPecas(item);
        } else {
            acc.itens.inativos += 1;
        }
        (item.tamanhos || []).forEach(function (tamanho) {
            const tamanhoAtivo = itemAtivo && String(tamanho.Sts) !== '0';
            acc.tamanhos.total += 1;
            if (tamanhoAtivo) {
                acc.tamanhos.ativos += 1;
            } else {
                acc.tamanhos.inativos += 1;
            }
            (tamanho.cores || []).forEach(function (cor) {
                const corAtiva = tamanhoAtivo && String(cor.Sts) !== '0';
                acc.cores.total += 1;
                if (corAtiva) {
                    acc.cores.ativas += 1;
                } else {
                    acc.cores.inativas += 1;
                }
            });
        });
        return acc;
    }, {
        itens: { total: 0, ativos: 0, inativos: 0 },
        pecas: 0,
        tamanhos: { total: 0, ativos: 0, inativos: 0 },
        cores: { total: 0, ativas: 0, inativas: 0 }
    });

    $('#cp-resumo-pecas').text(resumo.pecas.toLocaleString('pt-BR', { maximumFractionDigits: 0 }));
    $('#cp-resumo-itens-total').text(resumo.itens.total.toLocaleString('pt-BR'));
    $('#cp-resumo-itens-ativos').text(resumo.itens.ativos.toLocaleString('pt-BR'));
    $('#cp-resumo-itens-inativos').text(resumo.itens.inativos.toLocaleString('pt-BR'));
    $('#cp-resumo-tamanhos-total').text(resumo.tamanhos.total.toLocaleString('pt-BR'));
    $('#cp-resumo-tamanhos-ativos').text(resumo.tamanhos.ativos.toLocaleString('pt-BR'));
    $('#cp-resumo-tamanhos-inativos').text(resumo.tamanhos.inativos.toLocaleString('pt-BR'));
    $('#cp-resumo-cores-total').text(resumo.cores.total.toLocaleString('pt-BR'));
    $('#cp-resumo-cores-ativas').text(resumo.cores.ativas.toLocaleString('pt-BR'));
    $('#cp-resumo-cores-inativas').text(resumo.cores.inativas.toLocaleString('pt-BR'));
    $('#cp-resumo-total').text('R$ ' + formatMoneyBr(sumCpCompraTotal()));
    updateCpCompraWorkflowButtonsFromForm();
}

function parseMoneyInput(value) {
    if (typeof value === 'number') {
        return value;
    }
    const raw = String(value || '').replace(/\D/g, '');
    if (raw === '') {
        return 0;
    }
    return Number(raw) / 100;
}

function formatMoneyInput(value) {
    return parseMoneyInput(value).toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function normalizeCpCompraStatuses() {
    let inativouItemSemQuantidade = false;
    cpCompraItens.forEach(function (item) {
        const estavaAtivo = String(item.Sts) !== '0';
        const itemAtivo = estavaAtivo && (item.tamanhos || []).some(function (tamanho) {
            return String(tamanho.Sts) !== '0' && (tamanho.cores || []).some(function (cor) {
                return String(cor.Sts) !== '0' && parseInt(Number(cor.Qtde || 0), 10) > 0;
            });
        });
        inativouItemSemQuantidade = inativouItemSemQuantidade || (estavaAtivo && !itemAtivo);

        (item.tamanhos || []).forEach(function (tamanho) {
            const tamanhoAtivo = itemAtivo && String(tamanho.Sts) !== '0';
            let coresAtivas = 0;

            (tamanho.cores || []).forEach(function (cor) {
                const corAtiva = tamanhoAtivo && String(cor.Sts) !== '0';
                const qtde = Math.max(0, parseInt(Number(cor.Qtde || 0), 10) || 0);
                if (!corAtiva) {
                    cor.Sts = 0;
                    cor.Qtde = 0;
                    cor.valor_total_produto = 0;
                    delete cor._qtde_manual;
                    return;
                }

                cor.Sts = 1;
                cor.Qtde = qtde;
                coresAtivas += 1;
            });

            if (!tamanhoAtivo || coresAtivas === 0) {
                tamanho.Sts = 0;
                tamanho.qtde_total = 0;
                tamanho.valor_total = 0;
                tamanho.Itens = 0;
            } else {
                tamanho.Sts = 1;
                tamanho.Itens = coresAtivas;
            }
        });

        if (!itemAtivo) {
            item.Sts = 0;
            item.total_qtde = 0;
            item.total_produto = 0;
        } else {
            item.Sts = 1;
        }
    });
    return inativouItemSemQuantidade;
}

function validarCpCompraForm($form) {
    window.cpCompraRateioWarnings = [];
    if (!$form.find('[name="cd_id"]').val()) {
        return 'Informe o CD.';
    }
    if (!$form.find('[name="empresa_id"]').val()) {
        return 'Informe a empresa.';
    }
    if (!$form.find('[name="Fornecedor_id"]').val()) {
        return 'Informe o fornecedor.';
    }
    if (!$form.find('[name="DataPedido"]').val()) {
        return 'Informe a data do pedido.';
    }
    if (!cpCompraItens.length) {
        return 'Informe ao menos um item.';
    }
    const unconfirmedIndex = cpCompraItens.findIndex(function (item) {
        return !item.item_confirmado;
    });
    if (unconfirmedIndex >= 0) {
        return 'Confirme ou exclua o item ' + (unconfirmedIndex + 1) + ' antes de salvar.';
    }
    const referencias = {};
    for (let index = 0; index < cpCompraItens.length; index++) {
        const item = cpCompraItens[index];
        const referencia = String(item.referencia_fornecedor || '').trim();
        if (!referencia) {
            continue;
        }
        if (referencias[referencia]) {
            return 'A referência ' + referencia + ' já foi incluída neste pedido. Remova o item duplicado antes de salvar.';
        }
        referencias[referencia] = true;

        const itemAtivo = String(item.Sts) !== '0';
        if (!itemAtivo) {
            continue;
        }
        if (!(item.tamanhos || []).length) {
            return 'Informe ao menos um tamanho para a referência ' + referencia + '.';
        }
        const tamanhosUsados = {};
        for (let tamanhoIndex = 0; tamanhoIndex < item.tamanhos.length; tamanhoIndex++) {
            const tamanho = item.tamanhos[tamanhoIndex];
            const tamanhoAtivo = String(tamanho.Sts) !== '0';
            if (!tamanhoAtivo) {
                continue;
            }
            const nomeTamanho = String(tamanho.tamanho || '').trim();
            if (!nomeTamanho) {
                return 'Informe o tamanho ' + (tamanhoIndex + 1) + ' da referência ' + referencia + '.';
            }
            if (tamanhosUsados[nomeTamanho]) {
                return 'O tamanho ' + nomeTamanho + ' está duplicado na referência ' + referencia + '.';
            }
            tamanhosUsados[nomeTamanho] = true;
            const coresAtivas = (tamanho.cores || []).filter(function (cor) {
                return String(cor.Sts) !== '0';
            });
            if (!coresAtivas.length) {
                return 'Item ' + referencia + ', tamanho ' + nomeTamanho + ': informe ao menos uma cor ativa.';
            }
            const coresUsadas = {};
            for (let corIndex = 0; corIndex < coresAtivas.length; corIndex++) {
                const nomeCor = String(coresAtivas[corIndex].cor || '').trim();
                if (!nomeCor) {
                    return 'Item ' + referencia + ', tamanho ' + nomeTamanho + ': informe todas as cores.';
                }
                if (coresUsadas[nomeCor]) {
                    return 'Item ' + referencia + ', tamanho ' + nomeTamanho + ', cor ' + nomeCor + ': cor duplicada.';
                }
                coresUsadas[nomeCor] = true;
            }
        }
    }
    return '';
}

function roundCpMoney(value) {
    return Math.round((Number(value) || 0) * 100) / 100;
}

function formatDateBr(value) {
    if (!value) {
        return '';
    }
    const parts = String(value).split('-');
    if (parts.length !== 3) {
        return value;
    }
    return parts[2] + '/' + parts[1] + '/' + parts[0];
}

function padDatePart(value) {
    return String(value).padStart(2, '0');
}

function cpCompraBrowserLocalDateTime() {
    const now = new Date();
    const date = [
        now.getFullYear(),
        padDatePart(now.getMonth() + 1),
        padDatePart(now.getDate())
    ].join('-');
    const time = [
        padDatePart(now.getHours()),
        padDatePart(now.getMinutes()),
        padDatePart(now.getSeconds())
    ].join(':');
    return {
        date: date,
        dateTime: date + ' ' + time
    };
}

function formatDateTimeBr(value) {
    if (!value) {
        return '';
    }
    const normalized = String(value).replace('T', ' ');
    const parts = normalized.split(' ');
    const date = formatDateBr(parts[0] || '');
    const time = (parts[1] || '').slice(0, 5);
    return [date, time].filter(Boolean).join(' ');
}

function formatDateTimeSecondsBr(value) {
    if (!value) {
        return '';
    }
    const normalized = String(value).replace('T', ' ');
    const parts = normalized.split(' ');
    const date = formatDateBr(parts[0] || '');
    const time = (parts[1] || '').slice(0, 8);
    return [date, time].filter(Boolean).join(' ');
}

function formatMoneyBr(value) {
    return Number(value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function initProdutos() {
    const config = window.produtosConfig;
    const decimalValue = node => node?.hasAttribute('data-decimal-places') ? window.AllopDecimal.canonical(node) : (node?.value || '');
    const decimalData = form => {
        const data = Object.fromEntries(new FormData(form));
        form.querySelectorAll('[data-decimal-places][name]').forEach(node => { data[node.name] = decimalValue(node); });
        return data;
    };
    const $form = $('#produtos-form');
    const $grid = $('#produtos-grid');
    let page = 1;
    let loading = false;
    let loaded = !config.id;

    function endpoint(action, extra) {
        return config.api + '?' + $.param(Object.assign({ cadastro: config.entity, action }, extra || {}));
    }

    function error(xhr) {
        appAlert(xhr.responseJSON?.message || 'Não foi possível concluir a operação.', 'danger');
    }

    $('.produtos-select').each(function () {
        const $select = $(this);
        $select.select2({
            width: '100%', placeholder: $select.data('placeholder') || 'Selecione', allowClear: true,
            ajax: {
                url: endpoint('options', { field: $select.data('field') }), dataType: 'json', delay: 250,
                data: params => ({ q: params.term || '', Grupo: $('#produto-Grupo').val() || '' }),
                processResults: response => ({ results: response.results || [] })
            }
        });
    });

    function valueText(column, value) {
        if (['Inclusao', 'Alteracao', 'Usuario'].includes(column) && (value === null || value === undefined || value === '' || String(value).startsWith('0000-00-00'))) return '—';
        if (value === null || value === undefined) return '';
        if (/^Preco(?:Compra|Venda)/.test(column)) return formatMoneyBr(value);
        if (['Inclusao', 'Alteracao', 'DataAtualizacao', 'DataVoltaAtualizacao'].includes(column)) return formatDateBr(String(value).slice(0, 10));
        return String(value);
    }

    function formLink(id, readOnly) {
        return 'produtos_form.php?' + $.param({ cadastro: config.entity, id, consulta: readOnly ? 1 : 0 });
    }

    function loadGrid(targetPage) {
        if (loading) return;
        loading = true;
        $('#produtos-anterior, #produtos-proxima').prop('disabled', true);
        const query = $('#produtos-filtro').serializeArray();
        query.push({ name: 'page', value: targetPage });
        $.getJSON(endpoint('list'), $.param(query)).done(response => {
            page = response.page;
            $grid.empty();
            $('#produtos-selecionar-todos').prop('checked', false);
            for (const row of response.data) {
                const $tr = $('<tr>');
                if (config.selectable) {
                    $tr.append($('<td>').attr('data-label', 'Selecionar').append($('<input type="checkbox" class="produtos-selecao">').val(row[config.key]).attr('aria-label', 'Selecionar ' + row[config.key])));
                }
                config.columns.forEach((column, index) => {
                    $('<td>').attr('data-label', config.labels[index]).text(valueText(column, row[column + '_text'] ?? row[column])).appendTo($tr);
                });
                const $actions = $('<div class="produtos-row-actions">');
                const $actionCell = $('<td class="text-end">').attr('data-label', 'Ações').append($actions);
                $('<a class="btn btn-sm btn-outline-secondary btn-view me-1">').attr('href', formLink(row[config.key], true)).text('Consultar').appendTo($actions);
                if (config.editable && config.canEdit) {
                    $('<a class="btn btn-sm btn-orange btn-edit me-1">').attr('href', formLink(row[config.key], false)).text('Editar').appendTo($actions);
                }
                if (config.editable && config.canDelete) {
                    $('<button class="btn btn-sm btn-outline-danger btn-delete" type="button">').text('Excluir').on('click', function () {
                        if (!confirm('Excluir este registro? Cadastros com vínculos não podem ser excluídos.')) return;
                        const $button = $(this).prop('disabled', true);
                        $.ajax({ url: endpoint('delete'), method: 'POST', dataType: 'json', data: { id: row[config.key], csrf: config.csrf } })
                            .done(result => {
                                appAlert(result.message, 'success');
                                loadGrid(page);
                            }).fail(error).always(() => $button.prop('disabled', false));
                    }).appendTo($actions);
                }
                if (config.entity === 'consolidar' && config.canProcess) {
                    $('<button class="btn btn-sm btn-orange" type="button">').text('Consolidar').on('click', function () {
                        if (!confirm('Consolidar a referência ' + row[config.key] + '?')) return;
                        const $button = $(this).prop('disabled', true);
                        process('consolidate', { id: row[config.key] }).done(() => loadGrid(page)).always(() => $button.prop('disabled', false));
                    }).appendTo($actions);
                }
                $tr.append($actionCell).appendTo($grid);
            }
            if (!response.data.length) {
                $('<tr>').append($('<td class="text-center text-muted">').attr('colspan', config.columns.length + 1).text('Nenhum registro encontrado.')).appendTo($grid);
            }
            $('#produtos-pagina').text('Página ' + page);
            $('#produtos-anterior').prop('disabled', page <= 1);
            $('#produtos-proxima').prop('disabled', !response.more);
        }).fail(xhr => {
            error(xhr);
            $grid.empty().append($('<tr>').append($('<td>').attr('colspan', config.columns.length + 1).text('Não foi possível carregar os registros.')));
        }).always(() => { loading = false; });
    }

    function renderDetails(rows, more, currentPage) {
        const $area = $('#produtos-details-grid').empty();
        if (!rows.length) return;
        $('#produtos-details').removeClass('d-none');
        const columns = Object.keys(rows[0]);
        const labels = {
            Distribuidora: 'Referência completa', Descricao: 'Descrição', Tamanho: 'Tamanho', Cor: 'Cor',
            PrecoCompra: 'Compra', PrecoCompraTabela: 'Atacado', PrecoVendaTabela: 'Varejo',
            Sequencia: 'Sequência', ReferenciaMaster: 'Referência master', Produto: 'Produto', Referencia: 'Referência',
            PrecoAtacadoAtual: 'Atacado atual', PrecoVarejoAtual: 'Varejo atual', PrecoAtacadoNovo: 'Atacado novo', PrecoVarejoNovo: 'Varejo novo'
        };
        const $table = $('<table class="table table-custom align-middle">');
        const $head = $('<tr>');
        columns.forEach(column => $('<th>').text(labels[column] || column).appendTo($head));
        $table.append($('<thead>').append($head));
        const $body = $('<tbody>');
        rows.forEach(row => {
            const $tr = $('<tr>');
            columns.forEach(column => $('<td>').attr('data-label', labels[column] || column).text(valueText(column, row[column])).appendTo($tr));
            if (config.entity === 'precos_lote' && !config.readonly && batchState === 0) {
                const $actions = $('<td>').attr('data-label', 'Ações');
                $('<button type="button" class="btn btn-sm btn-outline-secondary me-1">').text('Editar').on('click', () => {
                    const $itemForm = $('#produtos-lote-item');
                    $itemForm.find('[name="item_id"]').val(row.IDItens);
                    $itemForm.find('[name="referencia"]').val(row.Referencia);
                    window.AllopDecimal.set($itemForm.find('[name="varejo"]')[0], row.PrecoVarejoNovo);
                    window.AllopDecimal.set($itemForm.find('[name="atacado"]')[0], row.PrecoAtacadoNovo);
                    document.getElementById('lote-referencia').focus();
                }).appendTo($actions);
                $('<button type="button" class="btn btn-sm btn-outline-danger">').text('Excluir').on('click', function () {
                    if (!confirm('Excluir este item do lote?')) return;
                    const $button = $(this).prop('disabled', true);
                    process('batch_item_delete', { id: config.id, item_id: row.IDItens }).done(loadRecord).always(() => $button.prop('disabled', false));
                }).appendTo($actions);
                $tr.append($actions);
            }
            $body.append($tr);
        });
        $area.append($table.append($body));
        if (more || currentPage > 1) {
            const $nav = $('<div class="d-flex justify-content-between align-items-center">');
            $('<button type="button" class="btn btn-outline-secondary">').text('Anterior').prop('disabled', currentPage <= 1).on('click', () => loadRecord(currentPage - 1)).appendTo($nav);
            $('<span>').text('Página ' + currentPage).appendTo($nav);
            $('<button type="button" class="btn btn-outline-secondary">').text('Próxima').prop('disabled', !more).on('click', () => loadRecord(currentPage + 1)).appendTo($nav);
            $area.append($nav);
        }
    }

    if ($grid.length) {
        $('#produtos-filtro').on('submit', event => { event.preventDefault(); loadGrid(1); });
        $('#produtos-anterior').on('click', () => loadGrid(page - 1));
        $('#produtos-proxima').on('click', () => loadGrid(page + 1));
        loadGrid(1);
    }
    let batchState = 0;
    let detailsPage = 1;
    function applyRecord(response) {
            Object.entries(response.data).forEach(([field, value]) => {
                const $input = $form.find('[name]').filter(function () { return this.name.replace(/\[\]$/, '') === field; });
                if ($input.hasClass('produtos-select')) {
                    if ($input.prop('multiple')) {
                        $input.empty();
                        String(value || '').split(';').filter(Boolean).forEach(id => $input.append(new Option(response.related[field]?.[id] || id, id, true, true)));
                        $input.trigger('change');
                    } else if (value !== null && value !== '') {
                        $input.empty().append(new Option(response.related[field] || String(value), String(value), true, true)).trigger('change');
                    }
                } else {
                    const label = response.related[field];
                    if ($input.is('[data-decimal-places]')) window.AllopDecimal.set($input[0], value);
                    else $input.val(config.readonly && label ? (typeof label === 'object' ? Object.values(label).join('; ') : label) : (value === null ? '' : value));
                }
            });
            loaded = true;
            if (!config.readonly) {
                $('#produtos-fields, #produtos-salvar').prop('disabled', false);
            }
            if (config.entity === 'precos_lote') {
                batchState = Number(response.data.Atualizado || 0);
                $('#produtos-fields, #produtos-salvar').prop('disabled', config.readonly || batchState !== 0);
                $('#produtos-lote-item :input').prop('disabled', config.readonly || batchState !== 0);
                $('#produtos-lote-aplicar').prop('disabled', batchState !== 0);
                $('#produtos-lote-retornar').prop('disabled', batchState !== 1);
            }
            if (config.entity === 'produtos' && config.id) {
                $form.find('[name="Fornecedor"], [name="Categoria"], [name="CodFornecedorR3"]').prop('disabled', true);
            }
            if (response.details_page > 1 && !response.details?.length) {
                loadRecord(response.details_page - 1);
                return;
            }
            renderDetails(response.details || [], response.details_more, response.details_page || 1);
    }
    function loadRecord(targetPage) {
        if (Number.isInteger(targetPage)) detailsPage = targetPage;
        return $.getJSON(endpoint('get'), { id: config.id, details_page: detailsPage }).done(applyRecord).fail(error);
    }
    function loadPhotos() {
        return $.getJSON(endpoint('photos'), { id: config.id }).done(response => {
                const $photos = $('#produtos-fotos').empty();
                response.data.forEach(row => {
                    const $figure = $('<figure class="mb-0">').appendTo($photos);
                    $('<img class="produtos-photo rounded border" loading="lazy">')
                        .attr({ src: endpoint('photo', { id: config.id, sequencia: row.Sequencia, version: Date.now() }), alt: 'Foto ' + row.Sequencia + ' do produto ' + config.id })
                        .appendTo($figure);
                    if (config.canDeletePhoto) {
                        $('<button class="btn btn-sm btn-outline-danger d-block mt-2" type="button">').text('Excluir foto').on('click', function () {
                            if (!confirm('Excluir esta foto?')) return;
                            const $button = $(this).prop('disabled', true);
                            process('photo_delete', { id: config.id, sequencia: row.Sequencia }).done(loadPhotos).always(() => $button.prop('disabled', false));
                        }).appendTo($figure);
                    }
                });
                if (!response.data.length) $photos.text('Nenhuma foto cadastrada.');
            }).fail(error);
    }
    if ($form.length && config.id) {
        loadRecord();
        if (config.entity === 'fotos') loadPhotos();
    } else if ($form.length && config.entity === 'produtos') {
        loaded = false;
        $('#produtos-salvar').prop('disabled', true);
        $.getJSON(endpoint('defaults')).done(response => {
            delete response.data.Codigo;
            applyRecord(response);
        }).fail(error);
    }
    $form.on('submit', function (event) {
        event.preventDefault();
        if (config.readonly || !loaded) return;
        const $button = $('#produtos-salvar');
        if ($button.prop('disabled')) return;
        const data = $form.serializeArray().map(entry => {
            const node = $form.find('[name]').filter(function () { return this.name === entry.name; })[0];
            return node?.hasAttribute('data-decimal-places') ? { name: entry.name, value: decimalValue(node) } : entry;
        });
        if (config.entity === 'produtos' && config.id) {
            ['Fornecedor', 'Categoria', 'CodFornecedorR3'].forEach(field => data.push({ name: field, value: $form.find('[name="' + field + '"]').val() }));
        }
        data.push({ name: 'id', value: config.id || '' }, { name: 'csrf', value: config.csrf });
        $button.prop('disabled', true).text('Salvando...');
        $.ajax({ url: endpoint('save'), method: 'POST', dataType: 'json', data: $.param(data) }).done(response => {
            config.id = String(response.id);
            appAlert(response.message, 'success');
            if (response.skipped?.length) appAlert('Referências já cadastradas no GCOM foram preservadas: ' + response.skipped.join(', '), 'warning');
            $form.find('[name]').filter(function () { return this.name === config.key; }).prop('readonly', true).filter('select').prop('disabled', true);
            history.replaceState(null, '', formLink(config.id, false));
            if (config.entity === 'precos_lote' || config.entity === 'produtos') loadRecord();
        }).fail(error).always(() => $button.prop('disabled', false).text('Salvar'));
    });

    function process(action, data) {
        return $.ajax({ url: config.processApi, method: 'POST', dataType: 'json', data: Object.assign({ action, csrf: config.csrf }, data) })
            .done(response => appAlert(response.message, 'success')).fail(error);
    }
    $('#produtos-selecionar-todos').on('change', function () { $('.produtos-selecao').prop('checked', this.checked); });
    function selectedIds() { return $('.produtos-selecao:checked').map(function () { return String(this.value); }).get(); }
    $('#produtos-bulk-campo').on('change', function () {
        const input = document.getElementById('produtos-bulk-valor');
        if (!input) return;
        input.value = ''; input.setCustomValidity('');
        if (this.value === 'Peso' || /^Preco(?:Compra|Venda)/.test(this.value)) window.AllopDecimal.attach(input, this.value === 'Peso' ? 3 : 2);
        else { delete input.dataset.decimalPlaces; input.classList.remove('allop-decimal'); input.inputMode = ''; }
    }).trigger('change');
    $('#produtos-bulk').on('submit', function (event) {
        event.preventDefault();
        const ids = selectedIds();
        if (!ids.length) { appAlert('Selecione as referências que deseja alterar.', 'warning'); return; }
        if (!confirm('Aplicar esta alteração a ' + ids.length + ' referência(s)?')) return;
        const $button = $(this).find('button').prop('disabled', true);
        process(config.entity === 'valores' ? 'grade_bulk_valores' : 'grade_bulk_informacoes', Object.assign({ ids }, decimalData(this)))
            .done(() => loadGrid(page)).always(() => $button.prop('disabled', false));
    });
    $('#produtos-consolidar-selecao').on('click', function () {
        const ids = selectedIds();
        if (!ids.length) { appAlert('Selecione as referências para consolidar.', 'warning'); return; }
        if (!confirm('Consolidar ' + ids.length + ' referência(s) selecionada(s)?')) return;
        const $button = $(this).prop('disabled', true);
        process('consolidate', { ids }).done(() => loadGrid(page)).always(() => $button.prop('disabled', false));
    });
    $form.on('change input', '[name="Fornecedor"], [name="Categoria"], [name="CodFornecedorR3"]', function () {
        if (config.entity === 'produtos' && !config.id) {
            $('#produto-Referencia').val(String($('#produto-Fornecedor').val() || '') + String($('#produto-Categoria').val() || '') + String($('#produto-CodFornecedorR3').val() || ''));
        }
    });
    $form.on('change', '#produto-Grupo', function () {
        if (loaded && config.entity === 'produtos') $('#produto-GrupoCategoria').val(null).trigger('change');
    });
    $form.on('change', '#produto-PrecoVendaTabela, #produto-PrecoCheio', function () {
        if (['produtos', 'valores'].includes(config.entity)) {
            $.getJSON(endpoint('defaults')).done(response => {
                const retail = Number(decimalValue(document.getElementById('produto-PrecoVendaTabela')) || 0);
                if ($('#produto-PrecoCheio').val() === 'S') window.AllopDecimal.set(document.getElementById('produto-PrecoCompraTabela'), retail);
                else if (response.data.PrecoAtacadoMetadeVarejo === 'S') window.AllopDecimal.set(document.getElementById('produto-PrecoCompraTabela'), retail / 2);
            });
        }
    });
    $('#produtos-importar').on('submit', function (event) {
        event.preventDefault();
        if (!confirm('Importar as referências encontradas para o Allop?')) return;
        const $button = $(this).find('button').prop('disabled', true);
        const values = Object.fromEntries(new FormData(this));
        process('import', values).done(response => {
            const r = response.data;
            $('#produtos-importar-resumo').text('Origem: ' + r.source + '. Incluídos: ' + r.cab + ' cabeçalhos, ' + r.grade + ' grades, ' + r.produtos + ' produtos e ' + r.barras + ' códigos de barras.');
            loadGrid(1);
        }).always(() => $button.prop('disabled', false));
    });
    $('#produtos-upload').on('submit', function (event) {
        event.preventDefault();
        const data = new FormData(this);
        data.append('action', 'photo_upload'); data.append('csrf', config.csrf); data.append('id', config.id);
        const $button = $(this).find('button').prop('disabled', true);
        $.ajax({ url: config.processApi, method: 'POST', data, processData: false, contentType: false, dataType: 'json' })
            .done(response => { appAlert(response.message, 'success'); this.reset(); loadPhotos(); }).fail(error).always(() => $button.prop('disabled', false));
    });
    $('#produtos-lote-item').on('submit', function (event) {
        event.preventDefault();
        if (!config.id) { appAlert('Salve o lote antes de incluir os itens.', 'warning'); return; }
        const $button = $(this).find('button').prop('disabled', true);
        process('batch_item', Object.assign({ id: config.id }, decimalData(this)))
            .done(() => { this.reset(); $(this).find('[name="item_id"]').val(''); loadRecord(); }).always(() => $button.prop('disabled', false));
    });
    $('#produtos-lote-aplicar, #produtos-lote-retornar').on('click', function () {
        const restore = this.id === 'produtos-lote-retornar';
        if (!config.id || !confirm(restore ? 'Restaurar os preços anteriores deste lote?' : 'Aplicar os preços deste lote?')) return;
        const $button = $(this).prop('disabled', true);
        process(restore ? 'batch_restore' : 'batch_apply', { id: config.id }).done(loadRecord).always(() => $button.prop('disabled', false));
    });
    if ($('#produtos-ordem').length) {
        $.getJSON(endpoint('sizes')).done(response => {
            const $list = $('#produtos-ordem').empty();
            response.data.forEach(row => {
                const $li = $('<li class="list-group-item d-flex align-items-center gap-2">').data('codigo', row.Codigo);
                $('<span class="flex-grow-1">').text(row.Codigo + ' - ' + row.Nome).appendTo($li);
                $('<button class="btn btn-sm btn-outline-secondary" type="button" aria-label="Mover para cima">').text('↑').on('click', () => { const $previous = $li.prev(); if ($previous.length) $li.insertBefore($previous); }).appendTo($li);
                $('<button class="btn btn-sm btn-outline-secondary" type="button" aria-label="Mover para baixo">').text('↓').on('click', () => { const $next = $li.next(); if ($next.length) $li.insertAfter($next); }).appendTo($li);
                $list.append($li);
            });
            $('#produtos-salvar-ordem').prop('disabled', false);
        }).fail(error);
        $('#produtos-salvar-ordem').on('click', function () {
            const $button = $(this).prop('disabled', true);
            const ordem = $('#produtos-ordem li').map(function () { return String($(this).data('codigo')); }).get();
            process('order_sizes', { ordem }).always(() => $button.prop('disabled', false));
        });
    }
}


