import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Delete,
  Body,
  Request,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { EmprestimosService } from './emprestimos.service';
import { CreateEmprestimoDto } from './dto/create-emprestimo.dto';
import { UpdateEmprestimoDto } from './dto/update-emprestimo.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard) // Protege todas as rotas
@Controller('emprestimos')
export class EmprestimosController {
  constructor(private readonly emprestimosService: EmprestimosService) {}

  @Post()
  create(@Body() createEmprestimoDto: CreateEmprestimoDto, @Request() req) {
    const userId = req.user.sub;
    const empresaId = req.user.empresaId;
    return this.emprestimosService.create(
      userId,
      empresaId,
      createEmprestimoDto,
    );
  }

  @Get()
  findAll(@Request() req) {
    const userId = req.user.sub;
    const empresaId = req.user.empresaId;
    return this.emprestimosService.findAll(userId, empresaId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    const userId = req.user.sub;
    const empresaId = req.user.empresaId;
    return this.emprestimosService.findOne(userId, empresaId, id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEmprestimoDto: UpdateEmprestimoDto,
    @Request() req,
  ) {
    const userId = req.user.sub;
    const empresaId = req.user.empresaId;
    return this.emprestimosService.update(
      userId,
      empresaId,
      id,
      updateEmprestimoDto,
    );
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    const userId = req.user.sub;
    const empresaId = req.user.empresaId;
    return this.emprestimosService.remove(userId, empresaId, id);
  }

  @Post(':id/renovar')
  async renovar(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { novaDataVencimento: string; novaTaxaJuros: number },
    @Request() req,
  ) {
    const userId = req.user.sub;
    const { novaDataVencimento, novaTaxaJuros } = body;

    return this.emprestimosService.renovar(
      id,
      new Date(novaDataVencimento),
      novaTaxaJuros,
      userId,
    );
  }
}
