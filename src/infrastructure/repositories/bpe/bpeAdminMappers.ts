import type { BpeAdminAlertaItemDTO, BpeAdminAlertaListaResponseDTO } from "@/application/dto/Bpe/BpeAdminAlertaListaResponseDTO";
import type { BpeAdminCancelamentoResponseDTO } from "@/application/dto/Bpe/BpeAdminCancelamentoResponseDTO";
import type {
    BpeAdminDashboardResponseDTO,
    BpeAdminEvolucaoItemDTO,
    BpeAdminTotaisDTO
} from "@/application/dto/Bpe/BpeAdminDashboardResponseDTO";
import type { BpeAdminEmissaoDetalheResponseDTO } from "@/application/dto/Bpe/BpeAdminEmissaoDetalheResponseDTO";
import type { BpeAdminEmissaoItemDTO } from "@/application/dto/Bpe/BpeAdminEmissaoItemDTO";
import type { BpeAdminEmissaoListaResponseDTO } from "@/application/dto/Bpe/BpeAdminEmissaoListaResponseDTO";
import type {
    BpeAdminEmpresaItemDTO,
    BpeAdminEmpresaListaResponseDTO
} from "@/application/dto/Bpe/BpeAdminEmpresaListaResponseDTO";
import type { BpeAdminFiltroQueryDTO } from "@/application/dto/Bpe/BpeAdminFiltroQueryDTO";
import type { BpeAdminRankingResponseDTO } from "@/application/dto/Bpe/BpeAdminRankingResponseDTO";
import type { BpeAdminXmlPeriodoQueryDTO } from "@/application/dto/Bpe/BpeAdminXmlPeriodoQueryDTO";
import { tipoXmlBpe } from "@/shared/utils/bpeAdminXml";
import type {
    BpeAdminXmlPeriodoResumoResponseDTO,
    BpeAdminXmlPeriodoTotaisDTO
} from "@/application/dto/Bpe/BpeAdminXmlPeriodoResumoResponseDTO";
import { ambienteQueryBpe } from "@/shared/utils/bpeAdmin";

export function paramsConsultaBpe(query: BpeAdminFiltroQueryDTO): Record<string, string | number> {
    const params: Record<string, string | number> = {};
    if (query.q) params.q = query.q;
    if (query.page != null) params.page = query.page;
    if (query.per_page != null) params.per_page = query.per_page;
    if (query.status) params.status = query.status;
    if (query.emitente_id != null) params.emitente_id = query.emitente_id;
    if (query.data_inicio) params.data_inicio = query.data_inicio;
    if (query.data_fim) params.data_fim = query.data_fim;
    params.ambiente = ambienteQueryBpe(query.ambiente);
    if (query.serie != null) params.serie = query.serie;
    if (query.chave_bpe) params.chave_bpe = query.chave_bpe;
    if (query.n_bp != null) params.n_bp = query.n_bp;
    if (query.viagem_id != null) params.viagem_id = query.viagem_id;
    if (query.data_viagem) params.data_viagem = query.data_viagem;
    if (query.codigo_status != null) params.codigo_status = query.codigo_status;
    if (query.minutos != null) params.minutos = query.minutos;
    return params;
}

/** Query de XMLs: omite `mes` no ano inteiro e omite `ambiente` em Produção. */
export function paramsConsultaXmlBpe(
    query: BpeAdminXmlPeriodoQueryDTO
): Record<string, string | number> {
    const params: Record<string, string | number> = {
        ano: query.ano,
        tipo_xml: tipoXmlBpe(query.tipo_xml)
    };
    if (query.mes != null) params.mes = query.mes;
    if (query.ambiente === 2) params.ambiente = 2;
    if (query.emitente_id != null) params.emitente_id = query.emitente_id;
    if (query.status) params.status = query.status;
    return params;
}

export function mapXmlPeriodoResumo(raw: unknown): BpeAdminXmlPeriodoResumoResponseDTO {
    const data = asRecord(raw);
    const periodo = asRecord(data.periodo);
    return {
        periodo: {
            ano: asNumber(periodo.ano),
            mes: asNullableNumber(periodo.mes),
            dataInicio: asString(periodo.dataInicio),
            dataFim: asString(periodo.dataFim)
        },
        ambiente: asNumber(data.ambiente, 1),
        tipoXml: tipoXmlBpe(asString(data.tipoXml, "xml_response")),
        totais: mapXmlPeriodoTotais(data.totais),
        downloadDisponivel: data.downloadDisponivel === true,
        downloadUrl: asString(data.downloadUrl)
    };
}

export function mapDashboard(raw: unknown): BpeAdminDashboardResponseDTO {
    const data = asRecord(raw);
    const periodo = asRecord(data.periodo);
    return {
        periodo: {
            dataInicio: asString(periodo.dataInicio),
            dataFim: asString(periodo.dataFim)
        },
        totais: mapTotais(data.totais),
        taxaRejeicao: asNumber(data.taxaRejeicao),
        taxaCancelamento: asNumber(data.taxaCancelamento),
        evolucao: asArray(data.evolucao).map(mapEvolucao)
    };
}

export function mapEmpresaLista(raw: unknown): BpeAdminEmpresaListaResponseDTO {
    const data = asRecord(raw);
    return {
        empresas: asArray(data.empresas).map(mapEmpresa),
        total: asNumber(data.total),
        pagina: asNumber(data.pagina, 1),
        porPagina: asNumber(data.porPagina, 20)
    };
}

export function mapEmissaoLista(raw: unknown): BpeAdminEmissaoListaResponseDTO {
    const data = asRecord(raw);
    return {
        emissoes: asArray(data.emissoes).map(mapEmissao),
        total: asNumber(data.total),
        pagina: asNumber(data.pagina, 1),
        porPagina: asNumber(data.porPagina, 20)
    };
}

export function mapEmissaoDetalhe(raw: unknown): BpeAdminEmissaoDetalheResponseDTO {
    const data = asRecord(raw);
    const empresa = asRecord(data.empresa);
    const viagem = asRecord(data.viagem);
    const auditoria = asRecord(data.auditoria);
    return {
        emissao: mapEmissao(data.emissao),
        empresa: {
            id: asNullableNumber(empresa.id),
            cnpj: asNullableString(empresa.cnpj),
            ie: asNullableString(empresa.ie),
            nome: asNullableString(empresa.nome),
            nomeFantasia: asNullableString(empresa.nomeFantasia),
            uf: asNullableString(empresa.uf),
            municipio: asNullableString(empresa.municipio)
        },
        viagem: {
            viagemId: asNullableNumber(viagem.viagemId),
            dataViagem: asNullableString(viagem.dataViagem),
            hora: asNullableString(viagem.hora),
            prefixo: asNullableString(viagem.prefixo),
            percurso: asNullableString(viagem.percurso),
            origem: asNullableString(viagem.origem),
            destino: asNullableString(viagem.destino),
            poltrona: asNullableString(viagem.poltrona),
            valor: asNullableString(viagem.valor)
        },
        linhaDoTempo: asArray(data.linhaDoTempo).map((item) => {
            const evento = asRecord(item);
            return {
                evento: asString(evento.evento),
                em: asNullableString(evento.em),
                descricao: asString(evento.descricao),
                codigoStatus: asNumber(evento.codigoStatus)
            };
        }),
        auditoria: {
            xmlEnviado: asNullableString(auditoria.xmlEnviado),
            xmlResponse: asNullableString(auditoria.xmlResponse),
            xmlEvento: asNullableString(auditoria.xmlEvento),
            xmlEventoResposta: asNullableString(auditoria.xmlEventoResposta),
            snapshot: asNullableRecord(auditoria.snapshot),
            respostaApi: asNullableRecord(auditoria.respostaApi),
            justificativaCancelamento: asNullableString(auditoria.justificativaCancelamento),
            dataRecebimento: asNullableString(auditoria.dataRecebimento),
            numeroRecibo: asNullableString(auditoria.numeroRecibo),
            codigoUf: asNullableNumber(auditoria.codigoUf),
            versaoAplicativo: asNullableString(auditoria.versaoAplicativo),
            cBp: asNullableString(auditoria.cBp)
        }
    };
}

export function mapRanking(raw: unknown): BpeAdminRankingResponseDTO {
    const data = asRecord(raw);
    return {
        ranking: asArray(data.ranking).map((item) => {
            const row = asRecord(item);
            return {
                codigoStatus: asNumber(row.codigoStatus),
                motivo: asString(row.motivo),
                total: asNumber(row.total),
                percentual: asNumber(row.percentual)
            };
        }),
        totalRejeicoes: asNumber(data.totalRejeicoes)
    };
}

export function mapAlertaLista(raw: unknown): BpeAdminAlertaListaResponseDTO {
    const data = asRecord(raw);
    return {
        alertas: asArray(data.alertas).map(mapAlerta),
        total: asNumber(data.total),
        pagina: asNumber(data.pagina, 1),
        porPagina: asNumber(data.porPagina, 20)
    };
}

export function mapCancelamento(raw: unknown): BpeAdminCancelamentoResponseDTO {
    const data = asRecord(raw);
    return {
        ambiente: asNumber(data.ambiente),
        codigoUf: asNumber(data.codigoUf),
        versaoAplicativo: asString(data.versaoAplicativo),
        codigoStatus: asNumber(data.codigoStatus),
        motivo: asString(data.motivo),
        chaveBpe: asNullableString(data.chaveBpe),
        protocolo: asNullableString(data.protocolo),
        dataRegistro: asNullableString(data.dataRegistro),
        xmlResponse: asNullableString(data.xmlResponse)
    };
}

function mapEmissao(raw: unknown): BpeAdminEmissaoItemDTO {
    const data = asRecord(raw);
    return {
        id: asNumber(data.id),
        clientUuid: asString(data.clientUuid),
        status: asString(data.status),
        situacao: asString(data.situacao),
        codigoStatus: asNumber(data.codigoStatus),
        motivo: asString(data.motivo),
        chaveBpe: asNullableString(data.chaveBpe),
        protocolo: asNullableString(data.protocolo),
        nBp: asNullableNumber(data.nBp),
        serie: asNullableNumber(data.serie),
        ambiente: asNumber(data.ambiente),
        emitenteId: asNullableNumber(data.emitenteId),
        emitenteCnpj: asNullableString(data.emitenteCnpj),
        emitenteNome: asNullableString(data.emitenteNome),
        viagemId: asNullableNumber(data.viagemId),
        dataViagem: asNullableString(data.dataViagem),
        poltrona: asNullableString(data.poltrona),
        origem: asNullableString(data.origem),
        destino: asNullableString(data.destino),
        hora: asNullableString(data.hora),
        prefixo: asNullableString(data.prefixo),
        valor: asNullableString(data.valor),
        protocoloCancelamento: asNullableString(data.protocoloCancelamento),
        canceladoEm: asNullableString(data.canceladoEm),
        criadoEm: asNullableString(data.criadoEm),
        atualizadoEm: asNullableString(data.atualizadoEm)
    };
}

function mapEmpresa(raw: unknown): BpeAdminEmpresaItemDTO {
    const data = asRecord(raw);
    return {
        id: asNullableNumber(data.id),
        cnpj: asString(data.cnpj),
        ie: asString(data.ie),
        nome: asString(data.nome),
        nomeFantasia: asNullableString(data.nomeFantasia),
        uf: asString(data.uf),
        municipio: asString(data.municipio),
        series: asArray(data.series).map((item) => asNumber(item)),
        metricas: mapTotais(data.metricas)
    };
}

function mapAlerta(raw: unknown): BpeAdminAlertaItemDTO {
    const data = asRecord(raw);
    return {
        id: asNumber(data.id),
        tipo: asString(data.tipo),
        severidade: asString(data.severidade),
        mensagem: asString(data.mensagem),
        clientUuid: asString(data.clientUuid),
        status: asString(data.status),
        situacao: asString(data.situacao),
        codigoStatus: asNumber(data.codigoStatus),
        chaveBpe: asNullableString(data.chaveBpe),
        nBp: asNullableNumber(data.nBp),
        processandoAte: asNullableString(data.processandoAte),
        minutosEmAberto: asNumber(data.minutosEmAberto),
        criadoEm: asNullableString(data.criadoEm),
        atualizadoEm: asNullableString(data.atualizadoEm)
    };
}

function mapXmlPeriodoTotais(raw: unknown): BpeAdminXmlPeriodoTotaisDTO {
    const data = asRecord(raw);
    return {
        emissoes: asNumber(data.emissoes),
        comXmlEnviado: asNumber(data.comXmlEnviado),
        comXmlResposta: asNumber(data.comXmlResposta),
        arquivos: asNumber(data.arquivos)
    };
}

function mapTotais(raw: unknown): BpeAdminTotaisDTO {
    const data = asRecord(raw);
    return {
        total: asNumber(data.total),
        autorizado: asNumber(data.autorizado),
        pendente: asNumber(data.pendente),
        rejeitado: asNumber(data.rejeitado),
        cancelado: asNumber(data.cancelado),
        processando: asNumber(data.processando)
    };
}

function mapEvolucao(raw: unknown): BpeAdminEvolucaoItemDTO {
    const data = asRecord(raw);
    return {
        dia: asString(data.dia),
        total: asNumber(data.total),
        autorizado: asNumber(data.autorizado),
        pendente: asNumber(data.pendente),
        rejeitado: asNumber(data.rejeitado),
        cancelado: asNumber(data.cancelado),
        processando: asNumber(data.processando)
    };
}

function asRecord(value: unknown): Record<string, unknown> {
    if (value != null && typeof value === "object" && !Array.isArray(value)) {
        return value as Record<string, unknown>;
    }
    return {};
}

function asArray(value: unknown): unknown[] {
    return Array.isArray(value) ? value : [];
}

function asString(value: unknown, fallback = ""): string {
    if (value == null) return fallback;
    return String(value);
}

function asNullableString(value: unknown): string | null {
    if (value == null || value === "") return null;
    return String(value);
}

function asNumber(value: unknown, fallback = 0): number {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
}

function asNullableNumber(value: unknown): number | null {
    if (value == null || value === "") return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
}

function asNullableRecord(value: unknown): Record<string, unknown> | null {
    if (value == null) return null;
    if (typeof value === "object" && !Array.isArray(value)) {
        return value as Record<string, unknown>;
    }
    return null;
}
