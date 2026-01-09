import { randomUUID } from 'crypto';
import { Note } from '../entities/note.entity';

export class NoteFactory {
	static create(title: string, content: string): Note {
		const id = NoteFactory.generateUuid();
		const now = new Date();

		return {
			id,
			title,
			content,
			createdAt: now,
			updatedAt: now,
		} as Note;
	}

	private static generateUuid(): string {
		try {
			return randomUUID();
		} catch {
			// Fallback RFC4122 v4 generator
			return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
				const r = (Math.random() * 16) | 0;
				const v = c === 'x' ? r : (r & 0x3) | 0x8;
				return v.toString(16);
			});
		}
	}
}

