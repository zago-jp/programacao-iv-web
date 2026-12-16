import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PessoaModule } from './pessoa/pessoa.module';

import { CadastroModule } from './cadastro.module';

@Module({
  imports: [PessoaModule, CadastroModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
