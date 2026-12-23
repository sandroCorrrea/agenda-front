import type { BpeAdminTotaisDTO } from "./BpeAdminDashboardResponseDTO";

export interface BpeAdminEmpresaItemDTO {
    id: number | null;
    cnpj: string;
    ie: string;
    nome: string;
    nomeFantasia: string | null;
    uf: string;
    municipio: string;
    series: number[];
    metricas: BpeAdminTotaisDTO;
}

export interface BpeAdminEmpresaListaResponseDTO {
    empresas: BpeAdminEmpresaItemDTO[];
    total: number;
    pagina: number;
    porPagina: number;
}
