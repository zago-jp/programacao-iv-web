import {
  BadRequestException, Body, ConflictException, Controller, Get, Injectable,
  Module, OnModuleDestroy, Post,
} from '@nestjs/common';
import { DatabaseSync } from 'node:sqlite';

type Cadastro = { nome: string; email: string };

function validar(body: unknown): Cadastro {
  if (!body || typeof body !== 'object' || !('nome' in body) || !('email' in body)
      || typeof body.nome !== 'string' || typeof body.email !== 'string') {
    throw new BadRequestException('Informe nome e email.');
  }
  const nome = body.nome.trim();
  const email = body.email.trim().toLowerCase();
  if (!nome || nome.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new BadRequestException('Nome ou email inválido.');
  }
  return { nome, email };
}

@Injectable()
class CadastroStore implements OnModuleDestroy {
  private readonly db = new DatabaseSync(
    process.env.NODE_ENV === 'test' ? ':memory:' : 'cadastros.sqlite',
  );

  constructor() {
    this.db.exec('CREATE TABLE IF NOT EXISTS cadastro (email TEXT PRIMARY KEY, nome TEXT NOT NULL)');
  }

  inserir({ nome, email }: Cadastro) {
    const result = this.db.prepare(
      'INSERT INTO cadastro(nome, email) VALUES (?, ?) ON CONFLICT(email) DO NOTHING',
    ).run(nome, email);
    if (!result.changes) throw new ConflictException('Email já cadastrado.');
    return { nome, email };
  }

  listar() {
    return this.db.prepare('SELECT nome, email FROM cadastro ORDER BY email').all();
  }

  onModuleDestroy() {
    this.db.close();
  }
}

@Controller('cadastros')
class CadastroController {
  constructor(private readonly store: CadastroStore) {}

  @Post()
  criar(@Body() body: unknown) {
    return this.store.inserir(validar(body));
  }

  @Get()
  listar() {
    return this.store.listar();
  }
}

@Module({ controllers: [CadastroController], providers: [CadastroStore] })
export class CadastroModule {}
