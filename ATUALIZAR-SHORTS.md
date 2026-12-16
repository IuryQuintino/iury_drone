# Iury Quintino · Atualização 1.2

## Instalar sobre a versão 1.1

1. Se estiver cadastrando um vídeo, copie o link e o título antes de recarregar. No terminal do VS Code, pare o servidor com **Ctrl + C**.
2. Extraia o pacote de atualização em outra pasta. Copie as pastas **app**, **components**, **lib** e **tests** para a raiz do projeto, onde fica `package.json`. Mescle o conteúdo e substitua somente os arquivos de mesmo nome. Preserve as demais pastas e o `.env.local`. Se você fez modificações próprias nos arquivos alterados, compare antes de substituir.
3. Rode `npm run dev` na raiz do projeto. Abra [Vídeos](http://localhost:3000/admin/videos). A atualização não instala dependências e não precisa de novo SQL.
4. Se houver uma implantação conectada à Vercel, faça commit e push depois de testar.

## Escolher o enquadramento

| Link ou formato | Comportamento |
| --- | --- |
| YouTube com `/shorts/` | Abre automaticamente em 9:16. O campo preserva a informação ao salvar. |
| YouTube com `watch?v=`, `youtu.be`, `/embed/` ou `/live/` | Começa em 16:9. Se a gravação for vertical, selecione Vertical na prévia. |
| Vídeo quadrado | Selecione Quadrado · 1:1. Um Short também pode ser quadrado. |
| Short salvo na versão 1.1 como `watch?v=` | Edite o registro e marque **Vertical · 9:16**, ou cole o endereço original com `/shorts/`. Salve uma vez. |
| Instagram Reel | Em **Redes sociais**, cadastre uma capa vertical e o link do post. A capa usa 9:16 e abre o Instagram. A área de vídeos mantém o player oficial do YouTube. |

A detecção automática usa o endereço do vídeo. Ela não mede a resolução do arquivo original. Ao substituir o link, o seletor volta para Automático. O player acompanha o tamanho disponível em computadores e celulares. Uma miniatura personalizada vertical dá mais controle sobre o enquadramento. Barras já gravadas no próprio vídeo permanecem.

O modo manual é salvo no campo de link já existente por meio de um fragmento local validado. Ele é retirado do endereço exibido e não é enviado ao player ou ao link externo. O identificador do YouTube permanece o mesmo.
