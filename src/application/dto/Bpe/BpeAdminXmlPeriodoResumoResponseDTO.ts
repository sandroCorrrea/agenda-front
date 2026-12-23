import type { BpeAdminXmlTipo } from "@/application/dto/Bpe/BpeAdminXmlPeriodoQueryDTO";

export interface BpeAdminXmlPeriodoDTO {
    ano: number;
    mes: number | null;
    dataInicio: string;
    dataFim: string;
}

export interface BpeAdminXmlPeriodoTotaisDTO {
    emissoes: number;
    comXmlEnviado: number;
    comXmlResposta: number;
    arquivos: number;
}

export interface BpeAdminXmlPeriodoResumoResponseDTO {
    periodo: BpeAdminXmlPeriodoDTO;
    ambiente: number;
    tipoXml: BpeAdminXmlTipo | string;
    totais: BpeAdminXmlPeriodoTotaisDTO;
    downloadDisponivel: boolean;
    downloadUrl: string;
}
