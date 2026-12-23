import type { BpeAdminAlertaListaResponseDTO } from "@/application/dto/Bpe/BpeAdminAlertaListaResponseDTO";
import type { BpeAdminCancelamentoRequestDTO } from "@/application/dto/Bpe/BpeAdminCancelamentoRequestDTO";
import type { BpeAdminCancelamentoResponseDTO } from "@/application/dto/Bpe/BpeAdminCancelamentoResponseDTO";
import type { BpeAdminDashboardResponseDTO } from "@/application/dto/Bpe/BpeAdminDashboardResponseDTO";
import type { BpeAdminEmissaoDetalheResponseDTO } from "@/application/dto/Bpe/BpeAdminEmissaoDetalheResponseDTO";
import type { BpeAdminEmissaoListaResponseDTO } from "@/application/dto/Bpe/BpeAdminEmissaoListaResponseDTO";
import type { BpeAdminEmpresaListaResponseDTO } from "@/application/dto/Bpe/BpeAdminEmpresaListaResponseDTO";
import type { BpeAdminFiltroQueryDTO } from "@/application/dto/Bpe/BpeAdminFiltroQueryDTO";
import type { BpeAdminRankingResponseDTO } from "@/application/dto/Bpe/BpeAdminRankingResponseDTO";
import type { BpeAdminXmlPeriodoDownloadDTO } from "@/application/dto/Bpe/BpeAdminXmlPeriodoDownloadDTO";
import type { BpeAdminXmlPeriodoQueryDTO } from "@/application/dto/Bpe/BpeAdminXmlPeriodoQueryDTO";
import type { BpeAdminXmlPeriodoResumoResponseDTO } from "@/application/dto/Bpe/BpeAdminXmlPeriodoResumoResponseDTO";

export interface IBpeAdminRepository {
    dashboard(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminDashboardResponseDTO>;
    listarEmpresas(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminEmpresaListaResponseDTO>;
    listarEmissoes(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminEmissaoListaResponseDTO>;
    detalheEmissao(id: number): Promise<BpeAdminEmissaoDetalheResponseDTO>;
    listarRejeicoes(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminEmissaoListaResponseDTO>;
    rankingRejeicoes(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminRankingResponseDTO>;
    listarCancelamentos(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminEmissaoListaResponseDTO>;
    cancelar(dto: BpeAdminCancelamentoRequestDTO): Promise<BpeAdminCancelamentoResponseDTO>;
    listarAlertas(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminAlertaListaResponseDTO>;
    resumoXmls(query: BpeAdminXmlPeriodoQueryDTO): Promise<BpeAdminXmlPeriodoResumoResponseDTO>;
    baixarXmls(query: BpeAdminXmlPeriodoQueryDTO): Promise<BpeAdminXmlPeriodoDownloadDTO>;
}
