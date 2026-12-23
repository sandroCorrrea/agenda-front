import type { BpeAdminEmissaoItemDTO } from "./BpeAdminEmissaoItemDTO";

export interface BpeAdminEmissaoListaResponseDTO {
    emissoes: BpeAdminEmissaoItemDTO[];
    total: number;
    pagina: number;
    porPagina: number;
}
