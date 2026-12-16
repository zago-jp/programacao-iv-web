import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('valida, persiste e impede email repetido', async () => {
    const http = request(app.getHttpServer());
    const pessoa = { nome: 'Teste', email: 'aluno@example.org' };
    await http.post('/cadastros').send({ nome: ' ', email: 'x' }).expect(400);
    await http.post('/cadastros').send(pessoa).expect(201, pessoa);
    await http.post('/cadastros').send({ ...pessoa, email: ' ALUNO@example.org ' }).expect(409);
    await http.get('/cadastros').expect(200, [pessoa]);
  });

  afterEach(async () => {
    await app.close();
  });
});
