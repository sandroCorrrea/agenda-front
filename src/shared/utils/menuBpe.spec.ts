import { describe, expect, it } from "vitest";
import type { MenuModuloSessaoDTO } from "@/application/dto/Menu/MenuSessaoDTO";
import { agruparBpeEmGestao } from "@/shared/utils/menuBpe";

function modulo(
    codigo: string,
    label: string | null,
    opcoes: MenuModuloSessaoDTO["opcoes"]
): MenuModuloSessaoDTO {
    return { codigo, label, ordem: 1, escopo: "admin", opcoes };
}

const opcaoBpe = {
    id: 90,
    codigo: "admin.bpe_emissoes",
    label: "Emissões BP-e",
    rota_nome: "AdministradorBpeEmissoes",
    path: "/admin/bpe",
    rota_nome_cadastro: null,
    path_cadastro: null,
    rota_nome_editar: "AdministradorBpeEmissaoDetalhe",
    path_editar: "/admin/bpe/:id",
    ordem: 1,
    pode_visualizar: true,
    pode_inserir: false,
    pode_atualizar: true,
    pode_excluir: false
};

describe("agruparBpeEmGestao", () => {
    it("move BPe de admin_bpe para o submenu Gestão", () => {
        const resultado = agruparBpeEmGestao([
            modulo("admin_gestao", "Gestão", [
                {
                    ...opcaoBpe,
                    id: 10,
                    codigo: "admin.protocolos",
                    label: "Protocolos",
                    rota_nome: "AdministradorProtocolos",
                    path: "/admin/protocolos",
                    ordem: 2
                }
            ]),
            modulo("admin_bpe", "BP-e", [opcaoBpe])
        ]);

        expect(resultado.map((item) => item.codigo)).toEqual(["admin_gestao"]);
        const gestao = resultado[0];
        expect(gestao).toBeDefined();
        expect(gestao?.opcoes.map((item) => item.codigo)).toEqual([
            "admin.bpe_emissoes",
            "admin.protocolos"
        ]);
        expect(gestao?.opcoes[0]?.label).toBe("BPe");
    });
});
