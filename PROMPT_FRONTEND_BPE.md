# Prompt — Implementar o módulo **BPe** no Front-end (Painel Administrativo)

Você é o agente de implementação do projeto Front-end. Sua missão é criar a funcionalidade **BPe** no painel administrativo, consumindo **somente** as APIs já existentes no back-end. Não invente endpoints, campos, status ou envelopes. Não altere contratos. Não crie mocks permanentes no lugar da API real.

---

## 1. Contexto e navegação

- Nome da funcionalidade na UI: **BPe**
- Posição: **submenu dentro do menu `Gestão`**
- Código de permissão do back-end: `admin.bpe_emissoes`
- Path sugerido pelo catálogo de menu: `/admin/bpe`
- Rota de detalhe sugerida: `/admin/bpe/:id`
- Ações suportadas pelo menu: `visualizar` e `atualizar` (cancelamento). Não há inserir/excluir.

### Controle de acesso (obrigatório)

Exibir menu, rotas e ações **somente** para:

- `tipo_usuario = administrador`
- `perfil = contabilidade` (`perfil_administrador = contabilidade`)

Regras:

1. Reutilize o mecanismo de sessão/menu já existente no front (em geral `GET /api/auth/menu` e o guard de rotas admin).
2. Se o catálogo/sessão devolver `admin.bpe_emissoes`, renderize o item **dentro de Gestão**, mesmo que o back-end tenha agrupado o módulo como `admin_bpe`.
3. Usuário `cliente`, administrador `prefeitura` ou administrador `politica` **não** deve ver o submenu, nem acessar as rotas digitando a URL.
4. A tela de cancelamento só aparece se o usuário puder `atualizar`. Para contabilidade, trate como autorizado.
5. Em `401`, redirecione/trate como sessão expirada no padrão atual do app.
6. Em `403`, mostre o feedback de permissão já usado nas outras telas de Gestão. Não vaze dados da API.

---

## 2. Análise prévia obrigatória (antes de codar)

**Não escreva código ainda.** Primeiro varra o repositório e espelhe fielmente um módulo semelhante já existente em **Gestão** (ex.: Protocolos, Avisos, Serviços, Participação, CASP ou outro CRUD/listagem admin).

Mapeie e documente internamente:

1. Organização de pastas e nomenclatura.
2. Camadas DDD realmente usadas neste front:
   - DTOs / Types / Interfaces
   - Builders
   - Assemblers
   - Repositories
   - Services / UseCases
   - Entities / Models
   - qualquer outra camada existente (mappers, stores, hooks, facades)
3. Cliente HTTP, interceptors, base URL (`/api`), envio do Bearer token.
4. Layout admin, design system, tabela, filtros, paginação, modal/drawer, toast, empty state, skeleton/loading, tratamento de erro.
5. Como o menu `Gestão` e o guard de perfil são implementados.

Depois disso, apresente um **breve plano de arquivos/camadas DDD** (lista objetiva) e só então implemente, com mínimo impacto nas telas e rotas já existentes.

Se o front **não** tiver alguma dessas camadas, não invente uma arquitetura paralela: use o padrão local mais próximo e mantenha a mesma disciplina (contrato → DTO → repository/service → UI).

---

## 3. Convenções gerais do contrato

- Base URL: `{API_BASE}/api`
- Prefixo das novas APIs: `/api/admin/bpe`
- Auth: `Authorization: Bearer {token}`
- Query params: **snake_case**
- JSON de resposta: **camelCase**
- Paginação: `page` (default 1), `per_page` (default 20, máx. 100)
- Datas de filtro: `Y-m-d` (`data_inicio`, `data_fim`, `data_viagem`)
- Não existe envelope `{ success, data }`. O JSON do DTO é a raiz da resposta.
- Status HTTP de sucesso das GETs e do POST de cancelamento: **200** (o POST **não** retorna 201)

### Filtros comuns de GET

Todos os GETs de listagem/dashboard/ranking/alertas/empresas aceitam o mesmo FormRequest. Envie apenas o que a tela usa.

| Query | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `q` | string | não | máx. 160 |
| `page` | int | não | min 1 |
| `per_page` | int | não | 1..100 |
| `status` | string | não | `autorizado` \| `pendente` \| `rejeitado` \| `cancelado` \| `processando` |
| `emitente_id` | int | não | min 1 |
| `data_inicio` | string | não | `Y-m-d` |
| `data_fim` | string | não | `Y-m-d`, `>= data_inicio` |
| `ambiente` | int | não | `1` produção, `2` homologação |
| `serie` | int | não | 0..999 |
| `chave_bpe` | string | não | exatamente 44 dígitos |
| `n_bp` | int | não | min 1 |
| `viagem_id` | int | não | min 1 |
| `data_viagem` | string | não | `Y-m-d` |
| `codigo_status` | int | não | min 0 (cStat SEFAZ) |
| `minutos` | int | não | 1..1440 (usado em alertas; default do back: 5) |

Defaults importantes:

- Dashboard e ranking de rejeições: se `data_inicio`/`data_fim` vierem vazios, o back usa os **últimos 30 dias**.
- Listagens (`emissoes`, `rejeicoes`, `cancelamentos`, `alertas`, `empresas`): **não** aplicam default de 30 dias. Sempre envie período na UI.
- Alertas: se `minutos` omitido, o back usa **5**.

### Status operacional (`status`)

| Valor | Significado |
|---|---|
| `processando` | `situacao = processando` |
| `autorizado` | `codigoStatus` 100 ou 150, não cancelado |
| `cancelado` | `codigoStatus` 101 ou `canceladoEm` preenchido |
| `pendente` | concluída, `codigoStatus` 0 e `motivo` vazio |
| `rejeitado` | demais retornos/falhas SEFAZ |

### Erros padrão (todas as rotas autenticadas)

**401**
```json
{ "message": "Autenticação necessária para acessar este recurso." }
```

**403** (não administrador)
```json
{ "message": "Você não tem permissão para acessar este recurso." }
```

**403** (administrador sem permissão de menu)
```json
{ "message": "Você não tem permissão para realizar esta ação." }
```

**422** (query/body inválido)
```json
{
  "message": "Dados inválidos",
  "errors": {
    "status": ["O campo status informado é inválido."]
  }
}
```

---

## 4. Contrato completo das APIs

### 4.1 GET `/api/admin/bpe/dashboard`

**Propósito:** KPIs, taxas e evolução diária.

**Permissão:** autenticado + `admin.bpe_emissoes` + `visualizar`. UI: somente administrador contabilidade.

**Entrada (query, todos opcionais):** filtros comuns. Sem datas, o back assume últimos 30 dias.

Exemplo:
```
GET /api/admin/bpe/dashboard?data_inicio=2026-11-24&data_fim=2026-12-23&ambiente=1&emitente_id=1
```

**200**
```json
{
  "periodo": { "dataInicio": "2026-11-24", "dataFim": "2026-12-23" },
  "totais": {
    "total": 4,
    "autorizado": 1,
    "pendente": 0,
    "rejeitado": 3,
    "cancelado": 0,
    "processando": 0
  },
  "taxaRejeicao": 75,
  "taxaCancelamento": 0,
  "evolucao": [
    {
      "dia": "2026-12-07",
      "total": 3,
      "autorizado": 0,
      "pendente": 0,
      "rejeitado": 3,
      "cancelado": 0,
      "processando": 0
    },
    {
      "dia": "2026-12-23",
      "total": 1,
      "autorizado": 1,
      "pendente": 0,
      "rejeitado": 0,
      "cancelado": 0,
      "processando": 0
    }
  ]
}
```

`taxaRejeicao` e `taxaCancelamento` são números (podem vir int ou float). Unidade: percentual.

---

### 4.2 GET `/api/admin/bpe/empresas`

**Propósito:** empresas emitentes e métricas de volume/status.

**Permissão:** visualizar.

**Entrada:** filtros comuns. Úteis: `q`, `page`, `per_page`, `emitente_id`, `data_inicio`, `data_fim`, `ambiente`, `serie`.

Exemplo:
```
GET /api/admin/bpe/empresas?page=1&per_page=20&data_inicio=2026-12-01&data_fim=2026-12-23
```

**200**
```json
{
  "empresas": [
    {
      "id": 1,
      "cnpj": "18077651000145",
      "ie": "1347212570038",
      "nome": "VIACAO SANTA ELIZABETH LTDA",
      "nomeFantasia": "VIACAO SANTA ELIZABETH",
      "uf": "MG",
      "municipio": "CARATINGA",
      "series": [1],
      "metricas": {
        "total": 10,
        "autorizado": 2,
        "pendente": 0,
        "rejeitado": 8,
        "cancelado": 0,
        "processando": 0
      }
    }
  ],
  "total": 1,
  "pagina": 1,
  "porPagina": 20
}
```

Observações:

- `id` pode ser `null` quando o CNPJ só foi encontrado na chave do BP-e (sem cadastro em `bpe_emitente`).
- Nesse caso `nome` pode vir como `"Emitente {cnpj}"`, e `ie`/`uf`/`municipio` podem vir string vazia.
- `metricas` usa exatamente as chaves `total`, `autorizado`, `pendente`, `rejeitado`, `cancelado`, `processando`.

**404** se filtrar emissão por `emitente_id` inexistente (esse 404 ocorre nos endpoints de emissão/dashboard que resolvem o emitente):
```json
{ "message": "Empresa emitente não encontrada." }
```

---

### 4.3 GET `/api/admin/bpe/emissoes`

**Propósito:** listagem paginada e monitoramento das emissões/idempotências.

**Permissão:** visualizar.

**Entrada:** todos os filtros comuns.

Exemplo:
```
GET /api/admin/bpe/emissoes?page=1&per_page=20&status=autorizado&data_inicio=2026-12-01&data_fim=2026-12-23&serie=1&q=57766
```

**200**
```json
{
  "emissoes": [
    {
      "id": 208,
      "clientUuid": "48c93da3-ee8f-4736-928c-dae5ab772461",
      "status": "autorizado",
      "situacao": "concluida",
      "codigoStatus": 100,
      "motivo": "Autorizado o uso do BP-e",
      "chaveBpe": "31261218077651000145630010000577662692956147",
      "protocolo": "131260333358002",
      "nBp": 57766,
      "serie": 1,
      "ambiente": 1,
      "emitenteId": 1,
      "emitenteCnpj": "18077651000145",
      "emitenteNome": "VIACAO SANTA ELIZABETH LTDA",
      "viagemId": 1,
      "dataViagem": "2026-12-23",
      "poltrona": "36",
      "origem": "ALEGRIA",
      "destino": "CARATINGA",
      "hora": "07:00",
      "prefixo": "5001",
      "valor": "42.20",
      "protocoloCancelamento": null,
      "canceladoEm": null,
      "criadoEm": "2026-12-23 10:00:00",
      "atualizadoEm": "2026-12-23 10:00:05"
    }
  ],
  "total": 10,
  "pagina": 1,
  "porPagina": 20
}
```

Campos nullable: `chaveBpe`, `protocolo`, `nBp`, `serie`, `emitenteId`, `emitenteCnpj`, `emitenteNome`, `viagemId`, `dataViagem`, `poltrona`, `origem`, `destino`, `hora`, `prefixo`, `valor`, `protocoloCancelamento`, `canceladoEm`, `criadoEm`, `atualizadoEm`.

A listagem **não** devolve XML.

---

### 4.4 GET `/api/admin/bpe/emissoes/{emissao}`

**Propósito:** detalhe completo, linha do tempo, vínculo com empresa e auditoria (XML/snapshot).

**Permissão:** visualizar.

**Route param:** `emissao` = id numérico da linha de idempotência.

Exemplo:
```
GET /api/admin/bpe/emissoes/208
```

**200**
```json
{
  "emissao": {
    "id": 208,
    "clientUuid": "48c93da3-ee8f-4736-928c-dae5ab772461",
    "status": "autorizado",
    "situacao": "concluida",
    "codigoStatus": 100,
    "motivo": "Autorizado o uso do BP-e",
    "chaveBpe": "31261218077651000145630010000577662692956147",
    "protocolo": "131260333358002",
    "nBp": 57766,
    "serie": 1,
    "ambiente": 1,
    "emitenteId": 1,
    "emitenteCnpj": "18077651000145",
    "emitenteNome": "VIACAO SANTA ELIZABETH LTDA",
    "viagemId": 1,
    "dataViagem": "2026-12-23",
    "poltrona": "36",
    "origem": "ALEGRIA",
    "destino": "CARATINGA",
    "hora": "07:00",
    "prefixo": "5001",
    "valor": "42.20",
    "protocoloCancelamento": null,
    "canceladoEm": null,
    "criadoEm": "2026-12-23 10:00:00",
    "atualizadoEm": "2026-12-23 10:00:05"
  },
  "empresa": {
    "id": 1,
    "cnpj": "18077651000145",
    "ie": "1347212570038",
    "nome": "VIACAO SANTA ELIZABETH LTDA",
    "nomeFantasia": "VIACAO SANTA ELIZABETH",
    "uf": "MG",
    "municipio": "CARATINGA"
  },
  "viagem": {
    "viagemId": 1,
    "dataViagem": "2026-12-23",
    "hora": "07:00",
    "prefixo": "5001",
    "percurso": "ALEGRIA-CARATINGA",
    "origem": "ALEGRIA",
    "destino": "CARATINGA",
    "poltrona": "36",
    "valor": "42.20"
  },
  "linhaDoTempo": [
    {
      "evento": "reserva",
      "em": "2026-12-23 10:00:00",
      "descricao": "Reserva/idempotência registrada.",
      "codigoStatus": 0
    },
    {
      "evento": "envio_sefaz",
      "em": "2026-12-23 10:00:05",
      "descricao": "XML assinado enviado à SEFAZ.",
      "codigoStatus": 100
    },
    {
      "evento": "retorno_sefaz",
      "em": "2026-12-23T10:00:05-03:00",
      "descricao": "Autorizado o uso do BP-e",
      "codigoStatus": 100
    }
  ],
  "auditoria": {
    "xmlEnviado": "<BPe>...</BPe>",
    "xmlResponse": "<soap>...</soap>",
    "xmlEvento": null,
    "xmlEventoResposta": null,
    "snapshot": {
      "serie": 1,
      "n_bp": 57766,
      "poltrona": "36",
      "x_loc_orig": "ALEGRIA",
      "x_loc_dest": "CARATINGA"
    },
    "respostaApi": {
      "ambiente": 1,
      "codigoStatus": 100,
      "motivo": "Autorizado o uso do BP-e"
    },
    "justificativaCancelamento": null,
    "dataRecebimento": "2026-12-23T10:00:05-03:00",
    "numeroRecibo": null,
    "codigoUf": 31,
    "versaoAplicativo": "1.0.0.0",
    "cBp": "12345678"
  }
}
```

Variações reais:

- Se não houver emitente cadastrado: `empresa = { "id": null, "cnpj": "...", "nome": null }`
- `linhaDoTempo[].evento` possíveis: `reserva`, `envio_sefaz`, `retorno_sefaz`, `cancelamento`
- Evento `cancelamento` só existe se `canceladoEm` estiver preenchido
- `auditoria.snapshot` pode ser `null`
- `auditoria.respostaApi` pode ser `null`; quando existir, **não** inclui `xmlResponse`
- XML é dado fiscal sensível: exibir só no detalhe, em área recolhida/copiável, nunca na tabela

**404**
```json
{ "message": "Emissão de BP-e não encontrada." }
```

---

### 4.5 GET `/api/admin/bpe/rejeicoes`

**Propósito:** listar BP-e rejeitados/com falha, com `codigoStatus` e `motivo`.

**Permissão:** visualizar.

**Entrada:** filtros comuns. O back **força** o escopo de rejeitados; não é necessário enviar `status=rejeitado`.

Exemplo:
```
GET /api/admin/bpe/rejeicoes?page=1&per_page=20&data_inicio=2026-12-01&data_fim=2026-12-23
```

**200:** mesmo envelope de `/emissoes` (`emissoes`, `total`, `pagina`, `porPagina`). Cada item tem as mesmas chaves de `BpeAdminEmissaoItemResponseDTO`. Use `codigoStatus` + `motivo` como causa da rejeição.

---

### 4.6 GET `/api/admin/bpe/rejeicoes/ranking`

**Propósito:** ranking dos principais motivos de rejeição, agrupados por código + mensagem.

**Permissão:** visualizar.

**Entrada:** filtros comuns. Sem datas, últimos 30 dias. O back limita a 20 grupos.

Exemplo:
```
GET /api/admin/bpe/rejeicoes/ranking?data_inicio=2026-11-24&data_fim=2026-12-23
```

**200**
```json
{
  "ranking": [
    {
      "codigoStatus": 539,
      "motivo": "Rejeição: Duplicidade de BP-e, com diferença na Chave de Acesso [...]",
      "total": 2,
      "percentual": 25
    }
  ],
  "totalRejeicoes": 8
}
```

---

### 4.7 GET `/api/admin/bpe/cancelamentos`

**Propósito:** consultar BP-e cancelados.

**Permissão:** visualizar.

**Entrada:** filtros comuns. O back força o escopo de cancelados.

Exemplo:
```
GET /api/admin/bpe/cancelamentos?page=1&per_page=20&data_inicio=2026-12-01&data_fim=2026-12-23
```

**200:** mesmo envelope de `/emissoes`. Use `protocoloCancelamento`, `canceladoEm` e, no detalhe, `auditoria.justificativaCancelamento`.

---

### 4.8 POST `/api/admin/bpe/cancelamentos`

**Propósito:** acionar o cancelamento SEFAZ de um BP-e autorizado.

**Permissão:** `admin.bpe_emissoes` + `atualizar`. UI: somente administrador contabilidade.

**Body JSON (obrigatório):**

| Campo | Tipo | Regras |
|---|---|---|
| `chave_bpe` | string | required, 44 dígitos |
| `justificativa` | string | required, 15..255 caracteres (trim) |

Exemplo:
```json
{
  "chave_bpe": "31261218077651000145630010000577662692956147",
  "justificativa": "Cancelamento solicitado pelo administrador"
}
```

**200** (mesmo quando a SEFAZ não efetiva o cancelamento; avalie `codigoStatus`)
```json
{
  "ambiente": 1,
  "codigoUf": 31,
  "versaoAplicativo": "PR-e1.0.0",
  "codigoStatus": 135,
  "motivo": "Evento registrado e vinculado ao BP-e",
  "chaveBpe": "31261218077651000145630010000577662692956147",
  "protocolo": "131260333358999",
  "dataRegistro": "2026-12-23T11:00:00-03:00",
  "xmlResponse": "<soap>...</soap>"
}
```

Regras de negócio do back:

- Só cancela BP-e com `codigoStatus` atual **100**
- Já cancelado (`101`) → 422
- Não autorizado → 422
- Sucesso SEFAZ de cancelamento: **`codigoStatus === 135`**. Só então o banco é atualizado para cancelado
- Se `codigoStatus !== 135`, mostre `motivo` e **não** trate como cancelado
- Não use `POST /api/bpe/cancelamento` (rota pública antiga). Use somente `/api/admin/bpe/cancelamentos`

**422** de validação:
```json
{
  "message": "Dados inválidos",
  "errors": {
    "chave_bpe": ["O campo chave bpe deve ter 44 dígitos."],
    "justificativa": ["O campo justificativa deve ter no mínimo 15 caracteres."]
  }
}
```

**422** de regra de negócio (exemplos reais):
```json
{
  "message": "BP-e não encontrado.",
  "errors": { "chave_bpe": ["Não há emissão com esta chave de acesso."] }
}
```
```json
{
  "message": "BP-e já cancelado.",
  "errors": { "chave_bpe": ["Este bilhete já está cancelado."] }
}
```
```json
{
  "message": "BP-e não autorizado.",
  "errors": { "chave_bpe": ["Só é possível cancelar um BP-e autorizado."] }
}
```

**404** possível se o emitente padrão não existir:
```json
{ "message": "Bpe emitente não encontrado." }
```

---

### 4.9 GET `/api/admin/bpe/alertas`

**Propósito:** emissões travadas em processamento / lock expirado.

**Permissão:** visualizar.

**Entrada:** filtros comuns + `minutos` (default 5).

Exemplo:
```
GET /api/admin/bpe/alertas?page=1&per_page=20&minutos=5
```

**200**
```json
{
  "alertas": [
    {
      "id": 301,
      "tipo": "lock_expirado",
      "severidade": "alta",
      "mensagem": "Emissão em processamento com janela de lock expirada.",
      "clientUuid": "48c93da3-ee8f-4736-928c-dae5ab772461",
      "status": "processando",
      "situacao": "processando",
      "codigoStatus": 0,
      "chaveBpe": null,
      "nBp": 57770,
      "processandoAte": "2026-12-23 10:01:30",
      "minutosEmAberto": 18,
      "criadoEm": "2026-12-23 10:00:00",
      "atualizadoEm": "2026-12-23 10:00:00"
    }
  ],
  "total": 1,
  "pagina": 1,
  "porPagina": 20
}
```

`tipo`: `lock_expirado` | `processamento_travado`  
`severidade`: `alta` | `media`

O `id` do alerta é o id da emissão: use-o para abrir `/admin/bpe/:id`.

---

## 5. Diretrizes de UI/UX

Seja criativo e analítico, **sem sair** do layout, tipografia, espaçamento, cores, tabela, modal e feedbacks já usados em Gestão.

Sugestão de composição da tela `/admin/bpe`:

1. **Cabeçalho** `Gestão > BPe`, com período padrão (últimos 30 dias) e filtros avançados recolhíveis.
2. **Cards/KPIs** no topo, alimentados por `GET /dashboard`:
   - total, autorizado, pendente, rejeitado, cancelado, processando
   - taxa de rejeição e taxa de cancelamento
3. **Gráfico de evolução** com `evolucao[]` (série diária por status).
4. **Ranking de rejeições** com `GET /rejeicoes/ranking` (código, motivo, total, percentual). Clique no item para filtrar a aba de rejeições por `codigo_status`.
5. **Abas ou seções**:
   - Emissões
   - Empresas emitentes
   - Rejeições
   - Cancelamentos
   - Alertas
6. **Tabela paginada** com badges semânticos:
   - autorizado = sucesso
   - pendente = neutro
   - processando = atenção
   - rejeitado = erro
   - cancelado = encerrado
7. **Filtros avançados:** período, empresa (`emitente_id`), status, ambiente, série, número (`n_bp`), chave, viagem, data da viagem, busca `q`.
8. **Drawer/modal de detalhe** (`GET /emissoes/{id}`):
   - cabeçalho com status, chave, protocolo, empresa
   - motivo da rejeição em destaque quando `status=rejeitado`
   - linha do tempo
   - dados da viagem
   - auditoria XML em accordion, com copiar
9. **Cancelamento:** ação visível só para BP-e `autorizado` com `chaveBpe` de 44 dígitos; modal pedindo justificativa (15–255); confirmar impacto; após `135`, recarregar detalhe/listas/KPIs.
10. **Alertas:** faixa ou card de anomalia no topo quando `total > 0`, com atalho para a aba.
11. **Estados:** skeleton no primeiro load, empty state informativo, toast de sucesso/erro, disable de botão durante POST.
12. Empresas com `id = null`: mostre CNPJ e métricas; não quebre o filtro. Só envie `emitente_id` quando `id` for número.

Não use bibliotecas visuais novas se o projeto já tiver equivalentes.

---

## 6. Regras de execução

1. **Não invente campos** fora deste contrato. Se um campo vier `null`, trate na UI; não crie fallback com chave inexistente.
2. **Não invente endpoints.** Não chame `/api/bpe/emissao`, `/api/bpe/cancelamento` ou `/api/bpe/qrcode` nesta tela admin.
3. Query params sempre em **snake_case**. Não envie `perPage`, `dataInicio`, `emitenteId` na URL.
4. Leia respostas em **camelCase**.
5. Antes de implementar, apresente o plano DDD/arquivos. Se o fluxo do time pedir implementação direta, ainda assim siga as camadas existentes.
6. Mínimo impacto: não refatore telas alheias; só acrescente rota, menu e módulo BPe.
7. Tipar 100% dos DTOs de request/response com as chaves deste documento.
8. Paginação: controlar `page`/`per_page` e ler `total`/`pagina`/`porPagina`.
9. Sempre enviar `data_inicio` e `data_fim` nas listagens.
10. XML e `xmlResponse` não devem ir para log de analytics nem para a tabela.

---

## 7. Entrega final obrigatória

Ao terminar, liste:

1. Todos os arquivos criados/alterados, agrupados por camada DDD.
2. Rotas front adicionadas (`/admin/bpe`, `/admin/bpe/:id`).
3. Como validar:
   - login como administrador contabilidade
   - menu **Gestão > BPe** visível
   - dashboard carrega KPIs
   - filtros/paginação funcionam
   - detalhe abre linha do tempo e motivo
   - rejeições e ranking batem com a API
   - cancelamento exige justificativa e só conclui com `codigoStatus=135`
   - alertas aparecem quando houver processamento travado
   - login cliente/prefeitura/política **não** vê o menu e recebe bloqueio na rota
4. Qualquer gap encontrado entre o front existente e este contrato, sem improvisar campo novo.
