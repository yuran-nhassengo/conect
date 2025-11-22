import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto, @Request() req) {
    const userId = req.user.id;
    const empresaId = req.user.empresaId;

    return this.usersService.create(userId, empresaId, createUserDto);
  }

  // Criar conta do cliente + enviar credenciais
  @UseGuards(JwtAuthGuard)
  @Post('criar-conta-cliente')
  criarContaCliente(@Body() body: { clienteId: number }, @Request() req) {
    const empresaId = req.user.empresaId;
    return this.usersService.criarContaCliente(body.clienteId, empresaId);
  }

  // Reenviar credenciais ao cliente
  @Post('reenviar-credenciais')
  reenviarCredenciais(@Body() body: { userId: number }) {
    return this.usersService.reenviarCredenciais(body.userId);
  }

  @Get()
  findAllByEmpresa(@Request() req) {
    const empresaId = req.user.empresaId;

    return this.usersService.findAllByEmpresa(empresaId);
  }
}
