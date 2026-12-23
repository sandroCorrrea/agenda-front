import { BpeAdminRepository } from "@/infrastructure/repositories/BpeAdminRepository";
import { BpeAdminXmlDownloadErro } from "@/shared/errors/BpeAdminXmlDownloadErro";
import { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import { describe, expect, it, vi } from "vitest";

function repositorioComGet(get: ReturnType<typeof vi.fn>) {
    return new BpeAdminRepository({ get } as unknown as AxiosInstance);
}

function blobJson(payload: unknown): Blob {
    return new Blob([JSON.stringify(payload)], { type: "application/json" });
}

function erroAxios(status: number, data: unknown): AxiosError {
    const error = new AxiosError("Request failed");
    error.response = {
        status,
        data,
        statusText: "",
        headers: {},
        config: { headers: {} } as InternalAxiosRequestConfig
    };
    return error;
}

describe("BpeAdminRepository xmls", () => {
    it("consulta o resumo sem ambiente em Produção e sem mes no ano inteiro", async () => {
        const get = vi.fn().mockResolvedValue({
            data: {
                periodo: { ano: 2026, mes: null, dataInicio: "2026-01-01", dataFim: "2026-12-31" },
                ambiente: 1,
                tipoXml: "xml_response",
                totais: {
                    emissoes: 0,
                    comXmlEnviado: 0,
                    comXmlResposta: 0,
                    arquivos: 0
                },
                downloadDisponivel: false,
                downloadUrl: "/api/admin/bpe/xmls/download?ano=2026&ambiente=1&tipo_xml=xml_response"
            }
        });
        const repo = repositorioComGet(get);

        const resumo = await repo.resumoXmls({ ano: 2026, tipo_xml: "xml_response" });

        expect(get).toHaveBeenCalledWith("/admin/bpe/xmls/resumo", {
            params: { ano: 2026, tipo_xml: "xml_response" }
        });
        expect(resumo.downloadDisponivel).toBe(false);
        expect(resumo.periodo.mes).toBeNull();
    });

    it("baixa o ZIP, lê o filename do Content-Disposition e não trata sucesso como JSON", async () => {
        const zip = new Blob(["PK"], { type: "application/zip" });
        const get = vi.fn().mockResolvedValue({
            status: 200,
            data: zip,
            headers: {
                "content-type": "application/zip",
                "content-disposition":
                    'attachment; filename="bpe-xmls-2026-12-ambiente-1-xml_response.zip"'
            }
        });
        const repo = repositorioComGet(get);

        const arquivo = await repo.baixarXmls({ ano: 2026, mes: 12, tipo_xml: "xml_response" });

        expect(get).toHaveBeenCalledWith("/admin/bpe/xmls/download", {
            params: { ano: 2026, mes: 12, tipo_xml: "xml_response" },
            responseType: "blob",
            headers: { Accept: "application/zip, application/json" }
        });
        expect(arquivo.blob).toBe(zip);
        expect(arquivo.filename).toBe("bpe-xmls-2026-12-ambiente-1-xml_response.zip");
    });

    it("usa o nome anual de fallback quando o Content-Disposition não vem", async () => {
        const get = vi.fn().mockResolvedValue({
            status: 200,
            data: new Blob(["PK"], { type: "application/zip" }),
            headers: { "content-type": "application/zip" }
        });
        const repo = repositorioComGet(get);

        const arquivo = await repo.baixarXmls({
            ano: 2026,
            ambiente: 2,
            tipo_xml: "xml_enviado"
        });

        expect(get).toHaveBeenCalledWith(
            "/admin/bpe/xmls/download",
            expect.objectContaining({
                params: { ano: 2026, ambiente: 2, tipo_xml: "xml_enviado" }
            })
        );
        expect(arquivo.filename).toBe("bpe-xmls-2026-ambiente-2-xml_enviado.zip");
    });

    it("lê a mensagem JSON de um Blob 404 no download", async () => {
        const get = vi.fn().mockRejectedValue(
            erroAxios(404, blobJson({ message: "Nenhum XML encontrado para o período informado." }))
        );
        const repo = repositorioComGet(get);

        await expect(
            repo.baixarXmls({ ano: 2026, mes: 1, tipo_xml: "xml_enviado" })
        ).rejects.toMatchObject({
            status: 404,
            message: "Nenhum XML encontrado para o período informado."
        });
        await expect(
            repo.baixarXmls({ ano: 2026, mes: 1, tipo_xml: "xml_enviado" })
        ).rejects.toBeInstanceOf(BpeAdminXmlDownloadErro);
    });

    it("lê a primeira mensagem de errors de um Blob 422", async () => {
        const get = vi.fn().mockRejectedValue(
            erroAxios(
                422,
                blobJson({
                    message: "Dados inválidos",
                    errors: { ano: ["O campo ano é obrigatório."] }
                })
            )
        );
        const repo = repositorioComGet(get);

        await expect(repo.baixarXmls({ ano: 2026, tipo_xml: "xml_response" })).rejects.toMatchObject({
            status: 422,
            message: "O campo ano é obrigatório."
        });
    });

    it("mostra a mensagem 422 quando tipo_xml é inválido", async () => {
        const get = vi.fn().mockRejectedValue(
            erroAxios(
                422,
                blobJson({
                    message: "Dados inválidos",
                    errors: { tipo_xml: ["O campo tipo xml informado é inválido."] }
                })
            )
        );
        const repo = repositorioComGet(get);

        await expect(
            repo.baixarXmls({ ano: 2026, tipo_xml: "xml_response" })
        ).rejects.toMatchObject({
            status: 422,
            message: "O campo tipo xml informado é inválido."
        });
    });
});
