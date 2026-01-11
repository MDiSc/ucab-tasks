import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Post,
	Patch,
	Query,
} from '@nestjs/common';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { NoteResponseDto } from './dto/note-response.dto';
import { NoteSummaryDto } from './dto/note-summary.dto';
import { LogAction } from '../common/decorators/log-action.decorator';
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Notes')
@Controller('notes')
export class NotesController {
	constructor(private readonly notesService: NotesService) {}

	/**
	 * Lista notas con filtros opcionales por texto y ordenamiento.
	 * @param search Texto a buscar en título y contenido.
	 * @param sortBy Campo de ordenamiento.
	 * @param order Dirección del orden.
	 */
	@Get()
	@LogAction()
	@ApiOperation({ summary: 'Listar notas con filtros y ordenamiento' })
	@ApiResponse({ status: 200, description: 'Listado de notas', type: [NoteSummaryDto] })
	async findAll(
		@Query('search') search?: string,
		@Query('sortBy') sortBy?: 'title' | 'createdAt' | 'updatedAt',
		@Query('order') order?: 'asc' | 'desc',
	): Promise<NoteSummaryDto[]> {
		return this.notesService.findAll({ search, sortBy, order });
	}

	/**
	 * Obtiene una nota específica.
	 * @param id Identificador de la nota.
	 */
	@Get(':id')
	@LogAction()
	@ApiOperation({ summary: 'Obtener una nota por ID' })
	@ApiResponse({ status: 200, description: 'Nota encontrada', type: NoteResponseDto })
	async findOne(@Param('id') id: string): Promise<NoteResponseDto> {
		return this.notesService.findById(id);
	}

	/**
	 * Crea una nueva nota.
	 * @param dto Datos de creación.
	 */
	@Post()
	@LogAction()
	@ApiOperation({ summary: 'Crear una nueva nota' })
	@ApiResponse({ status: 201, description: 'Nota creada', type: NoteResponseDto })
	@ApiConsumes('application/json')
	@ApiBody({
		description: 'Payload para crear nota',
		required: true,
		schema: {
			type: 'object',
			properties: {
				title: { type: 'string', example: 'Mi primera nota' },
				content: { type: 'string', example: 'Contenido de prueba' },
			},
			required: ['title', 'content'],
		},
	})
	async create(@Body() dto: CreateNoteDto): Promise<NoteResponseDto> {
		return this.notesService.create(dto);
	}

	/**
	 * Actualiza una nota existente.
	 * @param id Identificador de la nota.
	 * @param dto Datos a actualizar.
	 */
	@Patch(':id')
	@LogAction()
	@ApiOperation({ summary: 'Actualizar una nota' })
	@ApiResponse({ status: 200, description: 'Nota actualizada', type: NoteResponseDto })
	@ApiConsumes('application/json')
	@ApiBody({
		description: 'Payload para actualizar nota',
		required: true,
		schema: {
			type: 'object',
			properties: {
				title: { type: 'string', example: 'Título actualizado' },
				content: { type: 'string', example: 'Contenido actualizado' },
			},
		},
	})
	async update(
		@Param('id') id: string,
		@Body() dto: UpdateNoteDto,
	): Promise<NoteResponseDto> {
		return this.notesService.update(id, dto);
	}

	/**
	 * Elimina una o varias notas.
	 * @param idsBody IDs en cuerpo (array).
	 * @param idsQuery IDs en query (comma-separated).
	 */
	@Delete()
	@LogAction()
	@ApiOperation({ summary: 'Eliminar una o varias notas por ID(s)' })
	@ApiResponse({ status: 200, description: 'Conteo de notas eliminadas' })
	async delete(
		@Body('ids') idsBody?: string[],
		@Query('ids') idsQuery?: string,
	): Promise<{ removed: number }> {
		const ids = idsBody ?? (idsQuery ? idsQuery.split(',').map((x) => x.trim()) : []);
		const removed = await this.notesService.delete(ids);
		return { removed };
	}
}
