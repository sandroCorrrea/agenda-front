<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import {
    RiArrowLeftLine,
    RiCloseLine,
    RiFileCopyLine,
    RiFileList3Line,
    RiForbidLine
} from "@remixicon/vue";
import AdminPageHero from "@/presentation/components/Admin/AdminPageHero.vue";
import BpeStatusBadge from "@/presentation/components/Bpe/BpeStatusBadge.vue";
import { useBpeAdminDetalhe } from "@/presentation/composables/Bpe/useBpeAdminDetalhe";
import { usePermissaoMenu } from "@/presentation/composables/Menu/usePermissaoMenu";
import { useAuthStore } from "@/presentation/store/useAuthStore";
import { cnpjMask } from "@/shared/utils/masks";
import { formatarDataIsoPtBr } from "@/shared/utils/date.util";
import {
    BPE_MENU_CODIGO,
    formatarValorBpe,
    podeCancelarEmissao,
    rotuloAmbienteBpe,
    rotuloEventoBpe,
    textoOuTraco
} from "@/shared/utils/bpeAdmin";
import "@/presentation/assets/styles/bpe-admin.css";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const { podeAtualizar } = usePermissaoMenu(BPE_MENU_CODIGO);
const podeCancelar = computed(() => auth.ehContabilidade || podeAtualizar.value);

const {
    detalhe,
    carregando,
    cancelando,
    erro,
    sucesso,
    camposCancelamento,
    carregar,
    cancelar
} = useBpeAdminDetalhe();

const id = computed(() => Number(route.params.id));
const modalAberto = ref(false);
const justificativa = ref("");
const xmlCopiado = ref<string | null>(null);

const emissao = computed(() => detalhe.value?.emissao ?? null);
const mostrarCancelar = computed(() =>
    Boolean(
        podeCancelar.value &&
            emissao.value &&
            podeCancelarEmissao(emissao.value.status, emissao.value.chaveBpe)
    )
);

onMounted(async () => {
    if (!Number.isFinite(id.value) || id.value <= 0) {
        await router.replace({ name: "AdministradorBpeEmissoes" });
        return;
    }
    try {
        await carregar(id.value);
    } catch {
        return;
    }
});

function abrirCancelamento() {
    modalAberto.value = true;
    justificativa.value = "";
}

function fecharCancelamento() {
    if (cancelando.value) return;
    modalAberto.value = false;
}

async function confirmarCancelamento() {
    if (!emissao.value?.chaveBpe) return;
    try {
        const resp = await cancelar(emissao.value.chaveBpe, justificativa.value, id.value);
        if (resp.codigoStatus === 135) modalAberto.value = false;
    } catch {
        /* erro no estado */
    }
}

async function copiarXml(rotulo: string, xml: string | null) {
    if (!xml) return;
    try {
        await navigator.clipboard.writeText(xml);
        xmlCopiado.value = rotulo;
        window.setTimeout(() => {
            if (xmlCopiado.value === rotulo) xmlCopiado.value = null;
        }, 1800);
    } catch {
        xmlCopiado.value = null;
    }
}

function snapshotLinhas(snapshot: Record<string, unknown> | null) {
    if (!snapshot) return [];
    return Object.entries(snapshot).map(([chave, valor]) => ({
        chave,
        valor: valor == null ? "—" : String(valor)
    }));
}
</script>

<template>
    <article class="admin-list-page min-vh-100 py-4">
        <div class="container">
            <AdminPageHero
                :title="emissao ? `BP-e ${textoOuTraco(emissao.nBp)}` : 'Detalhe do BP-e'"
                subtitle="Gestão > BPe · Linha do tempo, viagem e auditoria fiscal."
            >
                <template #icon><RiFileList3Line /></template>
                <template #actions>
                    <RouterLink :to="{ name: 'AdministradorBpeEmissoes' }" class="btn">
                        <RiArrowLeftLine class="me-1" />
                        Voltar à lista
                    </RouterLink>
                </template>
            </AdminPageHero>

            <div v-if="erro" class="bpe-alert bpe-alert--erro mb-3">{{ erro }}</div>
            <div v-if="sucesso" class="bpe-alert bpe-alert--ok mb-3">{{ sucesso }}</div>
            <div v-if="carregando" class="text-muted">Carregando detalhe...</div>

            <template v-else-if="detalhe && emissao">
                <section class="card border-0 shadow-sm bpe-panel mb-3">
                    <div class="card-body p-4">
                        <div class="d-flex flex-wrap justify-content-between gap-2 align-items-start mb-3">
                            <div>
                                <h2 class="bpe-subtitle mb-1">Emissão #{{ emissao.id }}</h2>
                                <p class="text-muted mb-0 small">{{ textoOuTraco(emissao.chaveBpe) }}</p>
                            </div>
                            <BpeStatusBadge :status="emissao.status" />
                        </div>

                        <div v-if="emissao.status === 'rejeitado'" class="bpe-alert bpe-alert--erro mb-3">
                            <strong>Motivo da rejeição:</strong>
                            {{ textoOuTraco(emissao.motivo) }}
                            <span class="d-block small">Código {{ emissao.codigoStatus }}</span>
                        </div>

                        <div class="row g-3">
                            <div class="col-md-4">
                                <p class="bpe-k">Protocolo</p>
                                <p class="bpe-v">{{ textoOuTraco(emissao.protocolo) }}</p>
                            </div>
                            <div class="col-md-4">
                                <p class="bpe-k">Série / ambiente</p>
                                <p class="bpe-v">
                                    {{ textoOuTraco(emissao.serie) }} · {{ rotuloAmbienteBpe(emissao.ambiente) }}
                                </p>
                            </div>
                            <div class="col-md-4">
                                <p class="bpe-k">Empresa</p>
                                <p class="bpe-v">
                                    {{ textoOuTraco(detalhe.empresa.nome || emissao.emitenteNome) }}
                                    <span class="d-block small text-muted">
                                        {{
                                            detalhe.empresa.cnpj || emissao.emitenteCnpj
                                                ? cnpjMask(String(detalhe.empresa.cnpj || emissao.emitenteCnpj))
                                                : "—"
                                        }}
                                    </span>
                                </p>
                            </div>
                            <div class="col-md-4">
                                <p class="bpe-k">Situação</p>
                                <p class="bpe-v">{{ textoOuTraco(emissao.situacao) }}</p>
                            </div>
                            <div class="col-md-4">
                                <p class="bpe-k">Valor</p>
                                <p class="bpe-v">{{ formatarValorBpe(emissao.valor) }}</p>
                            </div>
                            <div class="col-md-4">
                                <p class="bpe-k">Cancelamento</p>
                                <p class="bpe-v">
                                    {{ textoOuTraco(emissao.protocoloCancelamento) }}
                                    <span class="d-block small text-muted">{{ textoOuTraco(emissao.canceladoEm) }}</span>
                                </p>
                            </div>
                        </div>

                        <button
                            v-if="mostrarCancelar"
                            type="button"
                            class="btn bpe-btn bpe-btn--danger-outline mt-3"
                            @click="abrirCancelamento"
                        >
                            <RiForbidLine />
                            Cancelar BP-e
                        </button>
                    </div>
                </section>

                <section class="card border-0 shadow-sm bpe-panel mb-3">
                    <div class="card-body p-4">
                        <h2 class="bpe-subtitle">Viagem</h2>
                        <div class="row g-3">
                            <div class="col-md-4">
                                <p class="bpe-k">Percurso</p>
                                <p class="bpe-v">{{ textoOuTraco(detalhe.viagem.percurso) }}</p>
                            </div>
                            <div class="col-md-4">
                                <p class="bpe-k">Origem / destino</p>
                                <p class="bpe-v">
                                    {{ textoOuTraco(detalhe.viagem.origem) }} → {{ textoOuTraco(detalhe.viagem.destino) }}
                                </p>
                            </div>
                            <div class="col-md-4">
                                <p class="bpe-k">Data / hora</p>
                                <p class="bpe-v">
                                    {{ formatarDataIsoPtBr(detalhe.viagem.dataViagem) }}
                                    {{ textoOuTraco(detalhe.viagem.hora) }}
                                </p>
                            </div>
                            <div class="col-md-3">
                                <p class="bpe-k">Prefixo</p>
                                <p class="bpe-v">{{ textoOuTraco(detalhe.viagem.prefixo) }}</p>
                            </div>
                            <div class="col-md-3">
                                <p class="bpe-k">Poltrona</p>
                                <p class="bpe-v">{{ textoOuTraco(detalhe.viagem.poltrona) }}</p>
                            </div>
                            <div class="col-md-3">
                                <p class="bpe-k">Viagem</p>
                                <p class="bpe-v">{{ textoOuTraco(detalhe.viagem.viagemId) }}</p>
                            </div>
                            <div class="col-md-3">
                                <p class="bpe-k">Valor</p>
                                <p class="bpe-v">{{ formatarValorBpe(detalhe.viagem.valor) }}</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section class="card border-0 shadow-sm bpe-panel mb-3">
                    <div class="card-body p-4">
                        <h2 class="bpe-subtitle">Linha do tempo</h2>
                        <ol class="bpe-timeline">
                            <li v-for="(evento, idx) in detalhe.linhaDoTempo" :key="`${evento.evento}-${idx}`">
                                <strong>{{ rotuloEventoBpe(evento.evento) }}</strong>
                                <span class="d-block small text-muted">{{ textoOuTraco(evento.em) }}</span>
                                <span>{{ evento.descricao }}</span>
                                <span class="d-block small">Código {{ evento.codigoStatus }}</span>
                            </li>
                        </ol>
                    </div>
                </section>

                <section class="card border-0 shadow-sm bpe-panel mb-3">
                    <div class="card-body p-4">
                        <h2 class="bpe-subtitle">Auditoria</h2>
                        <p v-if="detalhe.auditoria.justificativaCancelamento" class="mb-3">
                            <strong>Justificativa do cancelamento:</strong>
                            {{ detalhe.auditoria.justificativaCancelamento }}
                        </p>
                        <div class="row g-3 mb-3">
                            <div class="col-md-4">
                                <p class="bpe-k">Recebimento</p>
                                <p class="bpe-v">{{ textoOuTraco(detalhe.auditoria.dataRecebimento) }}</p>
                            </div>
                            <div class="col-md-4">
                                <p class="bpe-k">Recibo</p>
                                <p class="bpe-v">{{ textoOuTraco(detalhe.auditoria.numeroRecibo) }}</p>
                            </div>
                            <div class="col-md-4">
                                <p class="bpe-k">UF / aplicativo</p>
                                <p class="bpe-v">
                                    {{ textoOuTraco(detalhe.auditoria.codigoUf) }}
                                    · {{ textoOuTraco(detalhe.auditoria.versaoAplicativo) }}
                                </p>
                            </div>
                        </div>

                        <details class="bpe-xml mb-2">
                            <summary>XML enviado</summary>
                            <button
                                type="button"
                                class="btn bpe-btn bpe-btn--ghost bpe-btn--sm mt-2"
                                @click="copiarXml('enviado', detalhe.auditoria.xmlEnviado)"
                            >
                                <RiFileCopyLine /> {{ xmlCopiado === "enviado" ? "Copiado" : "Copiar" }}
                            </button>
                            <pre>{{ textoOuTraco(detalhe.auditoria.xmlEnviado) }}</pre>
                        </details>
                        <details class="bpe-xml mb-2">
                            <summary>XML de resposta</summary>
                            <button
                                type="button"
                                class="btn bpe-btn bpe-btn--ghost bpe-btn--sm mt-2"
                                @click="copiarXml('resposta', detalhe.auditoria.xmlResponse)"
                            >
                                <RiFileCopyLine /> {{ xmlCopiado === "resposta" ? "Copiado" : "Copiar" }}
                            </button>
                            <pre>{{ textoOuTraco(detalhe.auditoria.xmlResponse) }}</pre>
                        </details>
                        <details class="bpe-xml mb-2">
                            <summary>XML do evento</summary>
                            <button
                                type="button"
                                class="btn bpe-btn bpe-btn--ghost bpe-btn--sm mt-2"
                                @click="copiarXml('evento', detalhe.auditoria.xmlEvento)"
                            >
                                <RiFileCopyLine /> {{ xmlCopiado === "evento" ? "Copiado" : "Copiar" }}
                            </button>
                            <pre>{{ textoOuTraco(detalhe.auditoria.xmlEvento) }}</pre>
                        </details>
                        <details class="bpe-xml mb-2">
                            <summary>XML de resposta do evento</summary>
                            <button
                                type="button"
                                class="btn bpe-btn bpe-btn--ghost bpe-btn--sm mt-2"
                                @click="copiarXml('evento-resposta', detalhe.auditoria.xmlEventoResposta)"
                            >
                                <RiFileCopyLine /> {{ xmlCopiado === "evento-resposta" ? "Copiado" : "Copiar" }}
                            </button>
                            <pre>{{ textoOuTraco(detalhe.auditoria.xmlEventoResposta) }}</pre>
                        </details>
                        <details class="bpe-xml">
                            <summary>Snapshot</summary>
                            <p v-if="!detalhe.auditoria.snapshot" class="text-muted mb-0 mt-2">Sem snapshot.</p>
                            <ul v-else class="mb-0 mt-2">
                                <li v-for="linha in snapshotLinhas(detalhe.auditoria.snapshot)" :key="linha.chave">
                                    <code>{{ linha.chave }}</code>: {{ linha.valor }}
                                </li>
                            </ul>
                        </details>
                    </div>
                </section>
            </template>
        </div>
    </article>

    <Teleport to="body">
        <div v-if="modalAberto" class="bpe-modal__portal">
            <div class="bpe-modal__backdrop" @click="fecharCancelamento" />
            <div class="bpe-modal__wrap" @click.self="fecharCancelamento">
                <div class="bpe-modal__panel">
                    <button class="bpe-modal__close" type="button" aria-label="Fechar" @click="fecharCancelamento">
                        <RiCloseLine />
                    </button>
                    <h3 class="bpe-modal__titulo">Cancelar BP-e</h3>
                    <p class="bpe-modal__texto">O cancelamento só é concluído quando a SEFAZ retornar código 135.</p>
                    <label class="form-label" for="bpe-justificativa-detalhe">Justificativa</label>
                    <textarea
                        id="bpe-justificativa-detalhe"
                        v-model="justificativa"
                        class="form-control"
                        rows="4"
                        maxlength="255"
                    />
                    <small v-if="camposCancelamento.justificativa" class="text-danger">
                        {{ camposCancelamento.justificativa }}
                    </small>
                    <div class="bpe-modal__acoes">
                        <button
                            type="button"
                            class="btn bpe-btn bpe-btn--ghost"
                            :disabled="cancelando"
                            @click="fecharCancelamento"
                        >
                            Voltar
                        </button>
                        <button
                            type="button"
                            class="btn bpe-btn bpe-btn--danger"
                            :disabled="cancelando"
                            @click="confirmarCancelamento"
                        >
                            {{ cancelando ? "Cancelando..." : "Confirmar cancelamento" }}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Teleport>
</template>
