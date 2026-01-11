import { Test, TestingModule } from '@nestjs/testing';
import { NotesService } from './notes.service';
import { NOTES_REPOSITORY_TOKEN } from './repositories/notes.repository.interface';
import { Note } from './entities/note.entity';

describe('NotesService', () => {
  let service: NotesService;
  const now = new Date('2025-01-01T00:00:00.000Z');

  const existing: Note = {
    id: 'note-1',
    title: 'Old',
    content: 'Old content',
    createdAt: new Date('2024-12-31T00:00:00.000Z'),
    updatedAt: new Date('2024-12-31T00:00:00.000Z'),
  };

  const mockRepo = {
    findAll: jest.fn().mockResolvedValue([existing]),
    findById: jest.fn(async (id: string) => (id === existing.id ? existing : null)),
    create: jest.fn(async (note: Note) => note),
    update: jest.fn(async (note: Note) => note),
    delete: jest.fn(async (ids: string[]) => ids.length),
  };

  beforeEach(async () => {
    jest.useFakeTimers().setSystemTime(now);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotesService,
        {
          provide: NOTES_REPOSITORY_TOKEN,
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<NotesService>(NotesService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('create() should call repository.create with a constructed Note', async () => {
    const dto = { title: 'New', content: 'Body' };
    const result = await service.create(dto);

    expect(mockRepo.create).toHaveBeenCalledTimes(1);
    const calledWith: Note = mockRepo.create.mock.calls[0][0];
    expect(calledWith.title).toBe(dto.title);
    expect(calledWith.content).toBe(dto.content);
    expect(typeof calledWith.id).toBe('string');
    expect(calledWith.createdAt).toBeInstanceOf(Date);
    expect(calledWith.updatedAt).toBeInstanceOf(Date);

    expect(result.title).toBe(dto.title);
    expect(result.content).toBe(dto.content);
  });

  it('update() should set updatedAt to a new Date', async () => {
    const prevUpdatedAt = existing.updatedAt;
    const result = await service.update(existing.id, { title: 'Changed' });
    expect(mockRepo.update).toHaveBeenCalledTimes(1);
    expect(result.updatedAt).toBeInstanceOf(Date);
    expect(result.updatedAt.getTime()).toBeGreaterThan(prevUpdatedAt.getTime());
  });

  it('findAll() should exclude content in summary results', async () => {
    const list = await service.findAll();
    expect(Array.isArray(list)).toBe(true);
    expect(list[0]).toHaveProperty('id');
    expect(list[0]).toHaveProperty('title');
    expect(list[0]).not.toHaveProperty('content');
  });
});
