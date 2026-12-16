# Iury Quintino · Atualização 1.1

## Se já abriu a versão anterior no VS Code

1. Pare o servidor no terminal com **Ctrl + C**. Guarde uma cópia da pasta atual ou faça um commit privado das suas alterações. Confira que o arquivo local de credenciais continua fora do Git.
2. Extraia o ZIP em outro local. Entre na pasta **iury** extraída e copie o conteúdo dela para a pasta do projeto que contém o seu `package.json`. Mescle as pastas e substitua os arquivos antigos do site. Preserve `.env.local`, `.git` e suas alterações próprias. Se editou o código, compare as versões pelo VS Code antes de substituir esses arquivos. Não crie uma segunda pasta `iury` dentro do projeto.
3. Se já executou as três migrações da versão inicial, abra o **SQL Editor** do Supabase e execute **somente** o conteúdo de `supabase/migrations/20261216002913_personalizacao.sql`. A migração acrescenta os campos de personalização e uma política de leitura de fundos publicados. Os registros, o bucket original e os administradores são preservados.
4. Se ainda não configurou o banco, pode visualizar a área pública agora. Para habilitar a administração, siga o `README.md` e execute as quatro migrações na ordem. Se já instalou parte delas, execute apenas as restantes.
5. No terminal, confirme que está na pasta que contém `package.json`. Com Node 24 instalado, execute os comandos abaixo.

```sh
npm ci
npm run dev
```

Abra [o site local](http://localhost:3000) e atualize a aba com **Ctrl + Shift + R**. Em [Portfólio](http://localhost:3000/portfolio), teste **Início** e **Equipamentos**. Para enviar o código à Vercel, faça commit e push para a branch de produção após configurar a integração. A integração de código não executa SQL automaticamente.

## Onde personalizar

- **[Aparência](http://localhost:3000/admin/aparencia)** — capas de computador e celular, tratamento, enquadramento, escurecimento, cores, fontes, botões, alinhamento, galeria, mensagens, privacidade e movimento.
- **[Seções e textos](http://localhost:3000/admin/secoes)** — títulos, textos, visibilidade e ordem na página inicial. Abra uma seção para trocar seu fundo ou o nome curto usado no menu. O fundo de abertura fica em Aparência.
- **[Configurações](http://localhost:3000/admin/configuracoes)** — nome, slogan, contatos, região, logos, retrato, vídeo de abertura e SEO.
- **Demais abas** — fotos, álbuns, projetos, vídeos, equipamentos, serviços, redes sociais e depoimentos.

Para exibir a foto das montanhas, escolha **Foto de montanhas enviada por Iury** em Capa principal, **Reutilizar a capa principal** em Capa exclusiva para celular e **Cinema · cor e contraste** em Tratamento da foto. Salve. Se já houver uma capa personalizada no banco, ela tem prioridade sobre o novo fundo padrão. O mesmo vale para fundos específicos de Portfólio e Galeria.

A opção Cinema ajusta a foto enviada na tela e mantém o arquivo original. A opção Natural remove o filtro de cor e conserva a proteção de leitura do texto. A variação opcional com IA modifica detalhes da paisagem e serve como ilustração. Ela não foi cadastrada como trabalho. O vídeo de abertura segue opcional.

Use a prévia para comparar o enquadramento antes de **Salvar aparência**. A opção de restaurar padrões altera a prévia e só é publicada ao salvar. Publicar pelo painel não exige um novo deploy. Se preferir menos movimento, selecione **Suaves** ou **Desativadas**. A preferência de redução de movimento do dispositivo tem prioridade.

