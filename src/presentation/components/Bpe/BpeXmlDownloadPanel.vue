<script setup lang="ts">
import {
    RiDownload2Line,
    RiFileCodeLine,
    RiFileList3Line,
    RiFileZipLine,
    RiReplyLine
} from "@remixicon/vue";
import { computed, onMounted } from "vue";
import { useBpeAdminXmls } from "@/presentation/composables/Bpe/useBpeAdminXmls";
import {
    BPE_AMBIENTE_HOMOLOGACAO,
    BPE_AMBIENTE_PRODUCAO,
    BPE_STATUS_LABELS,
    BPE_STATUS_OPCOES
} from "@/shared/utils/bpeAdmin";
import {
    BPE_XML_MESES,
    BPE_XML_TIPO_OPCOES,
    anosDisponiveisXmlBpe,
    rotuloTipoXmlBpe
} from "@/shared/utils/bpeAdminXml";

const {
    filtros,
    resumo,
    empresasFiltro,
    carregando,
    baixando,
    erro,
    sucesso,
    downloadDisponivel,
    periodoVazio,
    rotuloPeriodo,
    abrir,
    baixar
} = useBpeAdminXmls();

const anos = anosDisponiveisXmlBpe();
const rotuloTipoSelecionado = computed(() =>
    rotuloTipoXmlBpe(resumo.value?.tipoXml ?? filtros.tipo_xml)
);

onMounted(() => {
    void abrir();
});

defineExpose({ abrir });
</script>

<template>
    <div class="bpe-xmls">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
            <div>
                <h2 class="bpe-subtitle mb-1">Download de XMLs</h2>
                <p class="bpe-xmls__ajuda mb-0">
                    Baixe o ZIP de {{ rotuloPeriodo }} com {{ rotuloTipoSelecionado.toLowerCase() }}.
                    O arquivo traz somente o tipo escolhido e o manifesto.json.
                </p>
            </div>
        </div>

        <div v-if="erro" class="bpe-alert bpe-alert--erro mb-3">{{ erro }}</div>
        <div v-if="sucesso" class="bpe-alert bpe-alert--ok mb-3">{{ sucesso }}</div>

        <form class="row g-3 mb-4" @submit.prevent>
            <div class="col-6 col-lg-2">
                <label class="form-label" for="bpe-xml-ano">Ano</label>
                <select id="bpe-xml-ano" v-model="filtros.ano" class="form-select">
                    <option v-for="ano in anos" :key="ano" :value="String(ano)">{{ ano }}</option>
                </select>
            </div>
            <div class="col-6 col-lg-3">
                <label class="form-label" for="bpe-xml-mes">Mês</label>
                <select id="bpe-xml-mes" v-model="filtros.mes" class="form-select">
                    <option v-for="mes in BPE_XML_MESES" :key="mes.valor || 'ano'" :value="mes.valor">
                        {{ mes.rotulo }}
                    </option>
                </select>
            </div>
            <div class="col-12 col-lg-3">
                <label class="form-label" for="bpe-xml-ambiente">Ambiente</label>
                <select id="bpe-xml-ambiente" v-model="filtros.ambiente" class="form-select">
                    <option :value="BPE_AMBIENTE_PRODUCAO">Produção</option>
                    <option :value="BPE_AMBIENTE_HOMOLOGACAO">Homologação</option>
                </select>
            </div>
            <div class="col-12 col-lg-4">
                <label class="form-label" for="bpe-xml-tipo">Tipo de XML</label>
                <select id="bpe-xml-tipo" v-model="filtros.tipo_xml" class="form-select">
                    <option v-for="tipo in BPE_XML_TIPO_OPCOES" :key="tipo.valor" :value="tipo.valor">
                        {{ tipo.rotulo }}
                    </option>
                </select>
            </div>
            <div class="col-12 col-lg-4">
                <label class="form-label" for="bpe-xml-empresa">Empresa</label>
                <select id="bpe-xml-empresa" v-model="filtros.emitente_id" class="form-select">
                    <option value="">Todas</option>
                    <option
                        v-for="empresa in empresasFiltro"
                        :key="empresa.id ?? empresa.cnpj"
                        :value="String(empresa.id)"
                    >
                        {{ empresa.nomeFantasia || empresa.nome }}
                    </option>
                </select>
            </div>
            <div class="col-12 col-lg-3">
                <label class="form-label" for="bpe-xml-status">Status</label>
                <select id="bpe-xml-status" v-model="filtros.status" class="form-select">
                    <option value="">Todos</option>
                    <option v-for="status in BPE_STATUS_OPCOES" :key="status" :value="status">
                        {{ BPE_STATUS_LABELS[status] }}
                    </option>
                </select>
            </div>
        </form>

        <div v-if="carregando" class="text-muted py-4">Carregando resumo dos XMLs...</div>

        <template v-else>
            <p v-if="resumo" class="bpe-xmls__tipo mb-3">
                Tipo retornado: <strong>{{ rotuloTipoXmlBpe(resumo.tipoXml) }}</strong>
            </p>

            <section class="bpe-kpis bpe-xmls__kpis mb-4">
                <article class="bpe-kpi">
                    <span class="bpe-kpi__icon bpe-kpi__icon--navy"><RiFileList3Line /></span>
                    <div>
                        <p>Emissões</p>
                        <strong>{{ resumo?.totais.emissoes ?? 0 }}</strong>
                    </div>
                </article>
                <article class="bpe-kpi">
                    <span class="bpe-kpi__icon bpe-kpi__icon--ok"><RiFileCodeLine /></span>
                    <div>
                        <p>XML enviado para a SEFAZ</p>
                        <strong>{{ resumo?.totais.comXmlEnviado ?? 0 }}</strong>
                    </div>
                </article>
                <article class="bpe-kpi">
                    <span class="bpe-kpi__icon bpe-kpi__icon--teal"><RiReplyLine /></span>
                    <div>
                        <p>XML de retorno da SEFAZ</p>
                        <strong>{{ resumo?.totais.comXmlResposta ?? 0 }}</strong>
                    </div>
                </article>
                <article class="bpe-kpi">
                    <span class="bpe-kpi__icon bpe-kpi__icon--navy"><RiFileZipLine /></span>
                    <div>
                        <p>Arquivos do tipo selecionado</p>
                        <strong>{{ resumo?.totais.arquivos ?? 0 }}</strong>
                    </div>
                </article>
            </section>

            <div v-if="periodoVazio" class="bpe-empty">
                <div class="bpe-empty__icon"><RiFileZipLine /></div>
                <h3>Nenhum XML encontrado para o período e o tipo selecionados.</h3>
                <p>Altere o ano, o mês, o ambiente, o tipo de XML ou os filtros opcionais e tente novamente.</p>
            </div>

            <div class="bpe-xmls__acoes">
                <button
                    type="button"
                    class="btn bpe-btn bpe-btn--primary"
                    :disabled="!downloadDisponivel || baixando || carregando"
                    @click="baixar"
                >
                    <RiDownload2Line />
                    {{ baixando ? "Baixando XMLs..." : "Baixar XMLs" }}
                </button>
            </div>
        </template>
    </div>
</template>
