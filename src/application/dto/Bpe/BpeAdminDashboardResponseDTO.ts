export interface BpeAdminPeriodoDTO {
    dataInicio: string;
    dataFim: string;
}

export interface BpeAdminTotaisDTO {
    total: number;
    autorizado: number;
    pendente: number;
    rejeitado: number;
    cancelado: number;
    processando: number;
}

export interface BpeAdminEvolucaoItemDTO {
    dia: string;
    total: number;
    autorizado: number;
    pendente: number;
    rejeitado: number;
    cancelado: number;
    processando: number;
}

export interface BpeAdminDashboardResponseDTO {
    periodo: BpeAdminPeriodoDTO;
    totais: BpeAdminTotaisDTO;
    taxaRejeicao: number;
    taxaCancelamento: number;
    evolucao: BpeAdminEvolucaoItemDTO[];
}
