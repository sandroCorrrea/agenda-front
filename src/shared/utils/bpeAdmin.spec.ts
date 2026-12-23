import { describe, expect, it } from "vitest";
import {
    ambienteQueryBpe,
    chaveBpeValida,
    filtrosIniciaisBpe,
    formatarValorBpe,
    justificativaCancelamentoValida,
    montarQueryBpe,
    periodoUltimos30Dias,
    podeCancelarEmissao
} from "@/shared/utils/bpeAdmin";

describe("bpeAdmin", () => {
    it("monta o período padrão dos últimos 30 dias", () => {
        const periodo = periodoUltimos30Dias(new Date(2026, 11, 23));
        expect(periodo).toEqual({
            data_inicio: "2026-11-24",
            data_fim: "2026-12-23"
        });
    });

    it("envia query em snake_case e omite filtros vazios", () => {
        const filtros = filtrosIniciaisBpe(new Date(2026, 11, 23));
        filtros.q = "57766";
        filtros.status = "autorizado";
        filtros.emitente_id = "1";
        filtros.chave_bpe = "31261218077651000145630010000577662692956147";
        filtros.n_bp = "57766";

        expect(
            montarQueryBpe(filtros, { page: 1, per_page: 20, incluirMinutos: true })
        ).toEqual({
            data_inicio: "2026-11-24",
            data_fim: "2026-12-23",
            page: 1,
            per_page: 20,
            q: "57766",
            status: "autorizado",
            emitente_id: 1,
            chave_bpe: "31261218077651000145630010000577662692956147",
            n_bp: 57766,
            ambiente: 1,
            minutos: 5
        });
    });

    it("inicia o filtro de ambiente em Produção e envia 1 ou 2", () => {
        const filtros = filtrosIniciaisBpe(new Date(2026, 11, 23));
        expect(filtros.ambiente).toBe("1");
        expect(montarQueryBpe(filtros).ambiente).toBe(1);

        filtros.ambiente = "2";
        expect(montarQueryBpe(filtros).ambiente).toBe(2);
        expect(ambienteQueryBpe("")).toBe(1);
        expect(ambienteQueryBpe(null)).toBe(1);
        expect(ambienteQueryBpe("2")).toBe(2);
    });

    it("aceita filtros numéricos gravados pelo input type=number", () => {
        const filtros = filtrosIniciaisBpe(new Date(2026, 11, 23));
        filtros.serie = 1;
        filtros.n_bp = 57766;
        filtros.viagem_id = 9;
        filtros.codigo_status = 100;
        filtros.minutos = 15;

        expect(
            montarQueryBpe(filtros, { page: 1, per_page: 20, incluirMinutos: true })
        ).toEqual({
            data_inicio: "2026-11-24",
            data_fim: "2026-12-23",
            page: 1,
            per_page: 20,
            serie: 1,
            n_bp: 57766,
            viagem_id: 9,
            codigo_status: 100,
            ambiente: 1,
            minutos: 15
        });
    });

    it("formata o valor do BP-e no padrão brasileiro", () => {
        expect(formatarValorBpe("42.20")).toBe("R$\u00a042,20");
        expect(formatarValorBpe("1234.5")).toBe("R$\u00a01.234,50");
        expect(formatarValorBpe("1.234,50")).toBe("R$\u00a01.234,50");
        expect(formatarValorBpe(null)).toBe("—");
        expect(formatarValorBpe("")).toBe("—");
    });

    it("só aceita chave com 44 dígitos e justificativa entre 15 e 255", () => {
        expect(chaveBpeValida("31261218077651000145630010000577662692956147")).toBe(true);
        expect(chaveBpeValida("123")).toBe(false);
        expect(podeCancelarEmissao("autorizado", "31261218077651000145630010000577662692956147")).toBe(
            true
        );
        expect(podeCancelarEmissao("rejeitado", "31261218077651000145630010000577662692956147")).toBe(
            false
        );
        expect(justificativaCancelamentoValida("curta")).toBe(false);
        expect(justificativaCancelamentoValida("Cancelamento solicitado pelo administrador")).toBe(
            true
        );
    });
});
