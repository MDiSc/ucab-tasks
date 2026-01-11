import { Module } from '@nestjs/common';
import { NotesController } from './notes.controller';
import { NotesService } from './notes.service';
import { JsonNotesRepository } from './repositories/json-notes.repository';
import { NOTES_REPOSITORY_TOKEN } from './repositories/notes.repository.interface';

@Module({
  controllers: [NotesController],
  providers: [
    NotesService,
    {
      provide: NOTES_REPOSITORY_TOKEN,
      useFactory: async () => {
        const repo = new JsonNotesRepository();
        await repo.init();
        return repo;
      },
    },
  ],
})
export class NotesModule {}
