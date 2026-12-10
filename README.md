# Amigo secreto da família

Site do amigo secreto com mural de pedidos. Abre direto pelo link, sem login.
Os pedidos ficam salvos no Netlify Blobs, o armazenamento do próprio Netlify.

## Como publicar

1. No GitHub, crie um repositório novo (pode ser privado) chamado `amigo-secreto-familia`.
2. Na página do repositório, clique em "uploading an existing file" e arraste TODO o conteúdo desta pasta
   (public, netlify, netlify.toml, package.json, package-lock.json). Clique em "Commit changes".
3. No Netlify, vá em "Add new project" > "Import an existing project" > GitHub e escolha o repositório.
4. Não precisa mudar nada nas configurações. Clique em "Deploy".
5. Em "Project configuration" > "Change project name", troque o nome para algo como `amigosecreto-familia`.
   O link fica `https://amigosecreto-familia.netlify.app`.

## Como apagar um pedido

No Netlify, abra o projeto > Blobs > loja `pedidos` e apague o item.

## Como mudar o aviso do sorteio

Edite `public/index.html` no GitHub (o título fica em `id="dTitle"` e o texto em `id="dText"`).
O Netlify publica a mudança sozinho em cerca de um minuto.
