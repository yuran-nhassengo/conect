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
// import { JwtAuthGuard } from '../auth/jwt-auth.guard';

// @UseGuards(JwtAuthGuard)
@Controller('pagamentos')
export class PagamentosController {
  constructor(private readonly pagamentosService: PagamentosService) {}

  @Post()
  create(@Body() createPagamentoDto: CreatePagamentoDto, @Request() req) {
    // TODO: Substituir req.user.id pelo ID do usuário autenticado
    const userId = 1; // Substituir por: req.user.id (do token JWT)
    return this.pagamentosService.create(userId, createPagamentoDto);
  }

  @Get()
  findAllByEmprestimo(
    @Query('emprestimoId', ParseIntPipe) emprestimoId: number,
    @Request() req,
  ) {
    // TODO: Substituir req.user.id pelo ID do usuário autenticado
    const userId = 1; // Substituir por: req.user.id (do token JWT)
    return this.pagamentosService.findAllByEmprestimo(userId, emprestimoId);
  }
}