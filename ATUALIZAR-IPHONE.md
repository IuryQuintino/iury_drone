# Iury Quintino · Vídeos no iPhone pelo Wi-Fi · 1.3.3

## Instalar sobre a versão 1.3.2

1. Pare o servidor e a ferramenta antiga de QR Code com **Ctrl + C** em cada terminal em que estejam rodando. Conecte o celular e o computador à mesma rede privada de confiança.
2. Extraia o pacote de atualização em uma pasta temporária. Copie todos os arquivos e pastas extraídos para a raiz do site, onde fica `package.json`. Mescle as pastas, incluindo **scripts**, e substitua os arquivos de mesmo nome. Se você personalizou o código, confira as diferenças antes. Preserve o seu `.env.local`.
3. No terminal do VS Code, na pasta do projeto, execute estes dois comandos, esperando o primeiro terminar.

```sh
npm install
npm run celular
```

4. No iPhone, leia o **novo QR Code** pela câmera e abra no Safari. Também pode digitar o endereço terminado em `.local` que aparece junto do QR Code. Normalmente será `http://iq-estudio.local:3000/portfolio`. Em caso de conflito de nomes, o sufixo pode mudar.
5. Abra o Short e, se preciso, toque no play do próprio YouTube. O menu e o player devem abrir no site. Para comparar no PC, use `http://localhost:3000/portfolio`.
6. Ao terminar, pressione **Ctrl + C**. O comando encerra o servidor e o anúncio local. Em novos testes basta executar `npm run celular`. O comando já inicia o Next.js. Reserve `npm run dev` para o uso local habitual no PC.

A versão requer Node.js 24 e inclui duas dependências de desenvolvimento para o nome local e o QR Code. As configurações do Supabase e da Vercel não mudam. Nenhuma migração SQL é necessária. Não recadastre o vídeo.

## Qual endereço abrir

Use o endereço do novo QR Code. Evite o IP numérico da linha **Network** nos testes de vídeo. A antiga ferramenta opcional `Testar-Celular.cjs` mostra um endereço por IP e deixa de ser necessária. Mantenha-a fora da pasta do projeto. Se ela criou um arquivo temporário no diretório público, finalize o processo antes de publicar o projeto.

O problema foi reproduzido na resposta de prévia do YouTube para o Short testado. A origem por endereço IP recebeu a mensagem de indisponibilidade. Com um nome local, o mesmo vídeo e a mesma porta receberam uma resposta de prévia positiva. O site continua usando a incorporação oficial de privacidade aprimorada e envia a origem real da página. Quando a API informa um erro, o painel do player mostra o código e permite nova tentativa nos casos aplicáveis.

## Caso o nome não abra

- Confira se os aparelhos usam a mesma rede e se o terminal continua aberto. Redes de convidados ou corporativas podem impedir o tráfego local entre aparelhos ou o mDNS, também chamado Bonjour.
- Se houver várias interfaces, como Ethernet e Wi-Fi, o comando prioriza o Wi-Fi. Para indicar manualmente o endereço da placa do computador, use, por exemplo, `npm run celular -- 192.168.1.20`. Troque o exemplo pelo IPv4 privado que pertence ao seu PC. Continue abrindo o endereço **.local** do QR Code no iPhone.
- Se a porta estiver ocupada, pare o servidor anterior. Para indicar outra porta, use `npm run celular -- 192.168.1.20 3001`, substituindo o IP pelo do computador.
- Se a rede impedir a descoberta por nome, use uma prévia HTTPS da Vercel quando disponível. Não desative proteções do navegador ou do computador para testar.
- Se a página pelo nome abrir, mas o vídeo exibir um erro, registre o endereço da página e o código que aparece abaixo do player, caso exista.

O modo de teste disponibiliza o servidor de desenvolvimento à rede local e anuncia o serviço HTTP na interface escolhida. Use apenas em rede de confiança. Não é necessário entrar no painel administrativo pelo celular. A Vercel não executa o comando de teste.

