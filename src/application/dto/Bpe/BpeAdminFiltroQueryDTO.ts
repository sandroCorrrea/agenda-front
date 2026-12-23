export type BpeAdminStatus =
    | "autorizado"
    | "pendente"
    | "rejeitado"
    | "cancelado"
    | "processando";

/** Query de listagem/dashboard. Chaves em snake_case, como o FormRequest do back. */
export interface BpeAdminFiltroQueryDTO {
    q?: string;
    page?: number;
    per_page?: number;
    status?: BpeAdminStatus;
    emitente_id?: number;
    data_inicio?: string;
    data_fim?: string;
    /** `1` Produção, `2` Homologação. Nas listagens o front envia sempre um destes valores. */
    ambiente?: 1 | 2;
    serie?: number;
    chave_bpe?: string;
    n_bp?: number;
    viagem_id?: number;
    data_viagem?: string;
    codigo_status?: number;
    minutos?: number;
}
