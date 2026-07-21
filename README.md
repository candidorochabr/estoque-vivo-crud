# Estoque Vivo

Aplicação CRUD responsiva para controle de produtos. Os dados são persistidos no `localStorage`, permitindo usar e publicar a aplicação sem configurar um servidor.

## Recursos

- Cadastro, listagem, busca, edição e exclusão de produtos
- Resumo automático de produtos, unidades e valor do estoque
- Persistência local e confirmação antes da exclusão
- Testes E2E cobrindo o CRUD e a persistência com Cypress
- CI com lint, build e testes em pull requests e pushes
- CD automático para GitHub Pages após sucesso da CI na branch `main`

## Executar localmente

Requer Node.js 22 ou superior.

```bash
npm install
npm run dev
```

Abra `http://localhost:5173`.

## Testes

```bash
npm run build
npm run preview
```

Em outro terminal:

```bash
npm run test:e2e
```

Para usar o modo visual do Cypress, execute `npm run test:e2e:open`.

## CI/CD no GitHub

O workflow `.github/workflows/ci-cd.yml` é executado em pull requests e pushes para `main`. Para habilitar a publicação, em **Settings → Pages → Build and deployment**, selecione **GitHub Actions**. A URL ficará disponível no ambiente `github-pages` após o primeiro deploy.
