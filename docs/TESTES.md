# Verificações da entrega

Testado em 15 de dezembro de 2026, horário de Brasília, com Node.js 24.24.0, npm 11.21.3 e Next.js 16.5.2. O pacote não inclui credenciais ou infraestrutura hospedada.

## Resultado local

### Prévia local com nome · 1.3.3

O build de produção, o lint, a verificação de tipos, os 13 testes com Node e os 14 testes de navegador passaram. A identificação da origem e o tratamento de erros têm testes em `tests/playback.test.ts`.

Para o Short indicado na conversa, conferi os metadados públicos e o status de prévia do player, sem baixar o vídeo. Nas consultas com identificação de navegador móvel e porta 3000, a resposta de prévia por IPv4 numérico foi `UNPLAYABLE`, com o texto informado. Para `localhost` e `iq-estudio.local`, o resultado foi `OK` com `playableInEmbed` verdadeiro. Consultar os metadados não confirma a transmissão da mídia em todas as redes.

Validei o anúncio mDNS em uma interface de loopback isolada, a geração do QR Code, a inicialização do Next e o encerramento. Com encaminhamento exclusivamente local, WebKit e Chromium confirmaram o carregamento do menu, a origem enviada no iframe, a ampliação e a reprodução de um vídeo vertical de calibração. Também exercitei respostas simuladas de erro 153 e 101 da API, a recarga manual, a falha de carregamento do script da API e o aviso de IP numérico. Uma origem de controle externa à lista autorizada continuou bloqueada.

A descoberta do nome pela rede Wi-Fi do usuário e a reprodução do Short real pelo Safari no iPhone ainda precisam ser conferidas no aparelho.

### Acesso do celular pela rede local · 1.3.2

A checagem de tipos, o ESLint, a compilação de produção, os 10 testes Node e os 14 testes Playwright passaram em uma cópia limpa. Os testes do menu incluem navegação sem JavaScript, fechamento pelo botão, toque fora e tecla Escape.

Em um ensaio de desenvolvimento separado, usei o Next.js 16.5.2, PostgreSQL embarcado com adaptadores de teste, um IPv4 privado simulado em uma interface local e um encaminhador restrito ao servidor de teste. No Chromium e no WebKit com toque e área de 390 × 844 px, a versão anterior serviu HTML com status 200 e recusou o WebSocket de atualização do Next.js em `/_next/hmr`. Menu e vídeo não abriram. Após corrigir somente a lista de origens, o mesmo teste recebeu status 101 para a conexão e os dois controles voltaram a funcionar.

Na versão final repeti a verificação e simulei também a indisponibilidade dos scripts da aplicação e a desativação completa de JavaScript. A navegação continuou funcionando. O clique no vídeo seguiu para o endereço oficial nestes dois casos. Com JavaScript ativo, a incorporação foi testada com mídia vertical local de calibração no lugar da transmissão externa. O tempo de reprodução avançou antes e depois de ampliar. Uma requisição de controle de outro IPv4 da mesma sub-rede para um recurso de desenvolvimento permaneceu bloqueada com status 403.

WebKit em ambiente de teste não reproduz todas as condições do Safari para iOS. O Short original e a rede Wi-Fi do usuário precisam de verificação no aparelho físico. A questão de escala do vídeo no simulador do Chrome é independente desta atualização.

### Player móvel 1.3.1

Testei a compilação em Chromium, com um Supabase local de teste baseado em PostgreSQL embarcado e adaptadores HTTP de teste. Conferi abertura, portfólio, detalhe do projeto e prévia administrativa. Verifiquei a alternância entre formatos, o fechamento da janela, o enquadramento ao girar a tela e os botões de ajuste.

Em uma janela de 425 × 875 px, o iframe mediu 360 × 640 px e chegou a 425 × 756 px ao ampliar. Em 390 × 844 px, passou de 351 × 624 para 390 × 693 px. O teste de reprodução usou um vídeo de calibração vertical sem áudio, entregue localmente no lugar da resposta externa. O vídeo e o iframe tiveram as mesmas dimensões nas escalas de pixel 1, 2 e 3, sem reiniciar na mudança de tamanho. A interface externa do YouTube foi verificada separadamente com a transmissão de mídia bloqueada.

Não foi possível reproduzir o defeito interno exato do Short original nem verificar a reprodução real no aparelho do usuário. Confirme o resultado no navegador que mostrou a falha e em um celular físico. A checagem de tipos, o lint, a compilação de produção, os 10 testes Node e os 12 testes Playwright passaram.

### Painel 1.3

Nesta atualização, executei checagem de tipos, ESLint, 10 testes com Node, build de produção e 12 testes de navegador. Os testes de mídia cobrem referências de uso, busca, filtros, ordenação e seleção segura. Os demais resultados históricos da tabela, como Lighthouse e auditoria de dependências, são de versões anteriores.

Também validei o painel compilado no Chromium em ambiente isolado com PostgreSQL embarcado e as quatro migrações do projeto. Usei adaptadores de teste locais para autenticação, transporte de consultas e armazenamento. Testei a seleção e a ampliação de imagens, a troca e a gravação de capa, a revisão local, o cancelamento, o envio individual e múltiplo, a exclusão individual e em lote, os vínculos de rascunho, a edição de serviço e o menu móvel. Abri os 13 módulos privados em 1280 e 320 px e verifiquei a ausência de rolagem horizontal. Também exercitei o seletor em 390 px.

O teste de concorrência criou um vínculo no banco enquanto a confirmação de exclusão estava aberta. A chave estrangeira impediu a remoção. Em outro teste, uma falha de armazenamento provocou a restauração do registro no banco. As operações entre PostgreSQL e Storage são separadas. Se o painel reportar uma falha de restauração, confira o arquivo no Storage antes de tentar novamente.

A integração com o Supabase hospedado continua pendente de validação no seu projeto. Use um arquivo descartável para confirmar o upload, salvar um vínculo, verificar a proteção, desfazer e salvar o vínculo e excluir apenas esse arquivo. Nenhuma limpeza automática acompanha a atualização.

### Resultados anteriores e verificações gerais

Na versão 1.2, testei a detecção pelo endereço, o retorno ao modo automático e a persistência do formato. Em um ambiente isolado com banco PostgreSQL local, medi a prévia vertical em 315 × 560 px no painel e o player público em 387 × 688 px no computador e 323 × 574 px no celular. A navegação passou pela abertura, projeto e portfólio, com vídeos de proporções diferentes. As requisições externas do player foram bloqueadas durante essas medições. A reprodução de mídia real deve ser conferida com um vídeo autorizado.

| Verificação | Resultado observado |
| --- | --- |
| Instalação | `npm ci` executado também em uma cópia extraída em pasta limpa |
| Tipos, lint e compilação | `npm run check` e `npm run build` concluídos |
| Banco e regras de negócio | 10 testes aprovados com Node e PostgreSQL embarcado (PGlite) |
| Navegador | 12 testes Playwright aprovados no Chromium com a aplicação compilada |
| Dependências | `npm audit` e `npm audit --omit=dev` sem vulnerabilidades reportadas na consulta |
| Identidade | Os dois arquivos originais de marca foram comparados por SHA-256 com os anexos |
| Responsividade | Testes de largura em 320, 390, 768, 1024 e 1440 px. Inspeção visual em 390, 1024 e 1440 px |
| Lighthouse 13.8.0 · medição anterior da versão 1.1 | Simulação móvel local da página inicial. Desempenho 100, acessibilidade 100, boas práticas 100 e SEO 100. LCP de 1,2 s e CLS de 0 |

O Lighthouse mediu a versão de produção com as imagens de apresentação locais, sem acervo remoto ou vídeo carregado. A medição é pontual. Conexão, dispositivo, região do banco, fotos e vídeos alteram esses valores. O auditor sinalizou oportunidades de redução do JavaScript e do peso de imagens. A auditoria automática não substitui testes manuais de acessibilidade. A instalação também emitiu aviso de fim de suporte para ESLint 9, dependência de desenvolvimento mantida pela compatibilidade com a versão do plugin React usada pelo Next. Reavalie em futuras atualizações.

## Como repetir os testes incluídos

Na pasta com `package.json`, use uma cópia limpa sem `.env.local` nem variáveis que apontem para um projeto real. Os testes do navegador conferem o estado inicial e usam a porta 3325. O fluxo de CI executa os mesmos comandos no GitHub. Nenhuma mensagem de teste é enviada ao WhatsApp.

```sh
npm ci
npm run check
npm test
npm run build
npx playwright install chromium
npm run e2e
```

No Linux, se faltarem bibliotecas de sistema, use `npx playwright install --with-deps chromium`. Para usar um executável Chromium já instalado, defina `CHROMIUM_PATH` com o caminho absoluto. Foi o método usado no ambiente de preparação.

- **Banco** — O teste executa as quatro migrações reais em PostgreSQL local. Recria apenas os contratos mínimos dos esquemas Auth e Storage, incluindo os papéis e `auth.uid()`. Confere leitura anônima, conta autenticada sem vínculo, administrador, bloqueio de autopromoção, arquivos públicos, remoção segura, publicação, despublicação, relacionamentos, rollback de gravação inválida e arquivamento. Os registros descartáveis existem somente na memória do teste.
- **Validação** — Links tradicionais e curtos, Shorts, domínios inválidos, rejeição de HTML, campos obrigatórios, slug, composição do link de WhatsApp e ausência de dados de trabalhos fictícios.
- **Navegação** — Páginas públicas, URLs internas e imagens, títulos, canônicas, sitemap, robots, páginas ausentes, áreas privadas sem sessão, tentativa de upload sem permissão, menu móvel, teclado, estados vazios, validação do formulário e interceptação do destino de WhatsApp.
- **Navegação e movimento na versão 1.1** — O teste saiu de Portfólio para Início e Equipamentos pelo cabeçalho e pelo rodapé, com telas de 390 e 1440 px. Conferiu o topo real, o alinhamento abaixo do cabeçalho, a foto enviada e a redução de movimento. A navegação foi verificada também com o servidor de desenvolvimento. O teste local do painel alterou o botão do portfólio, desativou o movimento, verificou a mudança na área pública e restaurou os padrões.
- **Teste complementar isolado** — Durante a preparação, o painel e a área pública foram exercitados no navegador com PostgreSQL local e substitutos temporários para as interfaces HTTP de Auth, Data API e Storage. Foram verificados o fluxo de entrada, as telas administrativas, a criação de projeto, envio de duas fotos em lote, ampliação e navegação, cadastro e abertura do iframe de vídeo, associações, alteração de serviço, atualização pública, capa com YouTube bloqueado e resposta 404 após arquivar. O ambiente de teste temporário não faz parte da aplicação entregue. Nenhuma conta ou arquivo externo foi criado.

## Validação pendente antes da divulgação

Execute em homologação com o seu projeto Supabase e material autorizado. Para não publicar testes no domínio principal, use um projeto separado e uma prévia protegida.

- [ ] Validar as migrações no Supabase hospedado, o bucket privado e o bloqueio de novos cadastros.
- [ ] Entrar com o administrador autorizado e confirmar que uma conta sem vínculo continua bloqueada. Testar saída, expiração e recuperação real por e-mail no mesmo navegador. Validar senha antiga e nova.
- [ ] Enviar uma imagem vertical, uma horizontal e um lote. Verificar a leitura do objeto no Storage real em sessão privada e anônima. Tentar excluir uma imagem vinculada. Retirar os vínculos e repetir com um arquivo descartável.
- [ ] Colar um vídeo próprio com incorporação autorizada. Confirmar reprodução no player, modo silencioso da capa, controle de pausa, miniatura, navegação no celular e fallback quando o player está bloqueado.
- [ ] Criar projeto, álbum e categoria, ordenar mídias e conferir o resultado do filtro. Publicar, despublicar e verificar o endereço em janela privada. Testar também um projeto sem vídeo.
- [ ] Conferir o WhatsApp, o Instagram, textos, serviços escolhidos e os dados públicos da política. Verificar os links em iOS e Android e em navegadores além do Chromium.
- [ ] Conectar GitHub e Vercel, confirmar um deploy de branch e o de produção, validar DNS, HTTPS, domínio principal, sitemap e prévia social. Repetir o Lighthouse com as mídias definitivas.

