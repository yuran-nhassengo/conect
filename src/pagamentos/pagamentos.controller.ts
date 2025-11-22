import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Request,
  UseGuards,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { PagamentosService } from './pagamentos.service';
import { CreatePagamentoDto } from './dto/create-pagamento.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard'; // Assumindo que você o descomentou

@UseGuards(JwtAuthGuard)
@Controller('pagamentos')
export class PagamentosController {
  constructor(private readonly pagamentosService: PagamentosService) {}

  @Post()
  create(@Body() createPagamentoDto: CreatePagamentoDto, @Request() req) {
    // Obtendo IDs do JWT
    const userId = req.user.id;
    const empresaId = req.user.empresaId; // Assumindo que empresaId está no JWT

    // ⚠️ Ação NECESSÁRIA no SERVICE: Você deve atualizar a assinatura
    // do PagamentosService.create para aceitar 3 argumentos (userId, empresaId, dto).
    return this.pagamentosService.create(userId, empresaId, createPagamentoDto);
  }

  @Get()
  // ✅ CORREÇÃO TS1016 APLICADA: Movemos @Request() req (obrigatório) para o início.
  findAll(@Request() req, @Query('emprestimoId') emprestimoId?: string) {
    // Obtendo IDs do JWT
    const userId = req.user.id;
    const empresaId = req.user.empresaId; // Assumindo que empresaId está no JWT

    // ⚠️ Ação NECESSÁRIA no SERVICE: Você deve criar/renomear o método findAll
    // no PagamentosService para aceitar 3 argumentos (userId, empresaId, emprestimoId).
    return this.pagamentosService.findAll(userId, empresaId, emprestimoId);
  }
}
