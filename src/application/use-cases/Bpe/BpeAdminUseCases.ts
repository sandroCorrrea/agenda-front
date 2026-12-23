import type { BpeAdminCancelamentoRequestDTO } from "@/application/dto/Bpe/BpeAdminCancelamentoRequestDTO";
import type { BpeAdminFiltroQueryDTO } from "@/application/dto/Bpe/BpeAdminFiltroQueryDTO";
import type { BpeAdminXmlPeriodoQueryDTO } from "@/application/dto/Bpe/BpeAdminXmlPeriodoQueryDTO";
import type { IBpeAdminRepository } from "@/domain/repositories/IBpeAdminRepository";

export class ObterDashboardBpeAdminUseCase {
    constructor(private repository: IBpeAdminRepository) {}
    execute(query: BpeAdminFiltroQueryDTO) {
        return this.repository.dashboard(query);
    }
}

export class ListarEmpresasBpeAdminUseCase {
    constructor(private repository: IBpeAdminRepository) {}
    execute(query: BpeAdminFiltroQueryDTO) {
        return this.repository.listarEmpresas(query);
    }
}

export class ListarEmissoesBpeAdminUseCase {
    constructor(private repository: IBpeAdminRepository) {}
    execute(query: BpeAdminFiltroQueryDTO) {
        return this.repository.listarEmissoes(query);
    }
}

export class DetalheEmissaoBpeAdminUseCase {
    constructor(private repository: IBpeAdminRepository) {}
    execute(id: number) {
        return this.repository.detalheEmissao(id);
    }
}

export class ListarRejeicoesBpeAdminUseCase {
    constructor(private repository: IBpeAdminRepository) {}
    execute(query: BpeAdminFiltroQueryDTO) {
        return this.repository.listarRejeicoes(query);
    }
}

export class RankingRejeicoesBpeAdminUseCase {
    constructor(private repository: IBpeAdminRepository) {}
    execute(query: BpeAdminFiltroQueryDTO) {
        return this.repository.rankingRejeicoes(query);
    }
}

export class ListarCancelamentosBpeAdminUseCase {
    constructor(private repository: IBpeAdminRepository) {}
    execute(query: BpeAdminFiltroQueryDTO) {
        return this.repository.listarCancelamentos(query);
    }
}

export class CancelarBpeAdminUseCase {
    constructor(private repository: IBpeAdminRepository) {}
    execute(dto: BpeAdminCancelamentoRequestDTO) {
        return this.repository.cancelar(dto);
    }
}

export class ListarAlertasBpeAdminUseCase {
    constructor(private repository: IBpeAdminRepository) {}
    execute(query: BpeAdminFiltroQueryDTO) {
        return this.repository.listarAlertas(query);
    }
}

export class ResumoXmlsBpeAdminUseCase {
    constructor(private repository: IBpeAdminRepository) {}
    execute(query: BpeAdminXmlPeriodoQueryDTO) {
        return this.repository.resumoXmls(query);
    }
}

export class BaixarXmlsBpeAdminUseCase {
    constructor(private repository: IBpeAdminRepository) {}
    execute(query: BpeAdminXmlPeriodoQueryDTO) {
        return this.repository.baixarXmls(query);
    }
}
