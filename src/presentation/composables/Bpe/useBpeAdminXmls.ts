import type { BpeAdminEmpresaItemDTO } from "@/application/dto/Bpe/BpeAdminEmpresaListaResponseDTO";
import type { BpeAdminXmlPeriodoResumoResponseDTO } from "@/application/dto/Bpe/BpeAdminXmlPeriodoResumoResponseDTO";
import {
    BaixarXmlsBpeAdminUseCase,
    ListarEmpresasBpeAdminUseCase,
    ResumoXmlsBpeAdminUseCase
} from "@/application/use-cases/Bpe/BpeAdminUseCases";
import type { IBpeAdminRepository } from "@/domain/repositories/IBpeAdminRepository";
import { BpeAdminXmlDownloadErro } from "@/shared/errors/BpeAdminXmlDownloadErro";
import { mensagemErroBpe } from "@/shared/utils/bpeAdmin";
import {
    ambienteQueryXmlEmpresas,
    filtrosIniciaisXmlBpe,
    montarQueryXmlBpe,
    periodoDatasXmlBpe,
    rotuloPeriodoXmlBpe,
    type BpeAdminXmlFiltrosState
} from "@/shared/utils/bpeAdminXml";
import { dispararDownloadBlob } from "@/shared/utils/downloadBlob";
import { computed, inject, reactive, ref, watch } from "vue";

export function useBpeAdminXmls() {
    const repo = inject<IBpeAdminRepository | null>("IBpeAdminRepository", null);
    if (!repo) throw new Error("IBpeAdminRepository not found");

    const resumoCaso = new ResumoXmlsBpeAdminUseCase(repo);
    const baixarCaso = new BaixarXmlsBpeAdminUseCase(repo);
    const empresasCaso = new ListarEmpresasBpeAdminUseCase(repo);

    const filtros = reactive<BpeAdminXmlFiltrosState>(filtrosIniciaisXmlBpe());
    const resumo = ref<BpeAdminXmlPeriodoResumoResponseDTO | null>(null);
    const empresasOpcoes = ref<BpeAdminEmpresaItemDTO[]>([]);
    const carregando = ref(false);
    const baixando = ref(false);
    const erro = ref<string | null>(null);
    const sucesso = ref<string | null>(null);
    const aberto = ref(false);
    let sequenciaResumo = 0;
    let sequenciaEmpresas = 0;

    const empresasFiltro = computed(() =>
        empresasOpcoes.value.filter((empresa) => empresa.id != null)
    );

    const downloadDisponivel = computed(() => resumo.value?.downloadDisponivel === true);

    const periodoVazio = computed(
        () => Boolean(resumo.value) && resumo.value?.downloadDisponivel === false
    );

    const rotuloPeriodo = computed(() => rotuloPeriodoXmlBpe(Number(filtros.ano), filtros.mes));

    async function abrir() {
        aberto.value = true;
        await Promise.all([carregarEmpresas(), carregarResumo()]);
    }

    async function carregarResumo() {
        const query = montarQueryXmlBpe(filtros);
        if (!query) {
            resumo.value = null;
            erro.value = "Informe um ano válido e, se escolher um mês, use um valor de 1 a 12.";
            return;
        }

        const atual = ++sequenciaResumo;
        carregando.value = true;
        erro.value = null;
        try {
            const resp = await resumoCaso.execute(query);
            if (atual !== sequenciaResumo) return;
            resumo.value = resp;
        } catch (e: unknown) {
            if (atual !== sequenciaResumo) return;
            resumo.value = null;
            erro.value = mensagemErroBpe(e, "Não foi possível carregar o resumo dos XMLs.");
        } finally {
            if (atual === sequenciaResumo) carregando.value = false;
        }
    }

    async function carregarEmpresas() {
        const query = montarQueryXmlBpe(filtros);
        if (!query) {
            empresasOpcoes.value = [];
            return;
        }

        const atual = ++sequenciaEmpresas;
        const periodo = periodoDatasXmlBpe(query);
        try {
            const resp = await empresasCaso.execute({
                data_inicio: periodo.data_inicio,
                data_fim: periodo.data_fim,
                ambiente: ambienteQueryXmlEmpresas(filtros.ambiente),
                page: 1,
                per_page: 100
            });
            if (atual !== sequenciaEmpresas) return;
            empresasOpcoes.value = resp.empresas;
        } catch {
            if (atual !== sequenciaEmpresas) return;
            empresasOpcoes.value = [];
        }
    }

    async function baixar() {
        if (baixando.value || !downloadDisponivel.value) return;
        const query = montarQueryXmlBpe(filtros);
        if (!query) return;

        baixando.value = true;
        erro.value = null;
        sucesso.value = null;
        try {
            const arquivo = await baixarCaso.execute(query);
            dispararDownloadBlob(arquivo.blob, arquivo.filename);
            sucesso.value = `Download iniciado: ${arquivo.filename}`;
        } catch (e: unknown) {
            if (e instanceof BpeAdminXmlDownloadErro) {
                erro.value =
                    e.status === 401
                        ? "Sessão expirada. Faça login novamente."
                        : e.status === 403
                          ? e.message || "Você não tem permissão para realizar esta ação."
                          : e.message;
            } else {
                erro.value = mensagemErroBpe(e, "Não foi possível baixar os XMLs.");
            }
        } finally {
            baixando.value = false;
        }
    }

    watch(
        () => [
            filtros.ano,
            filtros.mes,
            filtros.ambiente,
            filtros.emitente_id,
            filtros.status,
            filtros.tipo_xml
        ],
        () => {
            if (!aberto.value) return;
            sucesso.value = null;
            void carregarResumo();
        }
    );

    watch(
        () => [filtros.ano, filtros.mes, filtros.ambiente],
        () => {
            if (!aberto.value) return;
            void carregarEmpresas();
        }
    );

    return {
        filtros,
        resumo,
        empresasFiltro,
        carregando,
        baixando,
        erro,
        sucesso,
        downloadDisponivel,
        periodoVazio,
        rotuloPeriodo,
        abrir,
        carregarResumo,
        baixar
    };
}
