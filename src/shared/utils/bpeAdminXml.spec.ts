import { describe, expect, it } from "vitest";
import {
    filtrosIniciaisXmlBpe,
    montarQueryXmlBpe,
    nomeArquivoXmlBpe,
    periodoDatasXmlBpe,
    rotuloPeriodoXmlBpe,
    rotuloTipoXmlBpe
} from "@/shared/utils/bpeAdminXml";

describe("bpeAdminXml", () => {
    it("inicia em Produção no mês e ano atuais com XML de retorno da SEFAZ", () => {
        expect(filtrosIniciaisXmlBpe(new Date(2026, 11, 23))).toEqual({
            ano: "2026",
            mes: "12",
            ambiente: "1",
            emitente_id: "",
            status: "",
            tipo_xml: "xml_response"
        });
    });

    it("sempre envia tipo_xml e omite mes no ano inteiro, ambiente em Produção e filtros vazios", () => {
        const filtros = filtrosIniciaisXmlBpe(new Date(2026, 11, 23));
        expect(montarQueryXmlBpe(filtros)).toEqual({
            ano: 2026,
            mes: 12,
            tipo_xml: "xml_response"
        });

        filtros.mes = "";
        filtros.emitente_id = "";
        filtros.status = "";
        expect(montarQueryXmlBpe(filtros)).toEqual({ ano: 2026, tipo_xml: "xml_response" });
    });

    it("envia xml_enviado quando o administrador troca o tipo", () => {
        const filtros = filtrosIniciaisXmlBpe(new Date(2026, 11, 23));
        filtros.tipo_xml = "xml_enviado";
        expect(montarQueryXmlBpe(filtros)?.tipo_xml).toBe("xml_enviado");
    });

    it("envia ambiente=2 só em Homologação e inclui empresa e status preenchidos", () => {
        const filtros = filtrosIniciaisXmlBpe(new Date(2026, 11, 23));
        filtros.ambiente = "2";
        filtros.emitente_id = "1";
        filtros.status = "autorizado";
        expect(montarQueryXmlBpe(filtros)).toEqual({
            ano: 2026,
            mes: 12,
            ambiente: 2,
            emitente_id: 1,
            status: "autorizado",
            tipo_xml: "xml_response"
        });
    });

    it("monta o intervalo de datas do mês ou do ano inteiro", () => {
        expect(periodoDatasXmlBpe({ ano: 2026, mes: 12, tipo_xml: "xml_response" })).toEqual({
            data_inicio: "2026-12-01",
            data_fim: "2026-12-31"
        });
        expect(periodoDatasXmlBpe({ ano: 2026, tipo_xml: "xml_response" })).toEqual({
            data_inicio: "2026-01-01",
            data_fim: "2026-12-31"
        });
    });

    it("usa o nome de arquivo com o tipo de XML quando o header não vier", () => {
        expect(nomeArquivoXmlBpe(2026, 12, 1, "xml_response")).toBe(
            "bpe-xmls-2026-12-ambiente-1-xml_response.zip"
        );
        expect(nomeArquivoXmlBpe(2026, null, 1, "xml_enviado")).toBe(
            "bpe-xmls-2026-ambiente-1-xml_enviado.zip"
        );
        expect(rotuloPeriodoXmlBpe(2026, "12")).toBe("dezembro de 2026");
        expect(rotuloPeriodoXmlBpe(2026, "")).toBe("ano inteiro de 2026");
        expect(rotuloTipoXmlBpe("xml_response")).toBe("XML de retorno da SEFAZ");
        expect(rotuloTipoXmlBpe("xml_enviado")).toBe("XML enviado para a SEFAZ");
    });
});
