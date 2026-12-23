export interface BpeAdminCancelamentoResponseDTO {
    ambiente: number;
    codigoUf: number;
    versaoAplicativo: string;
    codigoStatus: number;
    motivo: string;
    chaveBpe: string | null;
    protocolo: string | null;
    dataRegistro: string | null;
    xmlResponse: string | null;
}
