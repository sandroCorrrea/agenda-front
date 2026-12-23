import { BpeAdminCancelamentoRequestDTO } from "@/application/dto/Bpe/BpeAdminCancelamentoRequestDTO";
import type { BpeAdminEmissaoDetalheResponseDTO } from "@/application/dto/Bpe/BpeAdminEmissaoDetalheResponseDTO";
import {
    CancelarBpeAdminUseCase,
    DetalheEmissaoBpeAdminUseCase
} from "@/application/use-cases/Bpe/BpeAdminUseCases";
import type { IBpeAdminRepository } from "@/domain/repositories/IBpeAdminRepository";
import { lerErroApi } from "@/shared/utils/apiMensagem";
import {
    BPE_CODIGO_CANCELAMENTO_OK,
    justificativaCancelamentoValida,
    mensagemErroBpe
} from "@/shared/utils/bpeAdmin";
import { inject, ref } from "vue";

export function useBpeAdminDetalhe() {
    const repo = inject<IBpeAdminRepository | null>("IBpeAdminRepository", null);
    if (!repo) throw new Error("IBpeAdminRepository not found");

    const detalheCaso = new DetalheEmissaoBpeAdminUseCase(repo);
    const cancelarCaso = new CancelarBpeAdminUseCase(repo);

    const detalhe = ref<BpeAdminEmissaoDetalheResponseDTO | null>(null);
    const carregando = ref(false);
    const cancelando = ref(false);
    const erro = ref<string | null>(null);
    const sucesso = ref<string | null>(null);
    const camposCancelamento = ref<Record<string, string>>({});

    async function carregar(id: number) {
        carregando.value = true;
        erro.value = null;
        try {
            detalhe.value = await detalheCaso.execute(id);
        } catch (e: unknown) {
            detalhe.value = null;
            erro.value = mensagemErroBpe(e, "Não foi possível carregar o detalhe do BP-e.");
            throw e;
        } finally {
            carregando.value = false;
        }
    }

    async function cancelar(chaveBpe: string, justificativa: string, id: number) {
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
            await carregar(id);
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
        detalhe,
        carregando,
        cancelando,
        erro,
        sucesso,
        camposCancelamento,
        carregar,
        cancelar
    };
}
