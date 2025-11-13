import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Request,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { EmprestimosService } from './emprestimos.service';
import { CreateEmprestimoDto } from './dto/create-emprestimo.dto';
import { UpdateEmprestimoDto } from './dto/update-emprestimo.dto';
// Assumindo que você tem um AuthGuard e o 'Request' tem 'user'
// import { JwtAuthGuard } from '../auth/jwt-auth.guard'; 

// @UseGuards(JwtAuthGuard) // Proteger todas as rotas
@Controller('emprestimos')
export class EmprestimosController {
  constructor(private readonly emprestimosService: EmprestimosService) {}

  @Post()
  create(@Body() createEmprestimoDto: CreateEmprestimoDto, @Request() req) {
    // TODO: Substituir req.user.id pelo ID do usuário autenticado
    const userId = 1; // Substituir por: req.user.id (do token JWT)
    return this.emprestimosService.create(userId, createEmprestimoDto);
  }

  @Get()
  findAll(@Request() req) {
    // TODO: Substituir req.user.id pelo ID do usuário autenticado
    const userId = 1; // Substituir por: req.user.id (do token JWT)
    return this.emprestimosService.findAll(userId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    // TODO: Substituir req.user.id pelo ID do usuário autenticado
    const userId = 1; // Substituir por: req.user.id (do token JWT)
    return this.emprestimosService.findOne(userId, id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEmprestimoDto: UpdateEmprestimoDto,
    @Request() req,
  ) {
    // TODO: Substituir req.user.id pelo ID do usuário autenticado
    const userId = 1; // Substituir por: req.user.id (do token JWT)
    return this.emprestimosService.update(userId, id, updateEmprestimoDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    // TODO: Substituir req.user.id pelo ID do usuário autenticado
    const userId = 1; // Substituir por: req.user.id (do token JWT)
    return this.emprestimosService.remove(userId, id);
  }
}