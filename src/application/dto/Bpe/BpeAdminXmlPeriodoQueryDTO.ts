import type { BpeAdminStatus } from "@/application/dto/Bpe/BpeAdminFiltroQueryDTO";

export type BpeAdminXmlTipo = "xml_response" | "xml_enviado";

/** Query de resumo/download de XMLs. `mes` omitido = ano inteiro. `ambiente` omitido = Produção. */
export interface BpeAdminXmlPeriodoQueryDTO {
    ano: number;
    mes?: number;
    ambiente?: 2;
    emitente_id?: number;
    status?: BpeAdminStatus;
    tipo_xml: BpeAdminXmlTipo;
}
