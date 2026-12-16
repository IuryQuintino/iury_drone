# Manual de publicação e manutenção

## Como publicar um trabalho

1. Acesse `/admin`. Entre com a conta que consta em `admin_users`. O dashboard conta apenas os registros existentes. Rascunhos excluem arquivados.
2. Confira **Categorias**. A ordem é crescente e começa em zero. Para evitar empates, use 10, 20 e 30. Despublicar uma categoria retira o filtro, preservando os itens publicados. Remova os vínculos antes de apagar uma categoria.
3. Em **Vídeos**, use um link tradicional, curto ou Shorts. Ao colar um link com /shorts/, a prévia assume 9:16. Outros links começam em 16:9. Use o seletor para escolher 9:16, 16:9 ou 1:1 antes de salvar. Consulte o [guia de Shorts](../ATUALIZAR-SHORTS.md). A miniatura automática vem de `i.ytimg.com`. Use uma miniatura personalizada se o enquadramento não ficar bom, em especial em Shorts. Verifique se o vídeo permite incorporação e se está disponível para o público desejado. Não envie iframe ou arquivo de vídeo.
4. Em **Fotografias**, use **Adicionar**, clique em **Enviar imagens** ou arraste uma ou várias fotos para esse botão. Revise e confirme o envio. Preencha um texto alternativo objetivo para cada uma. Em lote, legenda, categoria, localização, publicação e álbuns se aplicam ao conjunto. Depois é possível editar cada registro. A ordem do lote começa no número escolhido.
5. Em **Álbuns**, selecione fotos e mova-as com as setas. Fotos e vídeos têm publicação própria. Um álbum ou projeto em rascunho não oculta uma foto ou um vídeo já publicado individualmente.
6. Em **Projetos**, digite título, descrição e, se quiser, local e detalhes. O endereço nasce do título e pode ser ajustado. Exemplo de caminho final — `/portfolio/cachoeiras-do-espirito-santo`. Uma mudança de endereço após divulgação invalida o link anterior.
7. Escolha a imagem de capa e as mídias associadas. A primeira posição de vídeo corresponde ao filme principal. Use **Salvar alterações** com **Publicado** desmarcado e abra **Prévia**. A prévia autenticada inclui mídias em rascunho. Confirme a publicação de cada mídia desejada antes de compartilhar o projeto.
8. Marque **Publicado** para a página do portfólio. Marque **Destacar na página inicial** para a abertura do portfólio na home. Para retirar um projeto do ar, desmarque **Publicado** ou marque **Arquivar**. Confira o resultado em uma janela anônima.

## Identidade, páginas e conteúdo

| Área | Uso |
| --- | --- |
| Aparência | Capas, enquadramento, cores, fontes, animações, botões, galeria, mensagens, privacidade e rodapé. Confira a prévia antes de salvar. |
| Configurações | Nome, slogan, contato, região pública, logos, foto, capa, YouTube da abertura, imagem social, SEO e texto extra do rodapé |
| Seções e textos | Títulos, textos, fundos, menu, ordem e visibilidade. Na abertura, o título fica acima do slogan. Em diferenciais, use uma linha por item. |
| Serviços | Ativar ou desativar cada oferta e editar título, descrição e foto. O botão de WhatsApp usa o título publicado. |
| Equipamentos | Editar modelo, imagem e características, uma por linha. Confira a ficha do fabricante antes de alterar os dados. |
| Redes sociais | Escolher imagem própria, texto alternativo e link de post ou reel do Instagram. Nenhum robô lê o perfil. |
| Depoimentos | Cadastrar relatos reais com autorização, nome, empresa, foto e avaliação opcional de uma a cinco estrelas. |
| Biblioteca | Buscar por nome ou local de uso, ampliar, reutilizar e excluir imagens sem vínculo. O endereço continua em `/admin/arquivos`. |

A seção de portfólio na página inicial depende de pelo menos um destaque publicado. A galeria da home mostra até seis fotos. Sem fotografias, depoimentos ou destaques, esses blocos ficam ocultos na home. As páginas `/portfolio` e `/galeria` têm estados vazios.

A visibilidade de uma seção controla a apresentação e a navegação. Para retirar um arquivo ou trabalho do acesso público, despublique o próprio registro e verifique se outras referências publicadas ou configurações gerais usam o mesmo arquivo. Informações do formulário de configurações são públicas. Nunca inclua notas internas ou credenciais.

## Imagens e vídeo

Guarde os originais em outro local. A aplicação recebe arquivos JPEG, WebP, PNG e AVIF de até 25 MB e até 64 megapixels no navegador. O navegador prepara imagens com até 3.000 pixels no lado maior. O servidor verifica conteúdo, dimensões e limite de 4 MiB, remove metadados no processamento e grava WebP no bucket privado. Upload de vídeo não é aceito. A transparência de logos em PNG ou WebP é preservada.

Na revisão, as fotos ficam apenas no dispositivo até a confirmação. Depois de confirmar o envio, a imagem aparece na **Biblioteca** mesmo se o cadastro for cancelado. Veja o [guia de limpeza e seleção](../ATUALIZAR-ADMIN.md). Apagar uma fotografia retira o registro e seus vínculos. A remoção física exige uma segunda ação confirmada em **Biblioteca** ou no seletor de miniaturas. As chaves estrangeiras impedem apagar um arquivo vinculado a outro registro. As imagens públicas podem ficar no cache do navegador por até um minuto. Arquivos administrativos usam resposta privada sem cache. Uma cópia previamente salva por terceiros não pode ser recolhida pelo site.

Na abertura, a capa estática é a primeira imagem. Quando há link do YouTube, o visitante pode ativar a reprodução silenciosa. Na capa, a API do player é solicitada após essa escolha. No portfólio, ela é solicitada ao abrir o vídeo e permite informar erros. O vídeo fica visível quando o player confirma a reprodução. Em erro, bloqueio ou demora superior a 13 segundos, a capa permanece. O visitante pode tentar novamente. O vídeo sai da tela ao rolar para outra seção. O portfólio abre um player por vez e oferece um link para o vídeo original.

## Contato, privacidade e segurança

A página `/privacidade` descreve o fluxo implementado. O formulário gera uma mensagem no navegador e abre o WhatsApp. O usuário decide se a envia. Não existe tabela de leads. O destino recebe os dados pela URL, que pode ficar no histórico. Não há analytics, pixels de publicidade ou coleta automática de posts. As miniaturas automáticas consultam o YouTube. A sessão administrativa usa cookies HttpOnly. Confira contatos, bases de tratamento, retenção, provedores, autorização de uso de imagem e procedimentos para solicitações de titulares antes do lançamento e sempre que mudar a operação.

A área pública usa um cliente Supabase anônimo mesmo se o visitante for administrador. As rotas administrativas conferem a conta no Auth e a presença na tabela de administradores. O proxy renova a sessão. Ações de escrita validam a permissão no servidor, campos permitidos, UUIDs, domínios, formatos e dados obrigatórios. A RLS e as permissões do PostgreSQL protegem chamadas diretas. O RPC de associações usa transação e os privilégios do chamador. O painel não oferece cadastro público.

## Rotina técnica

- **Código** — Crie uma branch, rode as verificações, revise a prévia e faça merge na branch de produção. Um push dispara a integração da Vercel. Na necessidade de retorno, selecione o último deploy saudável no painel da Vercel e confira se o domínio está atribuído a ele.
- **Banco** — Antes de mudar o esquema, exporte uma cópia e ensaie a restauração em outro projeto. Versione uma migração nova em vez de reescrever uma já aplicada. Aplique a migração em homologação, confira políticas e execute os testes. Mantenha o banco compatível com a versão anterior até terminar o deploy. Reverter código na Vercel não reverte o banco.
- **Histórico** — O SQL Editor aplica os scripts manualmente. Se migrar para a CLI do Supabase, reconcilie o histórico das versões já aplicadas antes de usar `db push`. Não rode as migrações iniciais novamente no mesmo banco.
- **Backup** — Guarde exportações do PostgreSQL e uma cópia separada dos objetos de Storage com os nomes originais. Verifique restauração e vínculos. Revise periodicamente os administradores, os limites de Auth, a entrega do SMTP e o consumo de Storage e banda.
- **Dependências** — Use Node 24 e `npm ci` com o lockfile. Avalie atualizações em branch separada com `npm outdated` e `npm audit`. Repita os testes antes do merge.
- **SEO** — Use um único domínio principal. Confira `/robots.txt`, `/sitemap.xml`, URLs canônicas e a prévia de compartilhamento. Cadastre apenas cidades realmente atendidas e envie o sitemap ao Google Search Console após publicação.
- **Acervos maiores** — O servidor busca registros em blocos de 500, com filtros feitos pelo navegador nas páginas de coleção. Configure o limite de linhas por requisição da Data API em pelo menos 500. Para coleções muito grandes, priorize paginação por categoria no servidor e uma estratégia de cache de imagens com invalidação ao despublicar.

## Diagnóstico

| Sintoma | Conferência |
| --- | --- |
| Painel pede configuração | Confira as duas variáveis do Supabase, reinicie o servidor ou refaça o deploy após alterá-las. |
| Site não carrega após conectar | Confira as quatro migrações, grants, Data API e o URL do projeto. A aplicação não troca uma falha do banco por dados locais. |
| Login negado | Confira confirmação de e-mail e UUID do usuário em `admin_users`. |
| E-mail não chega | Verifique caixa de spam, limites, logs do Auth, SMTP e destinatários autorizados. |
| Link de senha inválido | Solicite um novo link, use o mesmo navegador e confira domínio, protocolo, modelo do e-mail e URL de retorno. |
| Upload retorna erro de origem | Abra o domínio principal exato configurado em `NEXT_PUBLIC_SITE_URL`. Confira protocolo e porta. |
| Foto não aparece | Confira publicação, processamento, bucket privado, vínculo de `media.id` com o nome do objeto e políticas de leitura. |
| Vídeo indisponível | Em testes locais no celular, abra o endereço .local gerado por `npm run celular`. Veja o [guia para celular](../ATUALIZAR-IPHONE.md). Para outros casos, confira o código informado, a permissão de incorporação e as restrições do YouTube. |

