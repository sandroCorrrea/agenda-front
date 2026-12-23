import type { BpeAdminFiltroQueryDTO, BpeAdminStatus } from "@/application/dto/Bpe/BpeAdminFiltroQueryDTO";
import { lerErroApi } from "@/shared/utils/apiMensagem";

export const BPE_POR_PAGINA = 20;
export const BPE_MINUTOS_ALERTA_PADRAO = 5;
export const BPE_CODIGO_CANCELAMENTO_OK = 135;
export const BPE_MENU_CODIGO = "admin.bpe_emissoes";
export const BPE_AMBIENTE_PRODUCAO = "1";
export const BPE_AMBIENTE_HOMOLOGACAO = "2";

export const BPE_STATUS_LABELS: Record<BpeAdminStatus, string> = {
    autorizado: "Autorizado",
    pendente: "Pendente",
    rejeitado: "Rejeitado",
    cancelado: "Cancelado",
    processando: "Processando"
};

export const BPE_STATUS_OPCOES: BpeAdminStatus[] = [
    "autorizado",
    "pendente",
    "rejeitado",
    "cancelado",
    "processando"
];

export type BpeAdminFiltrosState = {
    q: string;
    status: string;
    emitente_id: string;
    data_inicio: string;
    data_fim: string;
    ambiente: string;
    /** `input type="number"` no Vue 3.5 grava número depois da edição. */
    serie: string | number;
    chave_bpe: string;
    n_bp: string | number;
    viagem_id: string | number;
    data_viagem: string;
    codigo_status: string | number;
    minutos: string | number;
};

export function periodoUltimos30Dias(hoje = new Date()): { data_inicio: string; data_fim: string } {
    const fim = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    const inicio = new Date(fim);
    inicio.setDate(inicio.getDate() - 29);
    return {
        data_inicio: formatarYmd(inicio),
        data_fim: formatarYmd(fim)
    };
}

export function filtrosIniciaisBpe(hoje = new Date()): BpeAdminFiltrosState {
    const periodo = periodoUltimos30Dias(hoje);
    return {
        q: "",
        status: "",
        emitente_id: "",
        data_inicio: periodo.data_inicio,
        data_fim: periodo.data_fim,
        ambiente: BPE_AMBIENTE_PRODUCAO,
        serie: "",
        chave_bpe: "",
        n_bp: "",
        viagem_id: "",
        data_viagem: "",
        codigo_status: "",
        minutos: String(BPE_MINUTOS_ALERTA_PADRAO)
    };
}

export function chaveBpeValida(chave: string | null | undefined): boolean {
    return Boolean(chave && /^[0-9]{44}$/.test(chave));
}

export function podeCancelarEmissao(status: string, chaveBpe: string | null | undefined): boolean {
    return status === "autorizado" && chaveBpeValida(chaveBpe);
}

export function justificativaCancelamentoValida(texto: string): boolean {
    const limpo = texto.trim();
    return limpo.length >= 15 && limpo.length <= 255;
}

export function rotuloStatusBpe(status: string): string {
    return BPE_STATUS_LABELS[status as BpeAdminStatus] ?? status;
}

export function rotuloAmbienteBpe(ambiente: number | null | undefined): string {
    if (ambiente === 1) return "Produção";
    if (ambiente === 2) return "Homologação";
    if (ambiente == null) return "—";
    return String(ambiente);
}

export function rotuloEventoBpe(evento: string): string {
    if (evento === "reserva") return "Reserva";
    if (evento === "envio_sefaz") return "Envio à SEFAZ";
    if (evento === "retorno_sefaz") return "Retorno da SEFAZ";
    if (evento === "cancelamento") return "Cancelamento";
    return evento;
}

export function rotuloTipoAlerta(tipo: string): string {
    if (tipo === "lock_expirado") return "Lock expirado";
    if (tipo === "processamento_travado") return "Processamento travado";
    return tipo;
}

export function textoOuTraco(valor: string | number | null | undefined): string {
    if (valor == null) return "—";
    const texto = String(valor).trim();
    return texto ? texto : "—";
}

export function formatarPercentualBpe(valor: number): string {
    return `${valor.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;
}

export function formatarValorBpe(valor: string | number | null | undefined): string {
    if (valor == null) return "—";
    const texto = String(valor).trim();
    if (!texto) return "—";

    const normalizado = texto.includes(",")
        ? texto.replace(/\./g, "").replace(",", ".")
        : texto;
    const numero = Number(normalizado);
    if (!Number.isFinite(numero)) return texto;

    return numero.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

export function montarQueryBpe(
    filtros: BpeAdminFiltrosState,
    extras: {
        page?: number;
        per_page?: number;
        incluirStatus?: boolean;
        incluirMinutos?: boolean;
        incluirCodigoStatus?: boolean;
    } = {}
): BpeAdminFiltroQueryDTO {
    const query: BpeAdminFiltroQueryDTO = {
        data_inicio: filtros.data_inicio,
        data_fim: filtros.data_fim
    };

    if (extras.page != null) query.page = extras.page;
    if (extras.per_page != null) query.per_page = extras.per_page;

    const busca = textoFiltroBpe(filtros.q).slice(0, 160);
    if (busca) query.q = busca;

    if (extras.incluirStatus !== false && isStatusBpe(filtros.status)) {
        query.status = filtros.status;
    }

    const emitenteId = inteiroPositivo(filtros.emitente_id);
    if (emitenteId != null) query.emitente_id = emitenteId;

    query.ambiente = ambienteQueryBpe(filtros.ambiente);

    const serie = inteiroNaoNegativo(filtros.serie, 999);
    if (serie != null) query.serie = serie;

    const chave = textoFiltroBpe(filtros.chave_bpe).replace(/\D/g, "");
    if (chaveBpeValida(chave)) query.chave_bpe = chave;

    const nBp = inteiroPositivo(filtros.n_bp);
    if (nBp != null) query.n_bp = nBp;

    const viagemId = inteiroPositivo(filtros.viagem_id);
    if (viagemId != null) query.viagem_id = viagemId;

    if (filtros.data_viagem) query.data_viagem = filtros.data_viagem;

    if (extras.incluirCodigoStatus !== false) {
        const codigo = inteiroNaoNegativo(filtros.codigo_status);
        if (codigo != null) query.codigo_status = codigo;
    }

    if (extras.incluirMinutos) {
        const minutos = inteiroPositivo(filtros.minutos);
        if (minutos != null && minutos <= 1440) query.minutos = minutos;
    }

    return query;
}

export function mensagemErroBpe(erro: unknown, fallback: string): string {
    const lido = lerErroApi(erro, fallback);
    if (lido.status === 401) return "Sessão expirada. Faça login novamente.";
    if (lido.status === 403) {
        return lido.mensagem || "Você não tem permissão para realizar esta ação.";
    }
    return lido.mensagem || fallback;
}

export function ambienteQueryBpe(valor: string | number | null | undefined): 1 | 2 {
    return String(valor) === BPE_AMBIENTE_HOMOLOGACAO ? 2 : 1;
}

export function textoFiltroBpe(valor: string | number | null | undefined): string {
    if (valor == null) return "";
    return String(valor).trim();
}

export function filtroBpePreenchido(valor: string | number | null | undefined): boolean {
    return textoFiltroBpe(valor) !== "";
}

function isStatusBpe(valor: string): valor is BpeAdminStatus {
    return (BPE_STATUS_OPCOES as string[]).includes(valor);
}

function formatarYmd(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

function inteiroPositivo(valor: string | number | null | undefined): number | null {
    const texto = textoFiltroBpe(valor);
    if (!texto) return null;
    const n = Number(texto);
    if (!Number.isInteger(n) || n < 1) return null;
    return n;
}

function inteiroNaoNegativo(valor: string | number | null | undefined, max?: number): number | null {
    const texto = textoFiltroBpe(valor);
    if (!texto) return null;
    const n = Number(texto);
    if (!Number.isInteger(n) || n < 0) return null;
    if (max != null && n > max) return null;
    return n;
}
