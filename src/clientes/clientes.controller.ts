import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
  Req,
  ForbiddenException,
} from '@nestjs/common';
import { ClientesService } from './clientes.service';
import { CreateClienteDto } from './create-cliente.dto';
import { UpdateClienteDto } from './update-cliente.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('clientes')
@UseGuards(JwtAuthGuard) // Protege todas as rotas
export class ClientesController {
  constructor(private readonly clientesService: ClientesService) {}

  @Post()
  create(@Req() req, @Body() createClienteDto: CreateClienteDto) {
    return this.clientesService.create(req.user.sub, createClienteDto);
  }

  @Get()
  findAll(@Req() req) {
    return this.clientesService.findAll(req.user.sub);
  }

  @Get(':id')
  findOne(@Req() req, @Param('id') id: string) {
    return this.clientesService.findOne(req.user.sub, +id);
  }

  @Patch(':id')
  update(
    @Req() req,
    @Param('id') id: string,
    @Body() updateClienteDto: UpdateClienteDto,
  ) {
    return this.clientesService.update(req.user.sub, +id, updateClienteDto);
  }

  @Delete(':id')
  remove(@Req() req, @Param('id') id: string) {
    return this.clientesService.remove(req.user.sub, +id);
  }

  // cliente.controller.ts
  @Get('estatisticas')
  @UseGuards(JwtAuthGuard)
  async estatisticas(@Req() req: any) {
    if (!req.user) throw new ForbiddenException('Token inválido ou expirado');
    const empresaId = req.user.empresaId;
    return this.clientesService.getEstatisticas(empresaId);
  }
}
