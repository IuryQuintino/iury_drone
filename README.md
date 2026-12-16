# Iury Quintino | Drone & Audiovisual

**Versão 1.3.3** — Para testar vídeos no celular, siga o [guia do iPhone e do Wi-Fi](ATUALIZAR-IPHONE.md). Esta versão troca o antigo teste de vídeo por IP pelo comando `npm run celular` com QR Code local. Para atualizar a partir de 1.3.1, siga o [guia de teste no celular pela rede Wi-Fi](ATUALIZAR-REDE.md). Para quem usa a versão 1.3, siga o [guia do player móvel](ATUALIZAR-PLAYER.md). Veja o [guia da nova biblioteca](ATUALIZAR-ADMIN.md) para atualizar a partir da versão 1.2 sem alterações no banco. Consulte o [guia de Shorts](ATUALIZAR-SHORTS.md) para a atualização da versão 1.1. Se você vem da versão 1.0, confira também a quarta migração descrita em [ATUALIZAR.md](ATUALIZAR.md). A versão 1.3 reutiliza essas mesmas quatro migrações.

Aplicação Next.js com App Router, React, TypeScript, Tailwind, Motion, Lucide, Supabase Auth, PostgreSQL e Storage. O código fica no GitHub e a Vercel publica a branch principal. Fotos, vídeos, textos, projetos e serviços são gerenciados no Supabase pelo painel em `/admin`.

## 1. Abrir no VS Code

Instale [Node.js 24 LTS](https://nodejs.org/), [Git](https://git-scm.com/) e [VS Code](https://code.visualstudio.com/). Extraia o ZIP. Em **Arquivo → Abrir pasta**, selecione a pasta **iury**, que contém `package.json`. Abra **Terminal → Novo terminal**.

```sh
node --version
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000). Sem as variáveis do Supabase, a área pública usa os textos originais e as imagens de apresentação do pacote. O painel permanece bloqueado e informa como ativá-lo. Nenhuma alteração é salva localmente. Use Ctrl+C para parar o servidor.

Se o PowerShell bloquear `npm.ps1`, selecione o perfil **Prompt de Comando** do terminal do VS Code ou execute `npm.cmd ci` e `npm.cmd run dev`.

## 2. Preparar o Supabase uma vez

1. No [painel do Supabase](https://supabase.com/dashboard), crie um projeto dedicado. Guarde a senha do banco em local seguro. A aplicação não pede essa senha.
2. Abra o **SQL Editor**. Execute o conteúdo integral de cada arquivo abaixo, um por vez, na ordem indicada. Aguarde o sucesso de cada etapa. Estes scripts se destinam a um banco novo. Guarde um registro de quais migrações aplicou.
3. Confira em **Storage** se o bucket `iq-media` está **privado**. O SQL já o cria com limite de 4 MiB e MIME WebP. Mantenha o esquema `public` disponível na Data API e o esquema `iq_private` fora dos esquemas expostos.
4. Em **Authentication**, mantenha o provedor **Email** ativo, desative **Allow new users to sign up** e os logins anônimos. Crie o usuário em **Users → Add user → Create new user** com seu e-mail e uma senha forte. Confirme o e-mail pelo fluxo do Supabase ou use a confirmação administrativa se você controla o endereço.
5. Copie o UUID desse usuário. No SQL Editor, execute o bloco de autorização abaixo, trocando o texto entre aspas pelo UUID. Só quem já existe no Auth e tem esse vínculo pode administrar.

| Ordem | Arquivo em `supabase/migrations` | Finalidade |
| --- | --- | --- |
| 1 | `20261215235323_estrutura.sql` | Tabelas, relações, funções, RLS e bucket |
| 2 | `20261215235327_conteudo.sql` | Marca, textos, equipamento, sete categorias e oito serviços |
| 3 | `20261216000955_dimensoes.sql` | Dimensões automáticas das fotos para reservar espaço na galeria |
| 4 | `20261216002913_personalizacao.sql` | Aparência, fundos por seção, menu e capa móvel |

```sql
insert into public.admin_users (id)
values ('SUBSTITUA-PELO-UUID-DO-USUARIO'::uuid)
on conflict (id) do nothing;

select id, created_at from public.admin_users;
```

Para retirar acesso, remova o vínculo com `delete from public.admin_users where id = 'UUID-DO-USUARIO'::uuid` e encerre as sessões desse usuário no Auth. A autorização é consultada novamente a cada solicitação administrativa.

## 3. Ligar o site ao banco

Na raiz do projeto, duplique `.env.example` como `.env.local`. No PowerShell, use `Copy-Item .env.example .env.local`. No macOS ou Linux, use `cp .env.example .env.local`.

Abra **Connect** ou **Project Settings → API Keys** no Supabase. Copie a URL do projeto e a chave **Publishable**. Insira em `.env.local`, substituindo os valores ilustrativos.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://REFERENCIA-DO-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_SUBSTITUIR
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Use a origem exata, com protocolo, sem caminho. A URL do site define o destino da recuperação, o domínio de SEO e a origem aceita no upload. Nenhuma chave secreta, chave `service_role`, senha administrativa ou token de GitHub/Vercel é necessário no código. O arquivo `.env.local` está no `.gitignore`.

Em **Authentication → URL Configuration**, use `http://localhost:3000` como **Site URL** durante a instalação e inclua `http://localhost:3000/admin/confirmar` em **Redirect URLs**. Em produção, atualize os dois endereços conforme o passo 5.

Reinicie `npm run dev` e abra [o painel](http://localhost:3000/admin/login). Verifique se o painel exibe dois serviços ativos e nenhum projeto. Use **Esqueci minha senha** para conferir o e-mail de recuperação. Abra o link no mesmo navegador e perfil em que o solicitou. O fluxo PKCE depende do cookie criado no pedido. Mantenha o modelo de recuperação com o link de confirmação padrão `{{ .ConfirmationURL }}`. Configure um remetente SMTP de produção no Supabase e teste a entrega. O serviço padrão tem restrições de destinatário e volume.

## 4. Escolher o que vai ao ar

- Em **Biblioteca**, confira a imagem ampliada e toque em **Em uso** para ver os vínculos. Use **Sem uso** e revise cada arquivo antes da exclusão permanente.
- Em **Configurações**, informe sua região, e-mail público, foto, capa e link de vídeo do YouTube. A logo horizontal original possui margens transparentes e recebe um enquadramento próprio. Para substituir a marca, prefira um arquivo já ajustado à área visível.
- Em **Seções e textos**, edite a apresentação, os títulos, a ordem e a visibilidade. O slogan fica em **Configurações**. Os textos e a marca são públicos.
- Confira **Serviços**. Filmagens aéreas e fotografia aérea começam publicadas. As seis outras opções estão em rascunho. Escolha as que efetivamente oferece antes da divulgação.
- Em **Aparência**, edite capas, paleta, fontes, textos dos botões, enquadramento e intensidade do movimento. A abertura e os estados vazios de Portfólio e Galeria usam a foto aérea de montanhas enviada por Iury. O tratamento padrão é aplicado pelo navegador. A variação opcional com IA e as ilustrações dos serviços e do drone ficam separadas do acervo de trabalhos. As duas logos originais estão em `public/marca`.
- Em **Fotografias** e **Vídeos**, publique apenas material autorizado. Em **Projetos**, vincule as mídias, selecione a capa, use a prévia e marque **Publicado** e, se desejar, **Destacar na página inicial**. Um projeto pode conter só texto e fotos. A galeria e o portfólio têm mensagens próprias enquanto vazios. Depoimentos só aparecem após publicação.

Veja o [manual do painel e manutenção](docs/OPERACAO.md) e a [lista de testes](docs/TESTES.md).

## 5. GitHub, Vercel e domínio

No VS Code, abra **Controle do Código-Fonte → Inicializar Repositório**. Antes de confirmar os arquivos, confira que `.env.local`, `.next` e `node_modules` não aparecem entre os arquivos preparados. Confirme as alterações e use **Publicar no GitHub**, de preferência em repositório privado. Para usar o terminal com um repositório vazio já criado, substitua o endereço abaixo.

```sh
git init
git branch -M main
git add .
git status
git commit -m "Publica site Iury Quintino"
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

1. Na [Vercel](https://vercel.com/new), importe o repositório. Escolha a pasta que contém `package.json`, o preset **Next.js** e Node.js **24.x**. Mantenha os comandos padrão de instalação e build.
2. Adicione as três variáveis em **Settings → Environment Variables**. Troque a terceira pela URL HTTPS real, por exemplo `https://seu-projeto.vercel.app`. Se o endereço definitivo aparecer depois da criação, corrija a variável e faça um **Redeploy**. Separe as credenciais de homologação das de produção.
3. Em **Settings → Git**, confira se a branch de produção é `main`. A integração Git cria uma implantação a cada push autorizado. Outras branches podem gerar prévias. O fluxo em `.github/workflows/ci.yml` executa verificações e testes no GitHub. Para exigir aprovação antes de publicar, proteja a branch principal e exija o sucesso do CI antes do merge.
4. No Supabase, defina **Site URL** com a origem HTTPS final. Autorize exatamente `https://seu-projeto.vercel.app/admin/confirmar` em **Redirect URLs**, trocando o domínio pelo real. Mantenha o endereço local apenas se continuar usando esse ambiente. Evite curingas amplos.
5. Para domínio próprio, adicione o domínio em **Settings → Domains**. Copie no provedor DNS os registros indicados pela Vercel e aguarde a validação e o HTTPS. Escolha um domínio principal e redirecione a versão alternativa para ele. Atualize `NEXT_PUBLIC_SITE_URL`, **Site URL** e o endereço de recuperação. Aplique a mudança de variável com novo deploy e teste o login, o upload e a recuperação na URL principal.

**Rotina de atualização** — Salvar no editor muda os arquivos locais. Para publicar alterações de código, faça commit e push para a branch de produção. O botão **Sincronizar alterações** do VS Code envia os commits. Para atualizar conteúdo, use o painel e salve. A próxima requisição pública lê os dados atualizados no Supabase. Não é preciso fazer commit nem deploy para cada foto ou serviço. Alterações no esquema do banco continuam exigindo aplicação das respectivas migrações.

## 6. Conferir a instalação

```sh
npm run check
npm test
npm run build
npm start
```

Use `npm start` com a porta 3000 livre. O teste automatizado do navegador usa uma instalação isolada sem as variáveis de uma conta real e está descrito em [docs/TESTES.md](docs/TESTES.md).

## Documentação consultada

[Next.js App Router](https://nextjs.org/docs/app/getting-started/installation) · [Tailwind para Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs) · [Motion para React](https://motion.dev/docs/react-installation) · [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client) · [Autenticação por senha](https://supabase.com/docs/guides/auth/passwords) · [SMTP](https://supabase.com/docs/guides/auth/auth-smtp) · [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Storage](https://supabase.com/docs/guides/storage/security/access-control) · [Redirecionamentos](https://supabase.com/docs/guides/auth/redirect-urls) · [YouTube](https://developers.google.com/youtube/iframe_api_reference) · [DJI Mini 5 Pro](https://www.dji.com/uk/mini-5-pro/specs) · [Vercel e GitHub](https://vercel.com/docs/git/vercel-for-github) · [Domínios](https://vercel.com/docs/domains/working-with-domains/add-a-domain) · [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)

