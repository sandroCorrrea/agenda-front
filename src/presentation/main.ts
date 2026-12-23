import { createApp } from "vue";
import App from "./App.vue";
import axios from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { ServicoRepository } from "@/infrastructure/repositories/ServicoRepository";
import { PessoaRepository } from "@/infrastructure/repositories/PessoaRepository";
import { UsuarioRepository } from "@/infrastructure/repositories/UsuarioRepository";
import { createPinia } from "pinia";
import router from "@/router/index";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "@/presentation/assets/global.css"
import { AvisoRepository } from "@/infrastructure/repositories/AvisoRepository";
import { BlogCategoriaRepository } from "@/infrastructure/repositories/BlogCategoriaRepository";
import { BlogPostagemRepository } from "@/infrastructure/repositories/BlogPostagemRepository";
import { NewsletterRepository } from "@/infrastructure/repositories/NewsletterRepository";
import { MatrizRepository } from "@/infrastructure/repositories/MatrizRepository";
import { EmpresaVinculoRepository } from "@/infrastructure/repositories/EmpresaVinculoRepository";
import { ContatoRepository } from "@/infrastructure/repositories/ContatoRepository";
import { AuthRepository } from "@/infrastructure/repositories/AuthRepository";
import { EnderecoRepository } from "@/infrastructure/repositories/EnderecoRepository";
import { ProtocoloRepository } from "@/infrastructure/repositories/ProtocoloRepository";
import { HomeCarrosselImagemRepository } from "@/infrastructure/repositories/HomeCarrosselImagemRepository";
import { ParticipacaoRepository } from "@/infrastructure/repositories/ParticipacaoRepository";
import { PoliticaRepository } from "@/infrastructure/repositories/PoliticaRepository";
import { SicomRepository } from "@/infrastructure/repositories/SicomRepository";
import { ReceitaOrcamentariaRepository } from "@/infrastructure/repositories/ReceitaOrcamentariaRepository";
import { BpeAdminRepository } from "@/infrastructure/repositories/BpeAdminRepository";
import { AuthMenuRepository } from "@/infrastructure/repositories/AuthMenuRepository";
import { MenuRepository } from "@/infrastructure/repositories/MenuRepository";
import { GrupoRepository } from "@/infrastructure/repositories/GrupoRepository";
import { useAuthStore } from "@/presentation/store/useAuthStore";
import { useMenuStore } from "@/presentation/store/useMenuStore";
import { ObterMenuSessaoUseCase } from "@/application/use-cases/Menu/ObterMenuSessaoUseCase";

const app = createApp(App);
const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL ?? import.meta.env.BASE_URL,
    headers: {
        Accept: "application/json"
    }
});

const pessoaRespository = new PessoaRepository(api);
const usuarioRepository = new UsuarioRepository(api);
const servicoRepository = new ServicoRepository(api);
const avisoRepository = new AvisoRepository(api);
const blogCategoria = new BlogCategoriaRepository(api);
const blogPostagem = new BlogPostagemRepository(api);
const blogNewsletter = new NewsletterRepository(api);
const matriz = new MatrizRepository(api);
const empresaVinculoRepository = new EmpresaVinculoRepository(api);
const contato = new ContatoRepository(api);
const autenticacao = new AuthRepository(api);
const authMenuRepository = new AuthMenuRepository(api);
const menuRepository = new MenuRepository(api);
const grupoRepository = new GrupoRepository(api);
const enderecoRepository = new EnderecoRepository(api);
const protocoloRepository = new ProtocoloRepository(api);
const homeCarrosselImagemRepository = new HomeCarrosselImagemRepository(api);
const participacaoRepository = new ParticipacaoRepository(api);
const politicaRepository = new PoliticaRepository(api);
const sicomRepository = new SicomRepository();
const receitaOrcamentariaRepository = new ReceitaOrcamentariaRepository(api);
const bpeAdminRepository = new BpeAdminRepository(api);

app.provide('IPessoaRepository', pessoaRespository);
app.provide('IUsuarioRepository', usuarioRepository);
app.provide('IServicoRepository', servicoRepository);
app.provide('IAvisoRepository', avisoRepository);
app.provide('IBlogCategoriaRepository', blogCategoria);
app.provide('IBlogPostagemRepository', blogPostagem);
app.provide('INewsletterRepository', blogNewsletter);
app.provide('IMatrizRepository', matriz);
app.provide('IEmpresaVinculoRepository', empresaVinculoRepository);
app.provide('IContatoRepository', contato);
app.provide('IAuthRepository', autenticacao);
app.provide('IAuthMenuRepository', authMenuRepository);
app.provide('IMenuRepository', menuRepository);
app.provide('IGrupoRepository', grupoRepository);
app.provide('IEnderecoRepository', enderecoRepository);
app.provide('IProtocoloRepository', protocoloRepository);
app.provide('IHomeCarrosselImagemRepository', homeCarrosselImagemRepository);
app.provide('IParticipacaoRepository', participacaoRepository);
app.provide('IPoliticaRepository', politicaRepository);
app.provide('ISicomRepository', sicomRepository);
app.provide('IReceitaOrcamentariaRepository', receitaOrcamentariaRepository);
app.provide('IBpeAdminRepository', bpeAdminRepository);

const pinia = createPinia();
app.use(pinia);
const sessao = useAuthStore();
sessao.recuperarSessao();

if (sessao.estaAutenticado) {
    const menuStore = useMenuStore();
    const obterMenu = new ObterMenuSessaoUseCase(authMenuRepository);
    void obterMenu
        .execute()
        .then((menu) => menuStore.definirMenu(menu))
        .catch(() => {
            /* menu será tentado de novo no guard / login */
        });
}
function prepararRequisicao(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
    const auth = useAuthStore();
    config.headers = config.headers ?? {};
    const acceptBruto =
        typeof config.headers.get === "function"
            ? config.headers.get("Accept")
            : config.headers.Accept;
    const acceptAtual = Array.isArray(acceptBruto)
        ? acceptBruto.join(",")
        : String(acceptBruto ?? "");
    const acceptMinusculo = acceptAtual.toLowerCase();
    if (
        !acceptMinusculo.includes("application/pdf") &&
        !acceptMinusculo.includes("application/zip")
    ) {
        config.headers.Accept = "application/json";
    }
    if (!config.skipAuth && auth.token) {
        config.headers.Authorization = `Bearer ${auth.token}`;
    }
    if (config.data instanceof FormData) {
        const headers = config.headers;
        if (headers && typeof (headers as { delete?: (k: string) => void }).delete === "function") {
            (headers as { delete: (k: string) => void }).delete("Content-Type");
        } else if (headers && typeof headers === "object") {
            delete (headers as Record<string, unknown>)["Content-Type"];
        }
    }
    return config;
}

api.interceptors.request.use((config) => prepararRequisicao(config));
function requisicaoEnviouAuthorization(
    config: import("axios").InternalAxiosRequestConfig | undefined
): boolean {
    if (!config?.headers) return false;
    const headers = config.headers;
    if (typeof headers.get === "function") {
        return Boolean(headers.get("Authorization"));
    }
    return Boolean((headers as Record<string, string>).Authorization);
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            const config = error.config;

            // Rotas públicas (cadastro, login, recuperação de senha): o 401 é erro de negócio, não sessão expirada.
            if (config?.skipAuth) {
                return Promise.reject(error);
            }

            // Sem token enviado nesta requisição: não tratar como expiração de sessão.
            if (!requisicaoEnviouAuthorization(config)) {
                return Promise.reject(error);
            }

            const auth = useAuthStore();
            auth.encerrarSessao();
            useMenuStore().limparMenu();

            const rotaAtual = router.currentRoute.value;
            if (rotaAtual.name !== "Login") {
                await router.push({
                    name: "Login",
                    query: {
                        sessionExpired: "1",
                        redirect:
                            rotaAtual.fullPath && rotaAtual.fullPath !== "/login"
                                ? rotaAtual.fullPath
                                : undefined
                    }
                });
            }
        }
        return Promise.reject(error);
    }
);
app.use(router);
app.mount("#app");