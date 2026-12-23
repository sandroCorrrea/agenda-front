import type { BpeAdminEmissaoItemDTO } from "./BpeAdminEmissaoItemDTO";

export type BpeAdminEventoLinhaTempo =
    | "reserva"
    | "envio_sefaz"
    | "retorno_sefaz"
    | "cancelamento"
    | string;

export interface BpeAdminEmpresaDetalheDTO {
    id: number | null;
    cnpj: string | null;
    ie: string | null;
    nome: string | null;
    nomeFantasia: string | null;
    uf: string | null;
    municipio: string | null;
}

export interface BpeAdminViagemDetalheDTO {
    viagemId: number | null;
    dataViagem: string | null;
    hora: string | null;
    prefixo: string | null;
    percurso: string | null;
    origem: string | null;
    destino: string | null;
    poltrona: string | null;
    valor: string | null;
}

export interface BpeAdminLinhaTempoItemDTO {
    evento: BpeAdminEventoLinhaTempo;
    em: string | null;
    descricao: string;
    codigoStatus: number;
}

export interface BpeAdminAuditoriaDTO {
    xmlEnviado: string | null;
    xmlResponse: string | null;
    xmlEvento: string | null;
    xmlEventoResposta: string | null;
    snapshot: Record<string, unknown> | null;
    respostaApi: Record<string, unknown> | null;
    justificativaCancelamento: string | null;
    dataRecebimento: string | null;
    numeroRecibo: string | null;
    codigoUf: number | null;
    versaoAplicativo: string | null;
    cBp: string | null;
}

export interface BpeAdminEmissaoDetalheResponseDTO {
    emissao: BpeAdminEmissaoItemDTO;
    empresa: BpeAdminEmpresaDetalheDTO;
    viagem: BpeAdminViagemDetalheDTO;
    linhaDoTempo: BpeAdminLinhaTempoItemDTO[];
    auditoria: BpeAdminAuditoriaDTO;
}
