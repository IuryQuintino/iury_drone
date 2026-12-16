# Iury Quintino · Biblioteca de imagens e painel 1.3

## Instalar a atualização no VS Code

Esta atualização foi preparada para a versão 1.2 com as quatro migrações do projeto já aplicadas. Não há SQL novo nem dependências novas. As mídias e os conteúdos continuam no mesmo Supabase.

1. Salve o que está editando no painel. Faça uma cópia do código ou um commit local, preservando o arquivo privado `.env.local` fora do Git.
2. No terminal do VS Code, pressione **Ctrl + C** para parar o servidor.
3. Extraia **Iury-Admin-Atualizacao.zip** em uma pasta temporária e copie o conteúdo extraído para a pasta do site que contém `package.json`. Mescle as pastas e substitua os arquivos de mesmo nome. Mantenha os demais arquivos do site. Se tiver modificado algum deles, compare as diferenças antes de substituir.
4. Rode `npm run dev` e abra [Aparência](http://localhost:3000/admin/aparencia). Atualize abas antigas do painel. Se o endereço local for diferente, use o endereço que já funciona no seu computador.
5. Confira as mudanças e faça commit e push pelo VS Code quando quiser publicar na Vercel.

Se você está instalando do zero, use o pacote completo e siga o README. Quem já tem o site precisa apenas do pacote de atualização.

## Escolher e testar imagens

- Clique na miniatura ou em **Biblioteca**. Selecione uma foto para testar o resultado. Use o botão de ampliar para conferir o quadro inteiro, o nome e as dimensões. Na tela de detalhes, clique em **Usar imagem**.
- Em **Aparência**, compare as prévias de computador e celular. **Usar padrão** devolve a capa inicial ao computador ou faz o celular acompanhar a capa principal. **Desvincular** limpa um campo opcional. Salve o formulário para aplicar.
- Para uma imagem nova, clique em **Enviar foto** ou arraste o arquivo para o botão. **Cancelar** durante a revisão não envia nada. Ao confirmar o envio, o arquivo fica na biblioteca mesmo se você sair do formulário sem salvar. Reutilize-o pelo seletor.
- Em **Fotografias**, a opção **Enviar imagens** aceita várias fotos. Confira a seleção e retire itens individuais com o botão × antes do envio. Após enviar, preencha o texto alternativo e salve o cadastro.

## Limpar testes

1. Abra [Biblioteca → Sem uso](http://localhost:3000/admin/arquivos) e clique em **Sem uso**. O filtro considera os vínculos salvos, inclusive rascunhos e projetos arquivados. Fotos que você pretende usar no futuro também podem aparecer nele.
2. Para apagar uma foto, clique na lixeira. No seletor dos formulários, a mesma lixeira aparece nas imagens livres. Para apagar várias, marque os quadrados no canto das miniaturas da Biblioteca e clique em **Excluir seleção**. O limite é de 50 por vez.
3. Revise as miniaturas. **Excluir definitivamente** apaga a cópia do armazenamento do site. Guarde os originais que deseja conservar. Em caso de falha parcial, confira o aviso e a lista atualizada antes de repetir a operação.
4. Uma foto com cadeado permanece protegida. Clique em **Em uso** para ver os vínculos. Troque ou remova a imagem nos locais indicados e salve. Em **Fotografias**, é preciso trocar a foto ou excluir o cadastro, o que desfaz suas associações a álbuns e projetos. Despublicar mantém o vínculo. Confira de novo a Biblioteca.
5. As imagens padrão incluídas na pasta `public` ficam fora da limpeza do Supabase. O painel não remove arquivos automaticamente por idade ou por nome.

