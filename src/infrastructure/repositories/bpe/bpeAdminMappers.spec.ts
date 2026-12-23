import { describe, expect, it } from "vitest";
import {
    mapDashboard,
    mapEmissaoLista,
    mapXmlPeriodoResumo,
    paramsConsultaBpe,
    paramsConsultaXmlBpe
} from "@/infrastructure/repositories/bpe/bpeAdminMappers";

describe("bpeAdminMappers", () => {
    it("serializa só os query params preenchidos em snake_case", () => {
        expect(
            paramsConsultaBpe({
                page: 1,
                per_page: 20,
                data_inicio: "2026-12-01",
                data_fim: "2026-12-23",
                emitente_id: 1
            })
        ).toEqual({
            page: 1,
            per_page: 20,
            data_inicio: "2026-12-01",
            data_fim: "2026-12-23",
            emitente_id: 1,
            ambiente: 1
        });
    });

    it("sempre envia ambiente 1 ou 2 nas consultas de listagem", () => {
        expect(paramsConsultaBpe({}).ambiente).toBe(1);
        expect(paramsConsultaBpe({ ambiente: 2 }).ambiente).toBe(2);
    });

    it("lê dashboard e listagem em camelCase", () => {
        const dashboard = mapDashboard({
            periodo: { dataInicio: "2026-11-24", dataFim: "2026-12-23" },
            totais: {
                total: 4,
                autorizado: 1,
                pendente: 0,
                rejeitado: 3,
                cancelado: 0,
                processando: 0
            },
            taxaRejeicao: 75,
            taxaCancelamento: 0,
            evolucao: [{ dia: "2026-12-23", total: 1, autorizado: 1, pendente: 0, rejeitado: 0, cancelado: 0, processando: 0 }]
        });
        expect(dashboard.totais.rejeitado).toBe(3);
        expect(dashboard.evolucao[0]?.dia).toBe("2026-12-23");

        const lista = mapEmissaoLista({
            emissoes: [
                {
                    id: 208,
                    clientUuid: "48c93da3-ee8f-4736-928c-dae5ab772461",
                    status: "autorizado",
                    situacao: "concluida",
                    codigoStatus: 100,
                    motivo: "Autorizado o uso do BP-e",
                    chaveBpe: "31261218077651000145630010000577662692956147",
                    protocolo: "131260333358002",
                    nBp: 57766,
                    serie: 1,
                    ambiente: 1,
                    emitenteId: 1,
                    emitenteCnpj: "18077651000145",
                    emitenteNome: "VIACAO SANTA ELIZABETH LTDA",
                    viagemId: 1,
                    dataViagem: "2026-12-23",
                    poltrona: "36",
                    origem: "ALEGRIA",
                    destino: "CARATINGA",
                    hora: "07:00",
                    prefixo: "5001",
                    valor: "42.20",
                    protocoloCancelamento: null,
                    canceladoEm: null,
                    criadoEm: "2026-12-23 10:00:00",
                    atualizadoEm: "2026-12-23 10:00:05"
                }
            ],
            total: 10,
            pagina: 1,
            porPagina: 20
        });
        expect(lista.emissoes[0]?.nBp).toBe(57766);
        expect(lista.porPagina).toBe(20);
    });

    it("omite mes no ano inteiro e ambiente em Produção na consulta de XMLs", () => {
        expect(paramsConsultaXmlBpe({ ano: 2026, mes: 12, tipo_xml: "xml_response" })).toEqual({
            ano: 2026,
            mes: 12,
            tipo_xml: "xml_response"
        });
        expect(paramsConsultaXmlBpe({ ano: 2026, tipo_xml: "xml_enviado" })).toEqual({
            ano: 2026,
            tipo_xml: "xml_enviado"
        });
        expect(
            paramsConsultaXmlBpe({
                ano: 2026,
                mes: 12,
                ambiente: 2,
                emitente_id: 1,
                status: "autorizado",
                tipo_xml: "xml_response"
            })
        ).toEqual({
            ano: 2026,
            mes: 12,
            ambiente: 2,
            emitente_id: 1,
            status: "autorizado",
            tipo_xml: "xml_response"
        });
    });

    it("lê o resumo de XMLs com mês nulo no ano inteiro", () => {
        const resumo = mapXmlPeriodoResumo({
            periodo: {
                ano: 2026,
                mes: null,
                dataInicio: "2026-01-01",
                dataFim: "2026-12-31"
            },
            ambiente: 1,
            tipoXml: "xml_response",
            totais: {
                emissoes: 1,
                comXmlEnviado: 1,
                comXmlResposta: 1,
                arquivos: 1
            },
            downloadDisponivel: true,
            downloadUrl: "/api/admin/bpe/xmls/download?ano=2026&ambiente=1&tipo_xml=xml_response"
        });
        expect(resumo.periodo.mes).toBeNull();
        expect(resumo.tipoXml).toBe("xml_response");
        expect(resumo.totais.comXmlEnviado).toBe(1);
        expect(resumo.totais.arquivos).toBe(1);
        expect(resumo.downloadDisponivel).toBe(true);
    });
});
