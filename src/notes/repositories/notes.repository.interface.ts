import { Note } from '../entities/note.entity';

/**
 * Contrato del repositorio de notas para operaciones CRUD.
 */
export interface INotesRepository {
	findAll(): Promise<Note[]>;
	findById(id: string): Promise<Note | null>;
	create(note: Note): Promise<Note>;
	update(note: Note): Promise<Note>;
	delete(ids: string[]): Promise<number>;
}

/**
 * Token de inyección para el repositorio (interfaces no existen en runtime).
 */
export const NOTES_REPOSITORY_TOKEN = 'INotesRepository';

