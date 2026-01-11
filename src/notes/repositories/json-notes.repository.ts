import { promises as fs } from 'fs';
import * as path from 'path';
import { Note } from '../entities/note.entity';
import { INotesRepository } from './notes.repository.interface';

export class JsonNotesRepository implements INotesRepository {
  private readonly dbPath: string;

  /**
   * Crea un repositorio basado en archivo JSON.
   * @param dbFileName Nombre del archivo de base de datos (por defecto database.json).
   */
  constructor(dbFileName = 'database.json') {
    this.dbPath = path.resolve(process.cwd(), dbFileName);
  }

  /**
   * Inicializa el archivo JSON si no existe.
   */
  async init(): Promise<void> {
    try {
      await fs.access(this.dbPath);
    } catch {
      await fs.writeFile(this.dbPath, '[]', 'utf-8');
    }
  }

  /**
   * Retorna todas las notas almacenadas.
   */
  async findAll(): Promise<Note[]> {
    const notes = await this.readDB();
    return notes;
  }

  /**
   * Busca una nota por ID.
   * @param id Identificador de la nota.
   */
  async findById(id: string): Promise<Note | null> {
    const notes = await this.readDB();
    return notes.find((n) => n.id === id) ?? null;
  }

  /**
   * Crea y persiste una nota.
   * @param note Entidad de nota.
   */
  async create(note: Note): Promise<Note> {
    const notes = await this.readDB();
    notes.push(note);
    await this.writeDB(notes);
    return note;
  }

  /**
   * Actualiza una nota existente.
   * @param note Entidad con cambios.
   */
  async update(note: Note): Promise<Note> {
    const notes = await this.readDB();
    const idx = notes.findIndex((n) => n.id === note.id);
    if (idx === -1) {
      throw new Error('Note not found');
    }
    notes[idx] = note;
    await this.writeDB(notes);
    return note;
  }

  /**
   * Elimina notas por ID.
   * @param ids Lista de identificadores.
   * @returns Cantidad eliminada.
   */
  async delete(ids: string[]): Promise<number> {
    const notes = await this.readDB();
    const set = new Set(ids);
    const before = notes.length;
    const remaining = notes.filter((n) => !set.has(n.id));
    const removed = before - remaining.length;
    await this.writeDB(remaining);
    return removed;
  }

  private async readDB(): Promise<Note[]> {
    await this.init();
    const raw = await fs.readFile(this.dbPath, 'utf-8');
    try {
      const parsed = JSON.parse(raw) as Note[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private async writeDB(notes: Note[]): Promise<void> {
    await fs.writeFile(this.dbPath, JSON.stringify(notes, null, 2), 'utf-8');
  }
}
