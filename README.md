# Programação IV

Atividades da disciplina de Programação IV da UFMT, com exercícios de front-end, NestJS e SQL.

| Entrega | Conteúdo |
| --- | --- |
| [API Pessoa](Aula_6_7/projeto-pessoa/) | Rotas HTTP com NestJS e TypeScript |
| [Hunter Wiki](trabalho_1/hunter-wiki/) | Entrega da disciplina. A [versão com API e testes](https://github.com/zago-jp/hunter-wiki) está em um repositório próprio |
| [Aula 8](Aula_8/) | Atividade de banco de dados e script SQL |
| [Aula 2](Aula_2/), [Aula 4](Aula_4/) e [Aula 5](Aula_5/) | Exercícios de front-end |
| [Material das aulas](PDF%20-%20Aula/) | PDFs de apoio |

## Executar a API Pessoa

Com Node.js 24, execute a partir da raiz:

```bash
cd Aula_6_7/projeto-pessoa
npm ci
npm run start:dev
```

Abra [localhost:3000/pessoa](http://localhost:3000/pessoa) para conferir a rota de listagem.

| Método | Rota |
| --- | --- |
| GET, POST | `/pessoa` |
| GET, PATCH, DELETE | `/pessoa/:id` |

O serviço usa respostas de exemplo para demonstrar o mapeamento de rotas. O [script SQL da Aula 8](Aula_8/Pessoa_DataBase.sql) é uma atividade separada.

## Testes da API Pessoa

Na pasta `Aula_6_7/projeto-pessoa`, depois de `npm ci`, use `npm test -- --runInBand` para os testes unitários ou `npm run test:e2e -- --runInBand` para o [teste HTTP da rota raiz](Aula_6_7/projeto-pessoa/test/app.e2e-spec.ts). Os testes de [PessoaController](Aula_6_7/projeto-pessoa/src/pessoa/pessoa.controller.spec.ts) e [PessoaService](Aula_6_7/projeto-pessoa/src/pessoa/pessoa.service.spec.ts) verificam se o Nest consegue instanciar esses componentes.

## Extensão posterior à disciplina

O módulo Cadastro em Aula_6_7 mantém as rotas didáticas de /pessoa. Com Node 24 e a API iniciada, envie um POST para /cadastros com `{"nome":"Teste","email":"teste@example.org"}`. GET /cadastros lista os registros ordenados por email. O nome deve ter entre 1 e 100 caracteres. Dados inválidos geram 400 e email duplicado gera 409. SQLite grava em cadastros.sqlite no diretório de execução. Os testes HTTP usam memória.

Use apenas dados fictícios no laboratório local. A listagem é aberta e síncrona. O projeto independente em gregorio/projeto exige ADMIN_PASSWORD no ambiente antes de iniciar. Preserve os créditos das atividades originais.
