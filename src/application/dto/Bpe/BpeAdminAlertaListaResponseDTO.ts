export type BpeAdminAlertaTipo = "lock_expirado" | "processamento_travado" | string;
export type BpeAdminAlertaSeveridade = "alta" | "media" | string;

export interface BpeAdminAlertaItemDTO {
    id: number;
    tipo: BpeAdminAlertaTipo;
    severidade: BpeAdminAlertaSeveridade;
    mensagem: string;
    clientUuid: string;
    status: string;
    situacao: string;
    codigoStatus: number;
    chaveBpe: string | null;
    nBp: number | null;
    processandoAte: string | null;
    minutosEmAberto: number;
    criadoEm: string | null;
    atualizadoEm: string | null;
}

export interface BpeAdminAlertaListaResponseDTO {
    alertas: BpeAdminAlertaItemDTO[];
    total: number;
    pagina: number;
    porPagina: number;
}
