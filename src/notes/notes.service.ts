import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { NOTES_REPOSITORY_TOKEN } from './repositories/notes.repository.interface';
import type { INotesRepository } from './repositories/notes.repository.interface';
import { NoteFactory } from './factories/note.factory';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { NoteResponseDto } from './dto/note-response.dto';
import { Note } from './entities/note.entity';
import { NoteSummaryDto } from './dto/note-summary.dto.js';

/**
 * Servicio de Notas (Facade): encapsula reglas de negocio
 * y delega persistencia al repositorio inyectado.
 */
@Injectable()
export class NotesService {
	constructor(
		@Inject(NOTES_REPOSITORY_TOKEN)
		private readonly notesRepo: INotesRepository,
	) {}

	/**
	 * Obtiene todas las notas, aplicando filtros de búsqueda y ordenamiento en memoria.
	 * @param options Opciones de filtro y ordenamiento.
	 * @returns Lista resumida de notas (sin contenido).
	 */
	async findAll(options?: {
		search?: string;
		sortBy?: 'title' | 'createdAt' | 'updatedAt';
		order?: 'asc' | 'desc';
	}): Promise<NoteSummaryDto[]> {
		const notes = await this.notesRepo.findAll();
		let filtered = notes;

		if (options?.search) {
			const q = options.search.toLowerCase();
			filtered = filtered.filter(
				(n) =>
					n.title.toLowerCase().includes(q) ||
					n.content.toLowerCase().includes(q),
			);
		}

		if (options?.sortBy) {
			const key = options.sortBy;
			const dir = options.order === 'desc' ? -1 : 1;
			filtered = [...filtered].sort((a, b) => {
				const av = a[key];
				const bv = b[key];
				if (av instanceof Date && bv instanceof Date) {
					return (av.getTime() - bv.getTime()) * dir;
				}
				return String(av).localeCompare(String(bv)) * dir;
			});
		}

		return filtered.map(this.toSummaryDto);
	}

	/**
	 * Obtiene una nota por su ID.
	 * @param id Identificador de la nota.
	 * @returns Nota completa.
	 */
	async findById(id: string): Promise<NoteResponseDto> {
		const note = await this.notesRepo.findById(id);
		if (!note) {
			throw new NotFoundException('Note not found');
		}
		return this.toResponseDto(note);
	}

	/**
	 * Crea una nueva nota a partir del DTO.
	 * @param payload Datos de creación.
	 * @returns Nota creada.
	 */
	async create(payload: CreateNoteDto): Promise<NoteResponseDto> {
		const note = NoteFactory.create(payload.title, payload.content);
		const created = await this.notesRepo.create(note);
		return this.toResponseDto(created);
	}

	/**
	 * Actualiza una nota existente y fuerza la actualización de updatedAt.
	 * @param id Identificador de la nota.
	 * @param payload Datos a actualizar (parciales).
	 * @returns Nota actualizada.
	 */
	async update(id: string, payload: UpdateNoteDto): Promise<NoteResponseDto> {
		const existing = await this.notesRepo.findById(id);
		if (!existing) {
			throw new NotFoundException('Note not found');
		}

		const updated: Note = {
			...existing,
			...payload,
			updatedAt: new Date(), // obligatorio
		};

		const saved = await this.notesRepo.update(updated);
		return this.toResponseDto(saved);
	}

	/**
	 * Elimina una o varias notas por ID.
	 * @param ids Lista de identificadores.
	 * @returns Cantidad de notas eliminadas.
	 */
	async delete(ids: string[]): Promise<number> {
		return this.notesRepo.delete(ids);
	}

	/**
	 * Mapea a DTO de respuesta completo.
	 */
	private toResponseDto(note: Note): NoteResponseDto {
		return {
			id: note.id,
			title: note.title,
			content: note.content,
			createdAt: note.createdAt,
			updatedAt: note.updatedAt,
		};
	}

	/**
	 * Mapea a DTO de resumen (sin contenido).
	 */
	private toSummaryDto(note: Note): NoteSummaryDto {
		return {
			id: note.id,
			title: note.title,
			createdAt: note.createdAt,
			updatedAt: note.updatedAt,
		};
	}
}
