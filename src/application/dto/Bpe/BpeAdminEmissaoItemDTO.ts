import type { BpeAdminStatus } from "./BpeAdminFiltroQueryDTO";

export interface BpeAdminEmissaoItemDTO {
    id: number;
    clientUuid: string;
    status: BpeAdminStatus | string;
    situacao: string;
    codigoStatus: number;
    motivo: string;
    chaveBpe: string | null;
    protocolo: string | null;
    nBp: number | null;
    serie: number | null;
    ambiente: number;
    emitenteId: number | null;
    emitenteCnpj: string | null;
    emitenteNome: string | null;
    viagemId: number | null;
    dataViagem: string | null;
    poltrona: string | null;
    origem: string | null;
    destino: string | null;
    hora: string | null;
    prefixo: string | null;
    valor: string | null;
    protocoloCancelamento: string | null;
    canceladoEm: string | null;
    criadoEm: string | null;
    atualizadoEm: string | null;
}
