export interface BpeAdminRankingItemDTO {
    codigoStatus: number;
    motivo: string;
    total: number;
    percentual: number;
}

export interface BpeAdminRankingResponseDTO {
    ranking: BpeAdminRankingItemDTO[];
    totalRejeicoes: number;
}
