import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/presentation/store/useAuthStore'
import { useMenuStore } from '@/presentation/store/useMenuStore'
import { TipoUsuario } from '@/domain/types/TipoUsuario'
import {
  destinoAposMenu,
  isContabilidade,
  isPrefeitura,
  sessaoAdminLegadaSemPerfil
} from '@/shared/utils/adminPermissions'
import { rotaMenuDaTela } from '@/shared/utils/menuDestino'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('@/presentation/pages/Home/PageHome.vue')
    },
    {
      path: '/acesso',
      redirect: { name: 'Login' }
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/presentation/pages/Pessoa/PagePessoaLogin.vue')
    },
    {
      path: '/cadastro',
      name: 'Cadastro',
      component: () => import('@/presentation/pages/Pessoa/PagePessoaCadastro.vue')
    },
    {
      path: '/recuperar-senha',
      name: 'RecuperarSenha',
      component: () => import('@/presentation/pages/Pessoa/PageRecuperarSenha.vue')
    },
    {
      path: '/redefinir-senha',
      name: 'RedefinirSenha',
      component: () => import('@/presentation/pages/Pessoa/PageRedefinirSenha.vue')
    },
    {
      path: '/contato',
      name: 'Contato',
      component: () => import('@/presentation/pages/Contato/PageHomeContato.vue')
    },
    {
      path: '/servico',
      name: 'Servico',
      component: () => import('@/presentation/pages/Servico/PageHomeServico.vue')
    },
    {
      path: '/bpe',
      name: 'BpeDocumentacao',
      component: () => import('@/presentation/pages/Bpe/PageBpeDocumentacao.vue')
    },
    {
      path: '/protocolo/documentacao-api',
      name: 'ProtocoloDocumentacao',
      component: () => import('@/presentation/pages/Protocolo/PageProtocoloDocumentacao.vue')
    },
    {
      path: '/protocolo/assinar/:token',
      name: 'ProtocoloAssinar',
      component: () => import('@/presentation/pages/Protocolo/PageProtocoloAssinar.vue'),
      meta: {
        publico: true,
        layoutMinimo: true,
        tituloPagina: 'Assinatura de protocolo'
      }
    },
    {
      path: '/participacao/consulta',
      name: 'ParticipacaoConsulta',
      component: () =>
        import('@/presentation/pages/Participacao/PageParticipacaoConsulta.vue'),
      meta: {
        publico: true,
        layoutMinimo: true,
        tituloPagina: 'Acompanhar participação popular'
      }
    },
    {
      path: '/participacao-popular/acompanhar',
      redirect: { name: 'ParticipacaoConsulta' }
    },
    {
      path: '/participacao-popular',
      name: 'ParticipacaoPopular',
      component: () =>
        import('@/presentation/pages/Participacao/PageParticipacaoSemMunicipio.vue'),
      meta: {
        publico: true,
        layoutMinimo: true,
        tituloPagina: 'Participação popular'
      }
    },
    {
      path: '/politica/:token',
      name: 'PoliticaPesquisa',
      component: () => import('@/presentation/pages/Politica/PagePoliticaPesquisaPublica.vue'),
      props: true,
      meta: {
        publico: true,
        layoutMinimo: true,
        tituloPagina: 'Pesquisa de intenção de voto'
      }
    },
    {
      path: '/participacao/:municipioToken',
      name: 'ParticipacaoFormulario',
      component: () =>
        import('@/presentation/pages/Participacao/PageParticipacaoPublica.vue'),
      props: true,
      meta: {
        publico: true,
        layoutMinimo: true,
        tituloPagina: 'Participação popular'
      }
    },
    {
      path: '/aviso',
      name: 'Aviso',
      component: () => import('@/presentation/pages/Aviso/PageHomeAviso.vue')
    },
    {
      path: '/blog',
      name: 'Blog',
      component: () => import('@/presentation/pages/Blog/PageHomeBlog.vue'),
      props: route => ({
        page: Number(route.query.page) || 1
      })
    },
    {
      path: '/blog/categorias',
      name: 'BlogCategorias',
      component: () => import('@/presentation/pages/Blog/PageAreaCategoriasBlogAdmin.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Categorias do blog'
      }
    },
    {
      path: '/blog/categorias/nova',
      name: 'BlogCategoriaCadastro',
      component: () => import('@/presentation/pages/Blog/PageCadastroCategoriaBlog.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Cadastrar categoria'
      }
    },
    {
      path: '/blog/categorias/:id/editar',
      name: 'BlogCategoriaEditar',
      component: () => import('@/presentation/pages/Blog/PageEditarCategoriaBlog.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Editar categoria'
      }
    },
    {
      path: '/blog/postagem',
      name: 'BlogPostagem',
      component: () => import('@/presentation/pages/Blog/PageAreaPostagensBlogAdmin.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Postagens do blog'
      }
    },
    {
      path: '/blog/postagem/nova',
      name: 'BlogPostagemCadastro',
      component: () => import('@/presentation/pages/Blog/PageCadastroPostagemBlog.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Cadastrar postagem'
      }
    },
    {
      path: '/blog/postagem/:id/editar',
      name: 'BlogPostagemEditar',
      component: () => import('@/presentation/pages/Blog/PageEditarPostagemBlog.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Editar postagem'
      }
    },
    {
      path: '/blog/:id',
      name: 'BlogDetalhe',
      component: () => import('@/presentation/pages/Blog/PageHomeBlog.vue'),
      props: route => ({
        id: Number(route.params.id),
        page: Number(route.query.page) || 1
      })
    },
    {
      path: '/cliente',
      component: () => import('@/presentation/pages/Pessoa/PageClienteLayout.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.CLIENTE
      },
      children: [
        {
          path: '',
          name: 'AreaCliente',
          redirect: { name: 'ClienteProtocolos' }
        },
        {
          path: 'protocolos',
          name: 'ClienteProtocolos',
          component: () =>
            import('@/presentation/pages/Pessoa/PageClienteProtocolos.vue'),
          meta: { tituloCliente: 'Protocolos' }
        },
        {
          path: 'perfil',
          name: 'ClientePerfil',
          component: () =>
            import('@/presentation/pages/Pessoa/PageClientePerfil.vue')
        },
        {
          path: 'chaves',
          name: 'ClienteChaves',
          component: () =>
            import('@/presentation/pages/Pessoa/PageClienteChaves.vue')
        },
        {
          path: 'empresas',
          name: 'ClienteEmpresas',
          component: () =>
            import('@/presentation/pages/Pessoa/PageClienteEmpresas.vue'),
          meta: { tituloCliente: 'Empresas' }
        }
      ]
    },
    {
      path: '/admin/administradores',
      name: 'AdministradorUsuarios',
      component: () => import('@/presentation/pages/Pessoa/PageAreaAdministrador.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Administradores'
      }
    },
    {
      path: '/admin',
      name: 'AdministradorPainel',
      component: () => import('@/presentation/pages/Pessoa/PagePainelAdminInicio.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Início'
      }
    },
    {
      path: '/admin/perfil',
      name: 'AdministradorPerfil',
      component: () => import('@/presentation/pages/Pessoa/PageClientePerfil.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR
      }
    },
    {
      path: '/admin/chaves',
      name: 'AdministradorChaves',
      component: () => import('@/presentation/pages/Pessoa/PageClienteChaves.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR
      }
    },
    {
      path: '/admin/avisos/novo',
      name: 'AdministradorAvisoCadastro',
      component: () => import('@/presentation/pages/Aviso/PageCadastroAviso.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Cadastrar aviso'
      }
    },
    {
      path: '/admin/avisos',
      name: 'AdministradorAvisos',
      component: () => import('@/presentation/pages/Aviso/PageAreaAvisosAdmin.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Avisos'
      }
    },
    {
      path: '/admin/avisos/:id/editar',
      name: 'AdministradorAvisoEditar',
      component: () => import('@/presentation/pages/Aviso/PageEditarAviso.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Editar aviso'
      }
    },
    {
      path: '/admin/clientes/pessoa-fisica',
      name: 'AdministradorClientesPessoaFisica',
      component: () =>
        import('@/presentation/pages/Pessoa/PageAreaClientesFisica.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Pessoa Física'
      }
    },
    {
      path: '/admin/clientes/pessoa-fisica/:id/edit',
      name: 'AdministradorClienteFisicaEditar',
      component: () =>
        import('@/presentation/pages/Pessoa/PageEditarClienteFisica.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Editar cliente'
      }
    },
    {
      path: '/admin/servicos',
      name: 'AdministradorServicos',
      component: () => import('@/presentation/pages/Servico/PageAreaServicosAdmin.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Serviços'
      }
    },
    {
      path: '/admin/servicos/nova',
      name: 'AdministradorServicoCadastro',
      component: () => import('@/presentation/pages/Servico/PageCadastroServico.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Novo serviço'
      }
    },
    {
      path: '/admin/servicos/:id/editar',
      name: 'AdministradorServicoEditar',
      component: () => import('@/presentation/pages/Servico/PageEditarServico.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Editar serviço'
      }
    },
    {
      path: '/admin/protocolos',
      name: 'AdministradorProtocolos',
      component: () => import('@/presentation/pages/Protocolo/PageAreaProtocolosAdmin.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Protocolos'
      }
    },
    {
      path: '/admin/protocolos/novo',
      name: 'AdministradorProtocoloCadastro',
      component: () => import('@/presentation/pages/Protocolo/PageCadastroProtocolo.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Novo protocolo'
      }
    },
    {
      path: '/admin/protocolos/:id/editar',
      name: 'AdministradorProtocoloEditar',
      component: () => import('@/presentation/pages/Protocolo/PageEditarProtocolo.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Editar protocolo'
      }
    },
    {
      path: '/admin/home-carrossel',
      name: 'AdministradorHomeCarrossel',
      component: () =>
        import('@/presentation/pages/HomeCarrosselImagem/PageAreaHomeCarrosselAdmin.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Carrossel da Home'
      }
    },
    {
      path: '/admin/home-carrossel/novo',
      name: 'AdministradorHomeCarrosselCadastro',
      component: () =>
        import('@/presentation/pages/HomeCarrosselImagem/PageCadastroHomeCarrosselImagem.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Nova imagem do carrossel'
      }
    },
    {
      path: '/admin/home-carrossel/:id/editar',
      name: 'AdministradorHomeCarrosselEditar',
      component: () =>
        import('@/presentation/pages/HomeCarrosselImagem/PageEditarHomeCarrosselImagem.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Editar imagem do carrossel'
      }
    },
    {
      path: '/admin/empresas',
      name: 'AdministradorEmpresas',
      component: () => import('@/presentation/pages/Pessoa/PageAreaEmpresas.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Empresas'
      }
    },
    {
      path: '/admin/empresas/:id/edit',
      name: 'AdministradorEmpresaEditar',
      component: () =>
        import('@/presentation/pages/Pessoa/PageEditarEmpresa.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Editar empresa'
      }
    },
    {
      path: '/admin/vinculacoes',
      name: 'AdministradorVinculacoes',
      component: () =>
        import('@/presentation/pages/Pessoa/PageAreaVinculacoesAdmin.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Vinculações'
      }
    },
    {
      path: '/admin/grupos',
      name: 'AdministradorGrupos',
      component: () =>
        import('@/presentation/pages/Grupo/PageAreaGruposAdmin.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        requerMaster: true,
        tituloCliente: 'Grupos de acesso'
      }
    },
    {
      path: '/admin/grupos/nova',
      name: 'AdministradorGrupoCadastro',
      component: () =>
        import('@/presentation/pages/Grupo/PageCadastroGrupo.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        requerMaster: true,
        tituloCliente: 'Novo grupo'
      }
    },
    {
      path: '/admin/grupos/:id/editar',
      name: 'AdministradorGrupoEditar',
      component: () =>
        import('@/presentation/pages/Grupo/PageEditarGrupo.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        requerMaster: true,
        tituloCliente: 'Editar grupo'
      }
    },
    {
      path: '/sem-acesso',
      name: 'SemAcesso',
      component: () =>
        import('@/presentation/pages/Pessoa/PageSemAcesso.vue'),
      meta: {
        requerAutenticacao: true,
        tituloCliente: 'Sem permissões'
      }
    },
    {
      path: '/admin/politica/eleicoes',
      name: 'AdministradorPoliticaEleicoes',
      component: () => import('@/presentation/pages/Politica/PagePoliticaEleicoes.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Eleições'
      }
    },
    {
      path: '/admin/politica/eleicoes/nova',
      name: 'AdministradorPoliticaEleicaoCadastro',
      component: () => import('@/presentation/pages/Politica/PagePoliticaEleicaoForm.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Nova eleição'
      }
    },
    {
      path: '/admin/politica/eleicoes/:id/editar',
      name: 'AdministradorPoliticaEleicaoEditar',
      component: () => import('@/presentation/pages/Politica/PagePoliticaEleicaoForm.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Editar eleição'
      }
    },
    {
      path: '/admin/politica/cargos',
      name: 'AdministradorPoliticaCargos',
      component: () => import('@/presentation/pages/Politica/PagePoliticaCargos.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Cargos'
      }
    },
    {
      path: '/admin/politica/partidos',
      name: 'AdministradorPoliticaPartidos',
      component: () => import('@/presentation/pages/Politica/PagePoliticaPartidos.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Partidos'
      }
    },
    {
      path: '/admin/politica/candidatos',
      name: 'AdministradorPoliticaCandidatos',
      component: () => import('@/presentation/pages/Politica/PagePoliticaCandidatos.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Candidatos'
      }
    },
    {
      path: '/admin/politica/candidatos/novo',
      name: 'AdministradorPoliticaCandidatoCadastro',
      component: () => import('@/presentation/pages/Politica/PagePoliticaCandidatoForm.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Novo candidato'
      }
    },
    {
      path: '/admin/politica/candidatos/:id/editar',
      name: 'AdministradorPoliticaCandidatoEditar',
      component: () => import('@/presentation/pages/Politica/PagePoliticaCandidatoForm.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Editar candidato'
      }
    },
    {
      path: '/admin/politica/pesquisas',
      name: 'AdministradorPoliticaPesquisas',
      component: () => import('@/presentation/pages/Politica/PagePoliticaPesquisas.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Pesquisas'
      }
    },
    {
      path: '/admin/politica/pesquisas/nova',
      name: 'AdministradorPoliticaPesquisaCadastro',
      component: () => import('@/presentation/pages/Politica/PagePoliticaPesquisaForm.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Nova pesquisa'
      }
    },
    {
      path: '/admin/politica/pesquisas/:id/resultados',
      name: 'AdministradorPoliticaResultados',
      component: () => import('@/presentation/pages/Politica/PagePoliticaResultados.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Resultados da pesquisa'
      }
    },
    {
      path: '/admin/politica/pesquisas/:id',
      name: 'AdministradorPoliticaPesquisaEditar',
      component: () => import('@/presentation/pages/Politica/PagePoliticaPesquisaForm.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Editar pesquisa'
      }
    },
    {
      path: '/admin/participacao-popular',
      name: 'AdministradorParticipacao',
      component: () =>
        import('@/presentation/pages/Participacao/PageParticipacaoAdminLista.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Participação popular'
      }
    },
    {
      path: '/admin/participacao-popular/link',
      name: 'AdministradorParticipacaoLink',
      component: () =>
        import('@/presentation/pages/Participacao/PageParticipacaoAdminLink.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Link do formulário'
      }
    },
    {
      path: '/admin/participacao-popular/:id',
      name: 'AdministradorParticipacaoDetalhe',
      component: () =>
        import('@/presentation/pages/Participacao/PageParticipacaoAdminDetalhe.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Detalhe da participação'
      }
    },
    {
      path: '/admin/casp/remessa',
      name: 'AdministradorCaspRemessa',
      component: () => import('@/presentation/pages/Casp/PageCaspRemessaLista.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Remessa'
      }
    },
    {
      path: '/admin/casp/receita-orcamentaria',
      name: 'AdministradorCaspReceitaOrcamentaria',
      component: () => import('@/presentation/pages/Casp/PageCaspReceitaOrcamentaria.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Receita Orçamentária'
      }
    },
    {
      path: '/admin/casp/historico',
      name: 'AdministradorCaspHistorico',
      component: () => import('@/presentation/pages/Sicom/PageSicomHistorico.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        tituloCliente: 'Enviar Remessa'
      }
    },
    {
      path: '/admin/bpe',
      name: 'AdministradorBpeEmissoes',
      component: () => import('@/presentation/pages/Bpe/PageBpeAdmin.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        requerContabilidade: true,
        tituloCliente: 'BPe'
      }
    },
    {
      path: '/admin/bpe/:id',
      name: 'AdministradorBpeEmissaoDetalhe',
      component: () => import('@/presentation/pages/Bpe/PageBpeAdminDetalhe.vue'),
      meta: {
        requerAutenticacao: true,
        perfilPermitido: TipoUsuario.ADMINISTRADOR,
        requerContabilidade: true,
        tituloCliente: 'Detalhe do BP-e'
      }
    }
  ],
})

const ROTAS_SEM_CHECK_MENU = new Set([
  'SemAcesso',
  'Login',
  'Cadastro',
  'Home',
  'RecuperarSenha',
  'RedefinirSenha'
])

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  const menu = useMenuStore()

  if (auth.estaAutenticado && sessaoAdminLegadaSemPerfil(auth.usuario)) {
    auth.encerrarSessao()
    next({ name: 'Login', query: { sessionExpired: '1' } })
    return
  }

  if (
    to.name === 'Aviso' &&
    auth.estaAutenticado &&
    auth.usuario?.tipo_usuario === TipoUsuario.ADMINISTRADOR
  ) {
    if (menu.podeAcessarRota('AdministradorAvisos')) {
      next({ name: 'AdministradorAvisos' })
    } else {
      next(destinoAposMenu(menu.destinoSugerido, auth.usuario))
    }
    return
  }

  if (to.meta.requerAutenticacao && !auth.estaAutenticado) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
    return
  }

  const permitido = to.meta.perfilPermitido as string | undefined
  if (permitido && auth.usuario && auth.usuario.tipo_usuario !== permitido) {
    if (auth.usuario.tipo_usuario === TipoUsuario.ADMINISTRADOR) {
      next(destinoAposMenu(menu.destinoSugerido, auth.usuario))
    } else {
      next({ name: 'AreaCliente' })
    }
    return
  }

  if (to.meta.requerMaster === true && !isContabilidade(auth.usuario) && !menu.ehMaster) {
    next(destinoAposMenu(menu.destinoSugerido, auth.usuario))
    return
  }

  if (to.meta.requerContabilidade === true && !isContabilidade(auth.usuario)) {
    next(destinoAposMenu(menu.destinoSugerido, auth.usuario))
    return
  }

  const nomeRota = typeof to.name === 'string' ? to.name : ''
  const nomeMenu = rotaMenuDaTela(nomeRota)
  const precisaMenu =
    Boolean(to.meta.requerAutenticacao) &&
    Boolean(permitido) &&
    !ROTAS_SEM_CHECK_MENU.has(nomeRota)

  if (
    precisaMenu &&
    auth.estaAutenticado &&
    menu.carregado &&
    !menu.ehMaster &&
    nomeMenu &&
    !menu.podeAcessarRota(nomeMenu)
  ) {
    if (
      auth.usuario?.tipo_usuario === TipoUsuario.ADMINISTRADOR &&
      isPrefeitura(auth.usuario) &&
      !menu.temAlgumaOpcao
    ) {
      next({ name: 'SemAcesso' })
      return
    }
    next(destinoAposMenu(menu.destinoSugerido, auth.usuario))
    return
  }

  next()
})

export default router
