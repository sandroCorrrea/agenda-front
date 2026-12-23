import type { BpeAdminStatus } from "@/application/dto/Bpe/BpeAdminFiltroQueryDTO";
import type {
    BpeAdminXmlPeriodoQueryDTO,
    BpeAdminXmlTipo
} from "@/application/dto/Bpe/BpeAdminXmlPeriodoQueryDTO";
import {
    BPE_AMBIENTE_HOMOLOGACAO,
    BPE_AMBIENTE_PRODUCAO,
    BPE_STATUS_OPCOES
} from "@/shared/utils/bpeAdmin";

export const BPE_XML_TIPO_RESPOSTA: BpeAdminXmlTipo = "xml_response";
export const BPE_XML_TIPO_ENVIADO: BpeAdminXmlTipo = "xml_enviado";

export const BPE_XML_TIPO_OPCOES: { valor: BpeAdminXmlTipo; rotulo: string }[] = [
    { valor: BPE_XML_TIPO_RESPOSTA, rotulo: "XML de retorno da SEFAZ" },
    { valor: BPE_XML_TIPO_ENVIADO, rotulo: "XML enviado para a SEFAZ" }
];

export const BPE_XML_MESES: { valor: string; rotulo: string }[] = [
    { valor: "", rotulo: "Ano inteiro" },
    { valor: "1", rotulo: "Janeiro" },
    { valor: "2", rotulo: "Fevereiro" },
    { valor: "3", rotulo: "Março" },
    { valor: "4", rotulo: "Abril" },
    { valor: "5", rotulo: "Maio" },
    { valor: "6", rotulo: "Junho" },
    { valor: "7", rotulo: "Julho" },
    { valor: "8", rotulo: "Agosto" },
    { valor: "9", rotulo: "Setembro" },
    { valor: "10", rotulo: "Outubro" },
    { valor: "11", rotulo: "Novembro" },
    { valor: "12", rotulo: "Dezembro" }
];

export type BpeAdminXmlFiltrosState = {
    ano: string;
    mes: string;
    ambiente: string;
    emitente_id: string;
    status: string;
    tipo_xml: string;
};

export function filtrosIniciaisXmlBpe(hoje = new Date()): BpeAdminXmlFiltrosState {
    return {
        ano: String(hoje.getFullYear()),
        mes: String(hoje.getMonth() + 1),
        ambiente: BPE_AMBIENTE_PRODUCAO,
        emitente_id: "",
        status: "",
        tipo_xml: BPE_XML_TIPO_RESPOSTA
    };
}

export function anosDisponiveisXmlBpe(hoje = new Date()): number[] {
    const atual = hoje.getFullYear();
    const anos: number[] = [];
    for (let ano = atual + 1; ano >= atual - 6; ano -= 1) {
        anos.push(ano);
    }
    return anos;
}

export function tipoXmlBpe(valor: string | null | undefined): BpeAdminXmlTipo {
    return valor === BPE_XML_TIPO_ENVIADO ? BPE_XML_TIPO_ENVIADO : BPE_XML_TIPO_RESPOSTA;
}

export function rotuloTipoXmlBpe(valor: string | null | undefined): string {
    const tipo = tipoXmlBpe(valor);
    return BPE_XML_TIPO_OPCOES.find((item) => item.valor === tipo)?.rotulo ?? tipo;
}

export function montarQueryXmlBpe(filtros: BpeAdminXmlFiltrosState): BpeAdminXmlPeriodoQueryDTO | null {
    const ano = Number(filtros.ano);
    if (!Number.isInteger(ano) || ano < 2000 || ano > 2100) return null;

    const query: BpeAdminXmlPeriodoQueryDTO = {
        ano,
        tipo_xml: tipoXmlBpe(filtros.tipo_xml)
    };

    if (filtros.mes.trim()) {
        const mes = Number(filtros.mes);
        if (!Number.isInteger(mes) || mes < 1 || mes > 12) return null;
        query.mes = mes;
    }

    if (filtros.ambiente === BPE_AMBIENTE_HOMOLOGACAO) {
        query.ambiente = 2;
    }

    const emitenteId = Number(filtros.emitente_id);
    if (filtros.emitente_id.trim() && Number.isInteger(emitenteId) && emitenteId >= 1) {
        query.emitente_id = emitenteId;
    }

    if (isStatusBpe(filtros.status)) {
        query.status = filtros.status;
    }

    return query;
}

export function periodoDatasXmlBpe(query: BpeAdminXmlPeriodoQueryDTO): {
    data_inicio: string;
    data_fim: string;
} {
    const mesInicio = query.mes ?? 1;
    const mesFim = query.mes ?? 12;
    const ultimoDia = new Date(query.ano, mesFim, 0).getDate();
    return {
        data_inicio: `${query.ano}-${pad2(mesInicio)}-01`,
        data_fim: `${query.ano}-${pad2(mesFim)}-${pad2(ultimoDia)}`
    };
}

export function nomeArquivoXmlBpe(
    ano: number,
    mes: number | null | undefined,
    ambiente: 1 | 2,
    tipoXml: BpeAdminXmlTipo = BPE_XML_TIPO_RESPOSTA
): string {
    const periodo = mes == null ? String(ano) : `${ano}-${pad2(mes)}`;
    return `bpe-xmls-${periodo}-ambiente-${ambiente}-${tipoXml}.zip`;
}

export function ambienteArquivoXmlBpe(query: BpeAdminXmlPeriodoQueryDTO): 1 | 2 {
    return query.ambiente === 2 ? 2 : 1;
}

export function rotuloPeriodoXmlBpe(ano: number, mes: string): string {
    if (!mes.trim()) return `ano inteiro de ${ano}`;
    const rotulo = BPE_XML_MESES.find((item) => item.valor === mes)?.rotulo ?? mes;
    return `${rotulo.toLowerCase()} de ${ano}`;
}

export function ambienteQueryXmlEmpresas(ambiente: string): 1 | 2 {
    return ambiente === BPE_AMBIENTE_HOMOLOGACAO ? 2 : 1;
}

function isStatusBpe(valor: string): valor is BpeAdminStatus {
    return (BPE_STATUS_OPCOES as string[]).includes(valor);
}

function pad2(valor: number): string {
    return String(valor).padStart(2, "0");
}
