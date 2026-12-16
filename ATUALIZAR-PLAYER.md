# Iury Quintino · Ajuste do player móvel 1.3.1

## Instalar sobre a versão 1.3

1. Guarde uma cópia do projeto ou faça um commit local. No terminal do VS Code, pare o servidor com **Ctrl + C**.
2. Extraia o ZIP de atualização em uma pasta temporária. Copie o conteúdo extraído para a raiz do projeto, onde fica `package.json`. Mescle as pastas sem apagar as demais. Se houver mudanças próprias em arquivos de mesmo nome, compare antes de substituir.
3. Preserve o arquivo `.env.local`. O pacote mantém as dependências e o esquema do banco. Não é necessário executar SQL, reenviar o vídeo ou editar o projeto.
4. Rode `npm run dev`. Recarregue [Portfólio](http://localhost:3000/portfolio) com **Ctrl + Shift + R**.
5. Abra o vídeo vertical. Teste **Ajustar à tela** e **Reduzir**. Confira também em um celular físico. Se estiver usando o modo responsivo do Chrome, ative-o antes de recarregar. Teste com o mesmo Short.
6. Para publicar o código na Vercel conectada ao GitHub, faça commit e push para a branch de produção.

## O que mudou

O componente mede a área disponível e só insere o iframe quando existe espaço visível. A proporção fica no contêiner, e o iframe preenche a largura e a altura dele. A animação de recorte da janela foi limitada ao texto nos vídeos. Em um celular de até 600 px de largura, **Ajustar à tela** aumenta o espaço do player vertical sem trocar o vídeo. A miniatura, o link cadastrado e a escolha automática de 9:16 foram mantidos.

Se a imagem ainda aparecer no canto, teste o botão de ajuste e compare com o mesmo link em um navegador de celular. O link **Ver no YouTube** continua disponível depois da descrição. Para investigar uma diferença entre aparelhos, anote o navegador, o modelo do aparelho e se o problema aparece no simulador ou também no celular.

