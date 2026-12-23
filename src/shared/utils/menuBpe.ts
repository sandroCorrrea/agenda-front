import type { MenuModuloSessaoDTO, MenuOpcaoSessaoDTO } from "@/application/dto/Menu/MenuSessaoDTO";
import { BPE_MENU_CODIGO } from "@/shared/utils/bpeAdmin";

export const CODIGO_MODULO_GESTAO = "admin_gestao";
export const CODIGO_MODULO_BPE = "admin_bpe";
export const ROTULO_MENU_BPE = "BPe";

/** Coloca `admin.bpe_emissoes` dentro de Gestão, mesmo se a API agrupar em `admin_bpe`. */
export function agruparBpeEmGestao(modulos: MenuModuloSessaoDTO[]): MenuModuloSessaoDTO[] {
    let opcaoBpe: MenuOpcaoSessaoDTO | undefined;

    const demais = modulos
        .map((modulo) => {
            const opcoes = (modulo.opcoes ?? []).filter((opcao) => {
                if (opcao.codigo !== BPE_MENU_CODIGO) return true;
                opcaoBpe = { ...opcao, label: ROTULO_MENU_BPE };
                return false;
            });
            return { ...modulo, opcoes };
        })
        .filter((modulo) => modulo.opcoes.length > 0);

    if (!opcaoBpe) return demais;

    const indiceGestao = demais.findIndex(
        (modulo) => modulo.codigo === CODIGO_MODULO_GESTAO || modulo.label === "Gestão"
    );

    if (indiceGestao >= 0) {
        const gestao = demais[indiceGestao];
        if (!gestao) return demais;
        demais[indiceGestao] = {
            codigo: gestao.codigo,
            label: gestao.label || "Gestão",
            ordem: gestao.ordem,
            escopo: gestao.escopo,
            opcoes: [...gestao.opcoes, opcaoBpe].sort((a, b) => a.ordem - b.ordem)
        };
        return demais;
    }

    return [
        ...demais,
        {
            codigo: CODIGO_MODULO_GESTAO,
            label: "Gestão",
            ordem: 2,
            escopo: "admin",
            opcoes: [opcaoBpe]
        }
    ];
}
