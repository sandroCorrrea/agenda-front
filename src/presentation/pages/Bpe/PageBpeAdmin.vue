<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import {
    RiAlarmWarningLine,
    RiArrowLeftSLine,
    RiArrowRightSLine,
    RiBuilding2Line,
    RiCheckboxCircleLine,
    RiCloseCircleLine,
    RiCloseLine,
    RiDownload2Line,
    RiErrorWarningLine,
    RiEyeLine,
    RiFileList3Line,
    RiFilterLine,
    RiForbidLine,
    RiPercentLine,
    RiRefreshLine,
    RiSearchLine,
    RiTimeLine
} from "@remixicon/vue";
import AdminPageHero from "@/presentation/components/Admin/AdminPageHero.vue";
import BpeStatusBadge from "@/presentation/components/Bpe/BpeStatusBadge.vue";
import BpeXmlDownloadPanel from "@/presentation/components/Bpe/BpeXmlDownloadPanel.vue";
import { useBpeAdmin, type BpeAdminAba } from "@/presentation/composables/Bpe/useBpeAdmin";
import { usePermissaoMenu } from "@/presentation/composables/Menu/usePermissaoMenu";
import { useAuthStore } from "@/presentation/store/useAuthStore";
import { cnpjMask } from "@/shared/utils/masks";
import { formatarDataIsoPtBr } from "@/shared/utils/date.util";
import {
    BPE_AMBIENTE_HOMOLOGACAO,
    BPE_AMBIENTE_PRODUCAO,
    BPE_MENU_CODIGO,
    BPE_STATUS_LABELS,
    BPE_STATUS_OPCOES,
    filtroBpePreenchido,
    formatarPercentualBpe,
    formatarValorBpe,
    podeCancelarEmissao,
    rotuloTipoAlerta,
    textoOuTraco
} from "@/shared/utils/bpeAdmin";
import type { BpeAdminEmissaoItemDTO } from "@/application/dto/Bpe/BpeAdminEmissaoItemDTO";
import "@/presentation/assets/styles/bpe-admin.css";

const auth = useAuthStore();
const { podeAtualizar } = usePermissaoMenu(BPE_MENU_CODIGO);
const podeCancelar = computed(() => auth.ehContabilidade || podeAtualizar.value);

const {
    filtros,
    aba,
    filtrosAvancadosAbertos,
    dashboard,
    ranking,
    totalRejeicoesRanking,
    empresasFiltro,
    emissoes,
    empresas,
    rejeicoes,
    cancelamentos,
    alertas,
    totalAlertas,
    paginaAtual,
    totalRegistros,
    totalPaginas,
    carregandoInicial,
    carregandoPainel,
    carregandoLista,
    cancelando,
    erro,
    sucesso,
    camposCancelamento,
    carregarTudo,
    aplicarFiltros,
    limparFiltros,
    trocarAba,
    irParaPagina,
    filtrarPorCodigoStatus,
    filtrarPorEmpresa,
    cancelar
} = useBpeAdmin();

const modalCancelar = ref<BpeAdminEmissaoItemDTO | null>(null);
const justificativa = ref("");
const painelXmls = ref<{ abrir: () => Promise<void> } | null>(null);

const temFiltrosAtivos = computed(() =>
    Boolean(
        filtroBpePreenchido(filtros.q) ||
            filtros.status ||
            filtros.emitente_id ||
            filtros.ambiente === BPE_AMBIENTE_HOMOLOGACAO ||
            filtroBpePreenchido(filtros.serie) ||
            filtroBpePreenchido(filtros.chave_bpe) ||
            filtroBpePreenchido(filtros.n_bp) ||
            filtroBpePreenchido(filtros.viagem_id) ||
            filtros.data_viagem ||
            filtroBpePreenchido(filtros.codigo_status)
    )
);

const evolucaoMax = computed(() => {
    const dias = dashboard.value?.evolucao ?? [];
    return Math.max(1, ...dias.map((item) => item.total));
});

const listaEmissoesAtual = computed(() => {
    if (aba.value === "rejeicoes") return rejeicoes.value;
    if (aba.value === "cancelamentos") return cancelamentos.value;
    return emissoes.value;
});

const abas: { id: BpeAdminAba; label: string }[] = [
    { id: "emissoes", label: "Emissões" },
    { id: "empresas", label: "Empresas emitentes" },
    { id: "rejeicoes", label: "Rejeições" },
    { id: "cancelamentos", label: "Cancelamentos" },
    { id: "alertas", label: "Alertas" },
    { id: "xmls", label: "Download de XMLs" }
];

async function atualizarTela() {
    if (aba.value === "xmls") {
        await painelXmls.value?.abrir();
        return;
    }
    await carregarTudo(paginaAtual.value);
}

onMounted(() => {
    void carregarTudo(1);
});

function abrirCancelamento(item: BpeAdminEmissaoItemDTO) {
    modalCancelar.value = item;
    justificativa.value = "";
}

function fecharCancelamento() {
    if (cancelando.value) return;
    modalCancelar.value = null;
    justificativa.value = "";
}

async function confirmarCancelamento() {
    const item = modalCancelar.value;
    if (!item?.chaveBpe) return;
    try {
        const resp = await cancelar(item.chaveBpe, justificativa.value);
        if (resp.codigoStatus === 135) fecharCancelamento();
    } catch {
        /* erro no estado */
    }
}

function mostrarCancelar(item: BpeAdminEmissaoItemDTO) {
    return podeCancelar.value && podeCancelarEmissao(item.status, item.chaveBpe);
}
</script>

<template>
    <article class="admin-list-page min-vh-100 py-4">
        <div class="container">
            <AdminPageHero
                title="BPe"
                subtitle="Gestão > BPe · Monitoramento de emissões, rejeições, cancelamentos, alertas e download de XMLs de BP-e."
            >
                <template #icon><RiFileList3Line /></template>
                <template #actions>
                    <button
                        type="button"
                        class="btn"
                        :disabled="carregandoPainel || carregandoLista"
                        @click="atualizarTela"
                    >
                        <RiRefreshLine class="me-1" />
                        Atualizar
                    </button>
                </template>
            </AdminPageHero>

            <div v-if="erro" class="bpe-alert bpe-alert--erro mb-3">{{ erro }}</div>
            <div v-if="sucesso" class="bpe-alert bpe-alert--ok mb-3">{{ sucesso }}</div>

            <div v-if="carregandoInicial" class="mb-4" aria-hidden="true">
                <div class="bpe-skeleton__kpis">
                    <span v-for="n in 8" :key="n" class="bpe-skeleton__card" />
                </div>
                <span class="bpe-skeleton__bloco" />
            </div>

            <template v-else>
                <section v-if="aba !== 'xmls'" class="card border-0 shadow-sm bpe-panel bpe-filters mb-4">
                    <div class="card-body p-3 p-md-4">
                        <div class="bpe-filters__head">
                            <h2 class="bpe-filters__title">Filtros de busca</h2>
                            <span v-if="temFiltrosAtivos" class="bpe-filters__active">filtros ativos</span>
                        </div>
                        <form class="row g-3" @submit.prevent="aplicarFiltros">
                            <div class="col-6 col-lg-3">
                                <label class="form-label" for="bpe-inicio">Data início</label>
                                <input id="bpe-inicio" v-model="filtros.data_inicio" type="date" class="form-control" />
                            </div>
                            <div class="col-6 col-lg-3">
                                <label class="form-label" for="bpe-fim">Data fim</label>
                                <input id="bpe-fim" v-model="filtros.data_fim" type="date" class="form-control" />
                            </div>
                            <div class="col-12 col-lg-3">
                                <label class="form-label" for="bpe-empresa">Empresa</label>
                                <select id="bpe-empresa" v-model="filtros.emitente_id" class="form-select">
                                    <option value="">Todas</option>
                                    <option
                                        v-for="empresa in empresasFiltro"
                                        :key="empresa.id ?? empresa.cnpj"
                                        :value="String(empresa.id)"
                                    >
                                        {{ empresa.nomeFantasia || empresa.nome }}
                                    </option>
                                </select>
                            </div>
                            <div class="col-12 col-lg-3">
                                <label class="form-label" for="bpe-q">Busca</label>
                                <input
                                    id="bpe-q"
                                    v-model="filtros.q"
                                    type="text"
                                    maxlength="160"
                                    class="form-control"
                                    placeholder="Número, chave ou trecho"
                                />
                            </div>

                            <div class="col-12">
                                <button
                                    type="button"
                                    class="btn bpe-btn bpe-btn--ghost"
                                    @click="filtrosAvancadosAbertos = !filtrosAvancadosAbertos"
                                >
                                    <RiFilterLine />
                                    {{ filtrosAvancadosAbertos ? "Ocultar filtros avançados" : "Filtros avançados" }}
                                </button>
                            </div>

                            <template v-if="filtrosAvancadosAbertos">
                                <div class="col-6 col-lg-3">
                                    <label class="form-label" for="bpe-status">Status</label>
                                    <select id="bpe-status" v-model="filtros.status" class="form-select">
                                        <option value="">Todos</option>
                                        <option v-for="status in BPE_STATUS_OPCOES" :key="status" :value="status">
                                            {{ BPE_STATUS_LABELS[status] }}
                                        </option>
                                    </select>
                                </div>
                                <div class="col-6 col-lg-3">
                                    <label class="form-label" for="bpe-ambiente">Ambiente</label>
                                    <select id="bpe-ambiente" v-model="filtros.ambiente" class="form-select">
                                        <option :value="BPE_AMBIENTE_PRODUCAO">Produção</option>
                                        <option :value="BPE_AMBIENTE_HOMOLOGACAO">Homologação</option>
                                    </select>
                                </div>
                                <div class="col-6 col-lg-3">
                                    <label class="form-label" for="bpe-serie">Série</label>
                                    <input id="bpe-serie" v-model="filtros.serie" type="number" min="0" max="999" class="form-control" />
                                </div>
                                <div class="col-6 col-lg-3">
                                    <label class="form-label" for="bpe-nbp">Número BP-e</label>
                                    <input id="bpe-nbp" v-model="filtros.n_bp" type="number" min="1" class="form-control" />
                                </div>
                                <div class="col-12 col-lg-6">
                                    <label class="form-label" for="bpe-chave">Chave BP-e</label>
                                    <input
                                        id="bpe-chave"
                                        v-model="filtros.chave_bpe"
                                        type="text"
                                        maxlength="44"
                                        class="form-control"
                                        placeholder="44 dígitos"
                                    />
                                </div>
                                <div class="col-6 col-lg-3">
                                    <label class="form-label" for="bpe-viagem">Viagem</label>
                                    <input id="bpe-viagem" v-model="filtros.viagem_id" type="number" min="1" class="form-control" />
                                </div>
                                <div class="col-6 col-lg-3">
                                    <label class="form-label" for="bpe-data-viagem">Data da viagem</label>
                                    <input id="bpe-data-viagem" v-model="filtros.data_viagem" type="date" class="form-control" />
                                </div>
                                <div class="col-6 col-lg-3">
                                    <label class="form-label" for="bpe-cstat">Código SEFAZ</label>
                                    <input id="bpe-cstat" v-model="filtros.codigo_status" type="number" min="0" class="form-control" />
                                </div>
                                <div class="col-6 col-lg-3">
                                    <label class="form-label" for="bpe-minutos">Minutos em aberto</label>
                                    <input id="bpe-minutos" v-model="filtros.minutos" type="number" min="1" max="1440" class="form-control" />
                                </div>
                            </template>

                            <div class="col-12">
                                <div class="bpe-filters__acoes">
                                    <button
                                        v-if="temFiltrosAtivos"
                                        type="button"
                                        class="btn bpe-btn bpe-btn--ghost"
                                        @click="limparFiltros"
                                    >
                                        Limpar
                                    </button>
                                    <button
                                        class="btn bpe-btn bpe-btn--primary"
                                        type="submit"
                                        :disabled="carregandoPainel || carregandoLista"
                                    >
                                        <RiSearchLine />
                                        Filtrar
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </section>

                <button
                    v-if="aba !== 'xmls' && totalAlertas > 0"
                    type="button"
                    class="bpe-alerta-faixa mb-3"
                    @click="trocarAba('alertas')"
                >
                    <span class="bpe-alerta-faixa__texto">
                        <RiAlarmWarningLine />
                        {{ totalAlertas }} emissão(ões) com processamento travado ou lock expirado.
                    </span>
                    <span class="btn bpe-btn bpe-btn--ghost bpe-btn--sm">Abrir alertas</span>
                </button>

                <section v-if="aba !== 'xmls'" class="bpe-kpis mb-4">
                    <article class="bpe-kpi">
                        <span class="bpe-kpi__icon bpe-kpi__icon--navy"><RiFileList3Line /></span>
                        <div>
                            <p>Total</p>
                            <strong>{{ dashboard?.totais.total ?? 0 }}</strong>
                        </div>
                    </article>
                    <article class="bpe-kpi">
                        <span class="bpe-kpi__icon bpe-kpi__icon--ok"><RiCheckboxCircleLine /></span>
                        <div>
                            <p>Autorizado</p>
                            <strong>{{ dashboard?.totais.autorizado ?? 0 }}</strong>
                        </div>
                    </article>
                    <article class="bpe-kpi">
                        <span class="bpe-kpi__icon bpe-kpi__icon--navy"><RiTimeLine /></span>
                        <div>
                            <p>Pendente</p>
                            <strong>{{ dashboard?.totais.pendente ?? 0 }}</strong>
                        </div>
                    </article>
                    <article class="bpe-kpi">
                        <span class="bpe-kpi__icon bpe-kpi__icon--erro"><RiCloseCircleLine /></span>
                        <div>
                            <p>Rejeitado</p>
                            <strong>{{ dashboard?.totais.rejeitado ?? 0 }}</strong>
                        </div>
                    </article>
                    <article class="bpe-kpi">
                        <span class="bpe-kpi__icon bpe-kpi__icon--navy"><RiForbidLine /></span>
                        <div>
                            <p>Cancelado</p>
                            <strong>{{ dashboard?.totais.cancelado ?? 0 }}</strong>
                        </div>
                    </article>
                    <article class="bpe-kpi">
                        <span class="bpe-kpi__icon bpe-kpi__icon--atencao"><RiAlarmWarningLine /></span>
                        <div>
                            <p>Processando</p>
                            <strong>{{ dashboard?.totais.processando ?? 0 }}</strong>
                        </div>
                    </article>
                    <article class="bpe-kpi">
                        <span class="bpe-kpi__icon bpe-kpi__icon--erro"><RiPercentLine /></span>
                        <div>
                            <p>Taxa de rejeição</p>
                            <strong>{{ formatarPercentualBpe(dashboard?.taxaRejeicao ?? 0) }}</strong>
                        </div>
                    </article>
                    <article class="bpe-kpi">
                        <span class="bpe-kpi__icon bpe-kpi__icon--teal"><RiPercentLine /></span>
                        <div>
                            <p>Taxa de cancelamento</p>
                            <strong>{{ formatarPercentualBpe(dashboard?.taxaCancelamento ?? 0) }}</strong>
                        </div>
                    </article>
                </section>

                <section v-if="aba !== 'xmls'" class="card border-0 shadow-sm bpe-panel mb-4">
                    <div class="card-body p-3 p-md-4">
                        <h2 class="bpe-subtitle">Evolução diária</h2>
                        <div v-if="!dashboard?.evolucao.length" class="bpe-empty">
                            <div class="bpe-empty__icon"><RiFileList3Line /></div>
                            <h3>Sem movimento no período</h3>
                            <p>Ajuste as datas e filtre novamente para ver a evolução.</p>
                        </div>
                        <template v-else>
                            <div class="bpe-chart">
                                <div
                                    v-for="dia in dashboard.evolucao"
                                    :key="dia.dia"
                                    class="bpe-chart__col"
                                    :title="`${formatarDataIsoPtBr(dia.dia)} · total ${dia.total}`"
                                >
                                    <div class="bpe-chart__stack" :style="{ height: `${(dia.total / evolucaoMax) * 100}%` }">
                                        <span class="bpe-chart__seg bpe-chart__seg--ok" :style="{ flex: dia.autorizado || 0 }" />
                                        <span class="bpe-chart__seg bpe-chart__seg--erro" :style="{ flex: dia.rejeitado || 0 }" />
                                        <span class="bpe-chart__seg bpe-chart__seg--neutro" :style="{ flex: dia.pendente || 0 }" />
                                        <span class="bpe-chart__seg bpe-chart__seg--atencao" :style="{ flex: dia.processando || 0 }" />
                                        <span class="bpe-chart__seg bpe-chart__seg--encerrado" :style="{ flex: dia.cancelado || 0 }" />
                                    </div>
                                    <small>{{ formatarDataIsoPtBr(dia.dia).slice(0, 5) }}</small>
                                </div>
                            </div>
                            <div class="bpe-legend">
                                <span><i style="background:#2f9e64" /> Autorizado</span>
                                <span><i style="background:#d64545" /> Rejeitado</span>
                                <span><i style="background:#8aa0c2" /> Pendente</span>
                                <span><i style="background:#e0a100" /> Processando</span>
                                <span><i style="background:#6b7280" /> Cancelado</span>
                            </div>
                        </template>
                    </div>
                </section>

                <section v-if="aba !== 'xmls'" class="card border-0 shadow-sm bpe-panel mb-4">
                    <div class="card-body p-3 p-md-4">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h2 class="bpe-subtitle mb-0">Ranking de rejeições</h2>
                            <small class="text-muted">{{ totalRejeicoesRanking }} rejeição(ões)</small>
                        </div>
                        <div v-if="ranking.length === 0" class="bpe-empty">
                            <div class="bpe-empty__icon"><RiErrorWarningLine /></div>
                            <h3>Nenhuma rejeição agrupada</h3>
                            <p>Não há motivos de rejeição no período selecionado.</p>
                        </div>
                        <template v-else>
                            <div class="table-responsive bpe-table-wrap">
                                <table class="table align-middle bpe-table mb-0">
                                    <thead>
                                        <tr>
                                            <th>Código</th>
                                            <th>Motivo</th>
                                            <th>Total</th>
                                            <th>Percentual</th>
                                            <th></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr
                                            v-for="item in ranking"
                                            :key="`${item.codigoStatus}-${item.motivo}`"
                                            class="bpe-ranking-row"
                                            @click="filtrarPorCodigoStatus(item.codigoStatus)"
                                        >
                                            <td>{{ item.codigoStatus }}</td>
                                            <td class="bpe-ranking-motivo">{{ item.motivo }}</td>
                                            <td>{{ item.total }}</td>
                                            <td>{{ formatarPercentualBpe(item.percentual) }}</td>
                                            <td class="text-end">
                                                <button
                                                    type="button"
                                                    class="btn bpe-btn bpe-btn--ghost bpe-btn--sm"
                                                    @click.stop="filtrarPorCodigoStatus(item.codigoStatus)"
                                                >
                                                    Filtrar
                                                </button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <div class="bpe-cards">
                                <article
                                    v-for="item in ranking"
                                    :key="`rank-${item.codigoStatus}-${item.motivo}`"
                                    class="bpe-card"
                                >
                                    <div class="bpe-card__head">
                                        <h3 class="bpe-card__titulo">Código {{ item.codigoStatus }}</h3>
                                        <span class="bpe-rank-chip">{{ formatarPercentualBpe(item.percentual) }}</span>
                                    </div>
                                    <p class="bpe-rank-motivo">{{ item.motivo }}</p>
                                    <div class="d-flex justify-content-between align-items-center gap-2">
                                        <small class="text-muted">{{ item.total }} ocorrência(s)</small>
                                        <button
                                            type="button"
                                            class="btn bpe-btn bpe-btn--ghost bpe-btn--sm"
                                            @click="filtrarPorCodigoStatus(item.codigoStatus)"
                                        >
                                            Filtrar
                                        </button>
                                    </div>
                                </article>
                            </div>
                        </template>
                    </div>
                </section>

                <section class="card border-0 shadow-sm bpe-panel">
                    <div class="card-body p-3 p-md-4">
                        <div class="bpe-tabs mb-3">
                            <button
                                v-for="item in abas"
                                :key="item.id"
                                type="button"
                                class="bpe-tabs__btn"
                                :class="{ 'bpe-tabs__btn--ativa': aba === item.id }"
                                @click="trocarAba(item.id)"
                            >
                                <RiFileList3Line v-if="item.id === 'emissoes'" />
                                <RiBuilding2Line v-else-if="item.id === 'empresas'" />
                                <RiErrorWarningLine v-else-if="item.id === 'rejeicoes'" />
                                <RiForbidLine v-else-if="item.id === 'cancelamentos'" />
                                <RiAlarmWarningLine v-else-if="item.id === 'alertas'" />
                                <RiDownload2Line v-else />
                                {{ item.label }}
                                <span v-if="item.id === 'alertas' && totalAlertas > 0" class="bpe-tabs__badge">
                                    {{ totalAlertas }}
                                </span>
                            </button>
                        </div>

                        <BpeXmlDownloadPanel v-if="aba === 'xmls'" ref="painelXmls" />

                        <template v-else>
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h2 class="bpe-subtitle mb-0">Listagem</h2>
                            <small class="text-muted">{{ totalRegistros }} registro(s)</small>
                        </div>

                        <div v-if="carregandoLista" class="text-muted py-4">Carregando...</div>

                        <div v-else-if="aba === 'empresas'">
                            <div v-if="empresas.length === 0" class="bpe-empty">
                                <div class="bpe-empty__icon"><RiBuilding2Line /></div>
                                <h3>Nenhuma empresa emitente</h3>
                                <p>Não há emitentes com movimento neste período.</p>
                            </div>
                            <template v-else>
                                <div class="table-responsive bpe-table-wrap">
                                    <table class="table align-middle bpe-table mb-0">
                                        <thead>
                                            <tr>
                                                <th>Empresa</th>
                                                <th>CNPJ</th>
                                                <th>UF</th>
                                                <th>Séries</th>
                                                <th>Total</th>
                                                <th>Autorizado</th>
                                                <th>Rejeitado</th>
                                                <th></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr v-for="empresa in empresas" :key="`${empresa.id ?? 'x'}-${empresa.cnpj}`">
                                                <td>
                                                    <strong>{{ empresa.nome || `Emitente ${empresa.cnpj}` }}</strong>
                                                    <div class="small text-muted">{{ empresa.municipio || "—" }}</div>
                                                </td>
                                                <td>{{ empresa.cnpj ? cnpjMask(empresa.cnpj) : "—" }}</td>
                                                <td>{{ textoOuTraco(empresa.uf) }}</td>
                                                <td>{{ empresa.series.length ? empresa.series.join(", ") : "—" }}</td>
                                                <td>{{ empresa.metricas.total }}</td>
                                                <td>{{ empresa.metricas.autorizado }}</td>
                                                <td>{{ empresa.metricas.rejeitado }}</td>
                                                <td class="text-end">
                                                    <button
                                                        v-if="empresa.id != null"
                                                        type="button"
                                                        class="btn bpe-btn bpe-btn--ghost bpe-btn--sm"
                                                        @click="filtrarPorEmpresa(empresa.id)"
                                                    >
                                                        Filtrar emissões
                                                    </button>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                                <div class="bpe-cards">
                                    <article
                                        v-for="empresa in empresas"
                                        :key="`emp-${empresa.id ?? 'x'}-${empresa.cnpj}`"
                                        class="bpe-card"
                                    >
                                        <div class="bpe-card__head">
                                            <h3 class="bpe-card__titulo">
                                                {{ empresa.nome || `Emitente ${empresa.cnpj}` }}
                                            </h3>
                                        </div>
                                        <dl class="bpe-card__meta">
                                            <div>
                                                <dt>CNPJ</dt>
                                                <dd>{{ empresa.cnpj ? cnpjMask(empresa.cnpj) : "—" }}</dd>
                                            </div>
                                            <div>
                                                <dt>UF</dt>
                                                <dd>{{ textoOuTraco(empresa.uf) }}</dd>
                                            </div>
                                            <div>
                                                <dt>Total</dt>
                                                <dd>{{ empresa.metricas.total }}</dd>
                                            </div>
                                            <div>
                                                <dt>Rejeitado</dt>
                                                <dd>{{ empresa.metricas.rejeitado }}</dd>
                                            </div>
                                        </dl>
                                        <button
                                            v-if="empresa.id != null"
                                            type="button"
                                            class="btn bpe-btn bpe-btn--ghost bpe-btn--sm"
                                            @click="filtrarPorEmpresa(empresa.id)"
                                        >
                                            Filtrar emissões
                                        </button>
                                    </article>
                                </div>
                            </template>
                        </div>

                        <div v-else-if="aba === 'alertas'">
                            <div v-if="alertas.length === 0" class="bpe-empty">
                                <div class="bpe-empty__icon"><RiAlarmWarningLine /></div>
                                <h3>Nenhum alerta no período</h3>
                                <p>Não há processamento travado ou lock expirado.</p>
                            </div>
                            <template v-else>
                                <div class="table-responsive bpe-table-wrap">
                                    <table class="table align-middle bpe-table mb-0">
                                        <thead>
                                            <tr>
                                                <th>Tipo</th>
                                                <th>Severidade</th>
                                                <th>Mensagem</th>
                                                <th>Nº BP-e</th>
                                                <th>Minutos</th>
                                                <th></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr v-for="alerta in alertas" :key="alerta.id">
                                                <td>{{ rotuloTipoAlerta(alerta.tipo) }}</td>
                                                <td>{{ alerta.severidade }}</td>
                                                <td>{{ alerta.mensagem }}</td>
                                                <td>{{ textoOuTraco(alerta.nBp) }}</td>
                                                <td>{{ alerta.minutosEmAberto }}</td>
                                                <td class="text-end">
                                                    <RouterLink
                                                        class="btn bpe-btn bpe-btn--ghost bpe-btn--sm"
                                                        :to="{ name: 'AdministradorBpeEmissaoDetalhe', params: { id: alerta.id } }"
                                                    >
                                                        Ver emissão
                                                    </RouterLink>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                                <div class="bpe-cards">
                                    <article v-for="alerta in alertas" :key="`alerta-${alerta.id}`" class="bpe-card">
                                        <div class="bpe-card__head">
                                            <h3 class="bpe-card__titulo">{{ rotuloTipoAlerta(alerta.tipo) }}</h3>
                                            <span class="bpe-rank-chip">{{ alerta.severidade }}</span>
                                        </div>
                                        <p class="bpe-rank-motivo">{{ alerta.mensagem }}</p>
                                        <dl class="bpe-card__meta">
                                            <div>
                                                <dt>Nº BP-e</dt>
                                                <dd>{{ textoOuTraco(alerta.nBp) }}</dd>
                                            </div>
                                            <div>
                                                <dt>Minutos</dt>
                                                <dd>{{ alerta.minutosEmAberto }}</dd>
                                            </div>
                                        </dl>
                                        <RouterLink
                                            class="btn bpe-btn bpe-btn--ghost bpe-btn--sm"
                                            :to="{ name: 'AdministradorBpeEmissaoDetalhe', params: { id: alerta.id } }"
                                        >
                                            Ver emissão
                                        </RouterLink>
                                    </article>
                                </div>
                            </template>
                        </div>

                        <div v-else>
                            <div v-if="listaEmissoesAtual.length === 0" class="bpe-empty">
                                <div class="bpe-empty__icon"><RiFileList3Line /></div>
                                <h3>Nenhum BP-e encontrado</h3>
                                <p>Ajuste os filtros para localizar emissões neste período.</p>
                            </div>
                            <template v-else>
                                <div class="table-responsive bpe-table-wrap">
                                    <table class="table align-middle bpe-table mb-0">
                                        <thead>
                                            <tr>
                                                <th>Status</th>
                                                <th>Nº / série</th>
                                                <th>Empresa</th>
                                                <th>Viagem</th>
                                                <th>Valor</th>
                                                <th>SEFAZ</th>
                                                <th class="text-end">Ações</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr v-for="item in listaEmissoesAtual" :key="item.id">
                                                <td><BpeStatusBadge :status="item.status" /></td>
                                                <td>
                                                    {{ textoOuTraco(item.nBp) }}
                                                    <div class="small text-muted">Série {{ textoOuTraco(item.serie) }}</div>
                                                </td>
                                                <td>
                                                    {{ textoOuTraco(item.emitenteNome) }}
                                                    <div class="small text-muted">
                                                        {{ item.emitenteCnpj ? cnpjMask(item.emitenteCnpj) : "—" }}
                                                    </div>
                                                </td>
                                                <td>
                                                    {{ textoOuTraco(item.origem) }} → {{ textoOuTraco(item.destino) }}
                                                    <div class="small text-muted">
                                                        {{ formatarDataIsoPtBr(item.dataViagem) }} {{ textoOuTraco(item.hora) }}
                                                    </div>
                                                </td>
                                                <td>{{ formatarValorBpe(item.valor) }}</td>
                                                <td>
                                                    {{ item.codigoStatus }}
                                                    <div class="small text-muted bpe-motivo">{{ textoOuTraco(item.motivo) }}</div>
                                                    <div v-if="aba === 'cancelamentos'" class="small text-muted">
                                                        {{ textoOuTraco(item.protocoloCancelamento) }}
                                                    </div>
                                                </td>
                                                <td class="text-end">
                                                    <div class="bpe-actions" role="group" :aria-label="`Ações do BP-e ${item.id}`">
                                                        <RouterLink
                                                            class="bpe-btn bpe-btn--icon"
                                                            :to="{ name: 'AdministradorBpeEmissaoDetalhe', params: { id: item.id } }"
                                                            title="Ver detalhes"
                                                            aria-label="Ver detalhes"
                                                        >
                                                            <RiEyeLine />
                                                        </RouterLink>
                                                        <button
                                                            v-if="mostrarCancelar(item)"
                                                            type="button"
                                                            class="bpe-btn bpe-btn--icon bpe-btn--icon-danger"
                                                            title="Cancelar BP-e"
                                                            aria-label="Cancelar BP-e"
                                                            @click="abrirCancelamento(item)"
                                                        >
                                                            <RiForbidLine />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                <div class="bpe-cards">
                                    <article v-for="item in listaEmissoesAtual" :key="`card-${item.id}`" class="bpe-card">
                                        <div class="bpe-card__head">
                                            <h3 class="bpe-card__titulo">BP-e {{ textoOuTraco(item.nBp) }}</h3>
                                            <BpeStatusBadge :status="item.status" />
                                        </div>
                                        <dl class="bpe-card__meta">
                                            <div>
                                                <dt>Empresa</dt>
                                                <dd>{{ textoOuTraco(item.emitenteNome) }}</dd>
                                            </div>
                                            <div>
                                                <dt>Valor</dt>
                                                <dd>{{ formatarValorBpe(item.valor) }}</dd>
                                            </div>
                                            <div>
                                                <dt>Viagem</dt>
                                                <dd>{{ textoOuTraco(item.origem) }} → {{ textoOuTraco(item.destino) }}</dd>
                                            </div>
                                            <div>
                                                <dt>SEFAZ</dt>
                                                <dd>{{ item.codigoStatus }}</dd>
                                            </div>
                                        </dl>
                                        <div class="d-flex flex-wrap gap-2">
                                            <RouterLink
                                                class="btn bpe-btn bpe-btn--ghost bpe-btn--sm"
                                                :to="{ name: 'AdministradorBpeEmissaoDetalhe', params: { id: item.id } }"
                                            >
                                                <RiEyeLine />
                                                Ver detalhes
                                            </RouterLink>
                                            <button
                                                v-if="mostrarCancelar(item)"
                                                type="button"
                                                class="btn bpe-btn bpe-btn--danger-outline bpe-btn--sm"
                                                @click="abrirCancelamento(item)"
                                            >
                                                <RiForbidLine />
                                                Cancelar
                                            </button>
                                        </div>
                                    </article>
                                </div>
                            </template>
                        </div>

                        <div v-if="totalRegistros > 0" class="bpe-pag mt-4">
                            <button
                                type="button"
                                class="btn bpe-pag__nav"
                                :disabled="paginaAtual <= 1 || carregandoLista"
                                @click="irParaPagina(paginaAtual - 1)"
                            >
                                <RiArrowLeftSLine /> Anterior
                            </button>
                            <span class="text-muted small">Página {{ paginaAtual }} de {{ totalPaginas }}</span>
                            <button
                                type="button"
                                class="btn bpe-pag__nav"
                                :disabled="paginaAtual >= totalPaginas || carregandoLista"
                                @click="irParaPagina(paginaAtual + 1)"
                            >
                                Próxima <RiArrowRightSLine />
                            </button>
                        </div>
                        </template>
                    </div>
                </section>
            </template>
        </div>
    </article>

    <Teleport to="body">
        <div v-if="modalCancelar" class="bpe-modal__portal">
            <div class="bpe-modal__backdrop" @click="fecharCancelamento" />
            <div class="bpe-modal__wrap" @click.self="fecharCancelamento">
                <div class="bpe-modal__panel">
                    <button class="bpe-modal__close" type="button" aria-label="Fechar" @click="fecharCancelamento">
                        <RiCloseLine />
                    </button>
                    <h3 class="bpe-modal__titulo">Cancelar BP-e</h3>
                    <p class="bpe-modal__texto">
                        O cancelamento será enviado à SEFAZ. Só conclui quando o retorno for código 135.
                    </p>
                    <p class="small text-muted">{{ modalCancelar.chaveBpe }}</p>
                    <label class="form-label" for="bpe-justificativa">Justificativa</label>
                    <textarea
                        id="bpe-justificativa"
                        v-model="justificativa"
                        class="form-control"
                        rows="4"
                        maxlength="255"
                        placeholder="Mínimo de 15 caracteres"
                    />
                    <small v-if="camposCancelamento.justificativa" class="text-danger">
                        {{ camposCancelamento.justificativa }}
                    </small>
                    <div class="bpe-modal__acoes">
                        <button
                            type="button"
                            class="btn bpe-btn bpe-btn--ghost"
                            :disabled="cancelando"
                            @click="fecharCancelamento"
                        >
                            Voltar
                        </button>
                        <button
                            type="button"
                            class="btn bpe-btn bpe-btn--danger"
                            :disabled="cancelando"
                            @click="confirmarCancelamento"
                        >
                            {{ cancelando ? "Cancelando..." : "Confirmar cancelamento" }}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Teleport>
</template>
