import {
    CancelarBpeAdminUseCase,
    ListarAlertasBpeAdminUseCase,
    ListarCancelamentosBpeAdminUseCase,
    ListarEmissoesBpeAdminUseCase,
    ListarEmpresasBpeAdminUseCase,
    ListarRejeicoesBpeAdminUseCase,
    ObterDashboardBpeAdminUseCase,
    RankingRejeicoesBpeAdminUseCase
} from "@/application/use-cases/Bpe/BpeAdminUseCases";
import { BpeAdminCancelamentoRequestDTO } from "@/application/dto/Bpe/BpeAdminCancelamentoRequestDTO";
import type { BpeAdminAlertaItemDTO } from "@/application/dto/Bpe/BpeAdminAlertaListaResponseDTO";
import type { BpeAdminDashboardResponseDTO } from "@/application/dto/Bpe/BpeAdminDashboardResponseDTO";
import type { BpeAdminEmissaoItemDTO } from "@/application/dto/Bpe/BpeAdminEmissaoItemDTO";
import type { BpeAdminEmpresaItemDTO } from "@/application/dto/Bpe/BpeAdminEmpresaListaResponseDTO";
import type { BpeAdminRankingItemDTO } from "@/application/dto/Bpe/BpeAdminRankingResponseDTO";
import type { IBpeAdminRepository } from "@/domain/repositories/IBpeAdminRepository";
import {
    BPE_CODIGO_CANCELAMENTO_OK,
    BPE_POR_PAGINA,
    ambienteQueryBpe,
    filtrosIniciaisBpe,
    justificativaCancelamentoValida,
    mensagemErroBpe,
    montarQueryBpe,
    type BpeAdminFiltrosState
} from "@/shared/utils/bpeAdmin";
import { lerErroApi } from "@/shared/utils/apiMensagem";
import { computed, inject, reactive, ref } from "vue";

export type BpeAdminAba =
    | "emissoes"
    | "empresas"
    | "rejeicoes"
    | "cancelamentos"
    | "alertas"
    | "xmls";

export function useBpeAdmin() {
    const repo = inject<IBpeAdminRepository | null>("IBpeAdminRepository", null);
    if (!repo) throw new Error("IBpeAdminRepository not found");

    const dashboardCaso = new ObterDashboardBpeAdminUseCase(repo);
    const empresasCaso = new ListarEmpresasBpeAdminUseCase(repo);
    const emissoesCaso = new ListarEmissoesBpeAdminUseCase(repo);
    const rejeicoesCaso = new ListarRejeicoesBpeAdminUseCase(repo);
    const rankingCaso = new RankingRejeicoesBpeAdminUseCase(repo);
    const cancelamentosCaso = new ListarCancelamentosBpeAdminUseCase(repo);
    const cancelarCaso = new CancelarBpeAdminUseCase(repo);
    const alertasCaso = new ListarAlertasBpeAdminUseCase(repo);

    const filtros = reactive<BpeAdminFiltrosState>(filtrosIniciaisBpe());
    const aba = ref<BpeAdminAba>("emissoes");
    const filtrosAvancadosAbertos = ref(false);

    const dashboard = ref<BpeAdminDashboardResponseDTO | null>(null);
    const ranking = ref<BpeAdminRankingItemDTO[]>([]);
    const totalRejeicoesRanking = ref(0);
    const empresasOpcoes = ref<BpeAdminEmpresaItemDTO[]>([]);

    const emissoes = ref<BpeAdminEmissaoItemDTO[]>([]);
    const empresas = ref<BpeAdminEmpresaItemDTO[]>([]);
    const rejeicoes = ref<BpeAdminEmissaoItemDTO[]>([]);
    const cancelamentos = ref<BpeAdminEmissaoItemDTO[]>([]);
    const alertas = ref<BpeAdminAlertaItemDTO[]>([]);
    const totalAlertas = ref(0);

    const paginaAtual = ref(1);
    const porPagina = ref(BPE_POR_PAGINA);
    const totalRegistros = ref(0);

    const carregandoInicial = ref(true);
    const carregandoPainel = ref(false);
    const carregandoLista = ref(false);
    const cancelando = ref(false);
    const erro = ref<string | null>(null);
    const sucesso = ref<string | null>(null);
    const camposCancelamento = ref<Record<string, string>>({});

    const totalPaginas = computed(() =>
        Math.max(1, Math.ceil(totalRegistros.value / porPagina.value) || 1)
    );

    const empresasFiltro = computed(() =>
        empresasOpcoes.value.filter((empresa) => empresa.id != null)
    );

    function queryPainel() {
        return montarQueryBpe(filtros, { incluirStatus: false, incluirCodigoStatus: false });
    }

    function queryLista(page: number) {
        if (aba.value === "empresas") {
            return montarQueryBpe(filtros, {
                page,
                per_page: porPagina.value,
                incluirStatus: false,
                incluirCodigoStatus: false
            });
        }
        if (aba.value === "alertas") {
            return montarQueryBpe(filtros, {
                page,
                per_page: porPagina.value,
                incluirMinutos: true
            });
        }
        if (aba.value === "rejeicoes" || aba.value === "cancelamentos") {
            return montarQueryBpe(filtros, {
                page,
                per_page: porPagina.value,
                incluirStatus: false
            });
        }
        return montarQueryBpe(filtros, {
            page,
            per_page: porPagina.value
        });
    }

    async function carregarPainel() {
        carregandoPainel.value = true;
        try {
            const query = queryPainel();
            const [dash, rank, alertaResp, empresasResp] = await Promise.all([
                dashboardCaso.execute(query),
                rankingCaso.execute(query),
                alertasCaso.execute(
                    montarQueryBpe(filtros, {
                        page: 1,
                        per_page: 1,
                        incluirMinutos: true
                    })
                ),
                empresasCaso.execute({
                    data_inicio: filtros.data_inicio,
                    data_fim: filtros.data_fim,
                    ambiente: ambienteQueryBpe(filtros.ambiente),
                    page: 1,
                    per_page: 100
                })
            ]);
            dashboard.value = dash;
            ranking.value = rank.ranking;
            totalRejeicoesRanking.value = rank.totalRejeicoes;
            totalAlertas.value = alertaResp.total;
            empresasOpcoes.value = empresasResp.empresas;
        } catch (e: unknown) {
            dashboard.value = null;
            ranking.value = [];
            totalRejeicoesRanking.value = 0;
            totalAlertas.value = 0;
            empresasOpcoes.value = [];
            erro.value = mensagemErroBpe(e, "Não foi possível carregar o painel de BP-e.");
            throw e;
        } finally {
            carregandoPainel.value = false;
        }
    }

    async function carregarLista(page = 1) {
        carregandoLista.value = true;
        try {
            const query = queryLista(page);
            if (aba.value === "empresas") {
                const resp = await empresasCaso.execute(query);
                empresas.value = resp.empresas;
                totalRegistros.value = resp.total;
                paginaAtual.value = resp.pagina;
                porPagina.value = resp.porPagina || BPE_POR_PAGINA;
                return;
            }
            if (aba.value === "alertas") {
                const resp = await alertasCaso.execute(query);
                alertas.value = resp.alertas;
                totalRegistros.value = resp.total;
                totalAlertas.value = resp.total;
                paginaAtual.value = resp.pagina;
                porPagina.value = resp.porPagina || BPE_POR_PAGINA;
                return;
            }

            const resp =
                aba.value === "rejeicoes"
                    ? await rejeicoesCaso.execute(query)
                    : aba.value === "cancelamentos"
                      ? await cancelamentosCaso.execute(query)
                      : await emissoesCaso.execute(query);

            if (aba.value === "rejeicoes") rejeicoes.value = resp.emissoes;
            else if (aba.value === "cancelamentos") cancelamentos.value = resp.emissoes;
            else emissoes.value = resp.emissoes;

            totalRegistros.value = resp.total;
            paginaAtual.value = resp.pagina;
            porPagina.value = resp.porPagina || BPE_POR_PAGINA;
        } catch (e: unknown) {
            emissoes.value = [];
            empresas.value = [];
            rejeicoes.value = [];
            cancelamentos.value = [];
            alertas.value = [];
            totalRegistros.value = 0;
            erro.value = mensagemErroBpe(e, "Não foi possível carregar a listagem de BP-e.");
            throw e;
        } finally {
            carregandoLista.value = false;
        }
    }

    async function carregarTudo(page = 1) {
        erro.value = null;
        try {
            await carregarPainel();
            await carregarLista(page);
        } catch {
            /* erro já no estado */
        } finally {
            carregandoInicial.value = false;
        }
    }

    async function aplicarFiltros() {
        sucesso.value = null;
        await carregarTudo(1);
    }

    async function limparFiltros() {
        Object.assign(filtros, filtrosIniciaisBpe());
        sucesso.value = null;
        await carregarTudo(1);
    }

    async function trocarAba(nova: BpeAdminAba) {
        aba.value = nova;
        paginaAtual.value = 1;
        erro.value = null;
        if (nova === "xmls") return;
        try {
            await carregarLista(1);
        } catch {
            /* erro já no estado */
        }
    }

    async function irParaPagina(page: number) {
        if (page < 1 || page > totalPaginas.value) return;
        try {
            await carregarLista(page);
        } catch {
            /* erro já no estado */
        }
    }

    async function filtrarPorCodigoStatus(codigo: number) {
        filtros.codigo_status = String(codigo);
        aba.value = "rejeicoes";
        await aplicarFiltros();
    }

    async function filtrarPorEmpresa(id: number) {
        filtros.emitente_id = String(id);
        aba.value = "emissoes";
        await aplicarFiltros();
    }

    async function cancelar(chaveBpe: string, justificativa: string) {
        cancelando.value = true;
        erro.value = null;
        sucesso.value = null;
        camposCancelamento.value = {};
        try {
            if (!justificativaCancelamentoValida(justificativa)) {
                camposCancelamento.value = {
                    justificativa: "A justificativa deve ter entre 15 e 255 caracteres."
                };
                throw new Error(camposCancelamento.value.justificativa);
            }
            const resp = await cancelarCaso.execute(
                new BpeAdminCancelamentoRequestDTO(chaveBpe, justificativa.trim())
            );
            if (resp.codigoStatus !== BPE_CODIGO_CANCELAMENTO_OK) {
                erro.value = resp.motivo || "A SEFAZ não efetivou o cancelamento.";
                return resp;
            }
            sucesso.value = resp.motivo || "BP-e cancelado.";
            await carregarPainel();
            await carregarLista(paginaAtual.value);
            return resp;
        } catch (e: unknown) {
            const lido = lerErroApi(e, "Não foi possível cancelar o BP-e.");
            camposCancelamento.value = lido.campos;
            if (!erro.value) {
                erro.value = mensagemErroBpe(e, "Não foi possível cancelar o BP-e.");
            }
            throw e;
        } finally {
            cancelando.value = false;
        }
    }

    return {
        filtros,
        aba,
        filtrosAvancadosAbertos,
        dashboard,
        ranking,
        totalRejeicoesRanking,
        empresasOpcoes,
        empresasFiltro,
        emissoes,
        empresas,
        rejeicoes,
        cancelamentos,
        alertas,
        totalAlertas,
        paginaAtual,
        porPagina,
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
    };
}
