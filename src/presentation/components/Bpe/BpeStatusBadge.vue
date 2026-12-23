<script setup lang="ts">
import { computed } from "vue";
import { rotuloStatusBpe } from "@/shared/utils/bpeAdmin";

const props = defineProps<{
    status: string;
}>();

const label = computed(() => rotuloStatusBpe(props.status));

const classe = computed(() => {
    switch (props.status) {
        case "autorizado":
            return "bpe-badge--ok";
        case "pendente":
            return "bpe-badge--neutro";
        case "processando":
            return "bpe-badge--atencao";
        case "rejeitado":
            return "bpe-badge--erro";
        case "cancelado":
            return "bpe-badge--encerrado";
        default:
            return "bpe-badge--neutro";
    }
});
</script>

<template>
    <span class="bpe-badge" :class="classe">{{ label }}</span>
</template>

<style scoped>
.bpe-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.2rem 0.65rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    line-height: 1.4;
}

.bpe-badge--ok {
    background: #e6f6ed;
    color: #0f6b3a;
}

.bpe-badge--neutro {
    background: #eef2f7;
    color: #4b5b73;
}

.bpe-badge--atencao {
    background: #fff4e5;
    color: #9a5b00;
}

.bpe-badge--erro {
    background: #fde8e8;
    color: #b42318;
}

.bpe-badge--encerrado {
    background: #eceff3;
    color: #3d4a5c;
}
</style>
