import axios, { type AxiosInstance, type AxiosResponse } from "axios";
import type { BpeAdminAlertaListaResponseDTO } from "@/application/dto/Bpe/BpeAdminAlertaListaResponseDTO";
import type { BpeAdminCancelamentoRequestDTO } from "@/application/dto/Bpe/BpeAdminCancelamentoRequestDTO";
import type { BpeAdminCancelamentoResponseDTO } from "@/application/dto/Bpe/BpeAdminCancelamentoResponseDTO";
import type { BpeAdminDashboardResponseDTO } from "@/application/dto/Bpe/BpeAdminDashboardResponseDTO";
import type { BpeAdminEmissaoDetalheResponseDTO } from "@/application/dto/Bpe/BpeAdminEmissaoDetalheResponseDTO";
import type { BpeAdminEmissaoListaResponseDTO } from "@/application/dto/Bpe/BpeAdminEmissaoListaResponseDTO";
import type { BpeAdminEmpresaListaResponseDTO } from "@/application/dto/Bpe/BpeAdminEmpresaListaResponseDTO";
import type { BpeAdminFiltroQueryDTO } from "@/application/dto/Bpe/BpeAdminFiltroQueryDTO";
import type { BpeAdminRankingResponseDTO } from "@/application/dto/Bpe/BpeAdminRankingResponseDTO";
import type { BpeAdminXmlPeriodoDownloadDTO } from "@/application/dto/Bpe/BpeAdminXmlPeriodoDownloadDTO";
import type { BpeAdminXmlPeriodoQueryDTO } from "@/application/dto/Bpe/BpeAdminXmlPeriodoQueryDTO";
import type { BpeAdminXmlPeriodoResumoResponseDTO } from "@/application/dto/Bpe/BpeAdminXmlPeriodoResumoResponseDTO";
import type { IBpeAdminRepository } from "@/domain/repositories/IBpeAdminRepository";
import {
    mapAlertaLista,
    mapCancelamento,
    mapDashboard,
    mapEmissaoDetalhe,
    mapEmissaoLista,
    mapEmpresaLista,
    mapRanking,
    mapXmlPeriodoResumo,
    paramsConsultaBpe,
    paramsConsultaXmlBpe
} from "@/infrastructure/repositories/bpe/bpeAdminMappers";
import { BpeAdminXmlDownloadErro } from "@/shared/errors/BpeAdminXmlDownloadErro";
import { nomeArquivoDoContentDisposition } from "@/shared/utils/contentDispositionFilename";
import { ambienteArquivoXmlBpe, nomeArquivoXmlBpe } from "@/shared/utils/bpeAdminXml";

export class BpeAdminRepository implements IBpeAdminRepository {
    constructor(private api: AxiosInstance) {}

    async dashboard(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminDashboardResponseDTO> {
        const resp = await this.api.get("/admin/bpe/dashboard", {
            params: paramsConsultaBpe(query)
        });
        return mapDashboard(resp.data);
    }

    async listarEmpresas(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminEmpresaListaResponseDTO> {
        const resp = await this.api.get("/admin/bpe/empresas", {
            params: paramsConsultaBpe(query)
        });
        return mapEmpresaLista(resp.data);
    }

    async listarEmissoes(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminEmissaoListaResponseDTO> {
        const resp = await this.api.get("/admin/bpe/emissoes", {
            params: paramsConsultaBpe(query)
        });
        return mapEmissaoLista(resp.data);
    }

    async detalheEmissao(id: number): Promise<BpeAdminEmissaoDetalheResponseDTO> {
        const resp = await this.api.get(`/admin/bpe/emissoes/${id}`);
        return mapEmissaoDetalhe(resp.data);
    }

    async listarRejeicoes(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminEmissaoListaResponseDTO> {
        const resp = await this.api.get("/admin/bpe/rejeicoes", {
            params: paramsConsultaBpe(query)
        });
        return mapEmissaoLista(resp.data);
    }

    async rankingRejeicoes(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminRankingResponseDTO> {
        const resp = await this.api.get("/admin/bpe/rejeicoes/ranking", {
            params: paramsConsultaBpe(query)
        });
        return mapRanking(resp.data);
    }

    async listarCancelamentos(
        query: BpeAdminFiltroQueryDTO
    ): Promise<BpeAdminEmissaoListaResponseDTO> {
        const resp = await this.api.get("/admin/bpe/cancelamentos", {
            params: paramsConsultaBpe(query)
        });
        return mapEmissaoLista(resp.data);
    }

    async cancelar(dto: BpeAdminCancelamentoRequestDTO): Promise<BpeAdminCancelamentoResponseDTO> {
        const resp = await this.api.post("/admin/bpe/cancelamentos", {
            chave_bpe: dto.chave_bpe,
            justificativa: dto.justificativa
        });
        return mapCancelamento(resp.data);
    }

    async listarAlertas(query: BpeAdminFiltroQueryDTO): Promise<BpeAdminAlertaListaResponseDTO> {
        const resp = await this.api.get("/admin/bpe/alertas", {
            params: paramsConsultaBpe(query)
        });
        return mapAlertaLista(resp.data);
    }

    async resumoXmls(query: BpeAdminXmlPeriodoQueryDTO): Promise<BpeAdminXmlPeriodoResumoResponseDTO> {
        const resp = await this.api.get("/admin/bpe/xmls/resumo", {
            params: paramsConsultaXmlBpe(query)
        });
        return mapXmlPeriodoResumo(resp.data);
    }

    async baixarXmls(query: BpeAdminXmlPeriodoQueryDTO): Promise<BpeAdminXmlPeriodoDownloadDTO> {
        const fallback = nomeArquivoXmlBpe(
            query.ano,
            query.mes ?? null,
            ambienteArquivoXmlBpe(query),
            query.tipo_xml
        );

        try {
            const resp = await this.api.get("/admin/bpe/xmls/download", {
                params: paramsConsultaXmlBpe(query),
                responseType: "blob",
                headers: { Accept: "application/zip, application/json" }
            });
            const blob = resp.data as Blob;
            const contentType = headerTexto(resp, "content-type") ?? "";
            if (contentType.includes("application/json") || (await blobPareceJson(blob))) {
                throw new BpeAdminXmlDownloadErro(
                    resp.status,
                    await mensagemDeBlob(blob, "Não foi possível baixar os XMLs.")
                );
            }
            return {
                blob,
                filename: nomeArquivoDoContentDisposition(
                    headerTexto(resp, "content-disposition"),
                    fallback
                )
            };
        } catch (e: unknown) {
            if (e instanceof BpeAdminXmlDownloadErro) throw e;
            if (axios.isAxiosError(e) && e.response?.data instanceof Blob) {
                throw new BpeAdminXmlDownloadErro(
                    e.response.status,
                    await mensagemDeBlob(
                        e.response.data,
                        mensagemPadraoDownload(e.response.status)
                    )
                );
            }
            if (axios.isAxiosError(e)) {
                throw new BpeAdminXmlDownloadErro(
                    e.response?.status ?? 0,
                    mensagemPadraoDownload(e.response?.status ?? 0)
                );
            }
            throw e;
        }
    }
}

function headerTexto(resp: AxiosResponse, nome: string): string | undefined {
    const valor = resp.headers?.[nome];
    if (typeof valor === "string") return valor;
    if (valor == null) return undefined;
    return String(valor);
}

async function blobPareceJson(blob: Blob): Promise<boolean> {
    if (blob.type.includes("application/json")) return true;
    if (blob.size === 0 || blob.size > 4096) return false;
    const inicio = (await blob.slice(0, 1).text()).trim();
    return inicio === "{" || inicio === "[";
}

async function mensagemDeBlob(blob: Blob, fallback: string): Promise<string> {
    try {
        const parsed = JSON.parse(await blob.text()) as {
            message?: unknown;
            errors?: Record<string, unknown>;
        };
        if (parsed.errors && typeof parsed.errors === "object") {
            for (const value of Object.values(parsed.errors)) {
                if (!Array.isArray(value)) continue;
                const primeira = value.find((item) => typeof item === "string" && item.trim());
                if (typeof primeira === "string") return primeira;
            }
        }
        if (typeof parsed.message === "string" && parsed.message.trim()) {
            return parsed.message;
        }
        return fallback;
    } catch {
        return fallback;
    }
}

function mensagemPadraoDownload(status: number): string {
    if (status === 401) return "Sessão expirada. Faça login novamente.";
    if (status === 403) return "Você não tem permissão para realizar esta ação.";
    if (status === 404) return "Nenhum XML encontrado para o período informado.";
    if (status === 422) return "Os filtros informados são inválidos.";
    return "Não foi possível baixar os XMLs.";
}
