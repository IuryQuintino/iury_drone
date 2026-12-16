# Iury Quintino · Atualização 1.3.2

> Para vídeos no celular, use o [procedimento atualizado da versão 1.3.3](ATUALIZAR-IPHONE.md). Os passos abaixo descrevem a versão anterior.

## Testar o site no celular pelo Wi-Fi

1. Conecte o computador e o celular à mesma rede Wi-Fi de confiança antes de iniciar o servidor. Pare o servidor atual com **Ctrl + C** no terminal do VS Code. Se estiver usando a ferramenta temporária de QR Code, encerre-a também.
2. Para atualizar a versão 1.3.1, extraia **Iury-Ajuste-WiFi.zip** em outra pasta. Copie o conteúdo extraído para a raiz do projeto, onde fica `package.json`. Mescle as pastas e substitua os arquivos de mesmo nome, incluindo `next.config.ts`. Se você personalizou o código, compare os arquivos antes de substituir. Mantenha os demais arquivos e seu `.env.local`.
3. Execute `npm run dev`. Use no Safari o endereço **Network** indicado no terminal e acrescente `/portfolio`. Por exemplo, se a linha mostrar `http://192.168.1.20:3000`, abra `http://192.168.1.20:3000/portfolio`. Use o IP e a porta exibidos pelo seu computador.
4. Em uma nova aba do Safari, abra e feche o menu. Toque na miniatura do Short. A janela deve abrir dentro do site. Se o player exibir o botão de reprodução, toque nele.
5. Em caso de troca de rede ou de endereço do computador, pare e reinicie o servidor para atualizar os endereços autorizados. A ferramenta de QR Code anterior pode ser executada novamente em outro terminal, se desejar. Evite entrar na administração pelo HTTP da rede local.

Não é preciso executar SQL, alterar o Supabase, reenviar a mídia, instalar pacotes ou publicar o site para testar. No GitHub, faça commit e push se quiser levar as melhorias da navegação para a Vercel.

## O que conferir se continuar com dificuldade

- **A página não abre.** Confira a linha Network e a porta. Redes de visitantes podem impedir a comunicação entre dispositivos. Use uma rede privada de confiança.
- **A página abre, mas os controles não respondem.** Procure no terminal do Next.js por `Blocked cross-origin request` ou `/_next/hmr`. Reinicie o servidor após a troca de arquivo. Não acrescente curingas à lista de endereços.
- **O Short abre diretamente no YouTube.** O caminho alternativo está funcionando. Experimente recarregar a página e repetir o toque após o carregamento dos scripts.
- **O menu e a janela abrem, mas o vídeo não toca ou fica pequeno.** Confira o mesmo vídeo em **Ver no YouTube** e registre a mensagem ou a tela do player. Este caso é diferente do bloqueio de interatividade da página.

## Escopo

A configuração de desenvolvimento autoriza os IPv4 privados encontrados nas interfaces do próprio computador ao iniciar o Next.js. A lista não autoriza toda a sub-rede. Esse ajuste não se aplica ao servidor de produção.

O menu usa um controle nativo do navegador. Na ausência de JavaScript, o toque na miniatura leva ao endereço oficial do vídeo. Com o site interativo e suporte a diálogo, o player incorporado continua sendo o comportamento normal.

