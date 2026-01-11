import { Test, TestingModule } from '@nestjs/testing';
import { NotesController } from './notes.controller';
import { NotesService } from './notes.service';

describe('NotesController', () => {
  let controller: NotesController;
  const mockService = {
    findAll: jest.fn(() => []),
    findById: jest.fn((id: string) => ({ id, title: 't', content: 'c', createdAt: new Date(), updatedAt: new Date() })),
    create: jest.fn((dto: any) => ({ id: 'x', ...dto, createdAt: new Date(), updatedAt: new Date() })),
    update: jest.fn((id: string, dto: any) => ({ id, ...dto, createdAt: new Date(), updatedAt: new Date() })),
    delete: jest.fn((ids: string[]) => ids.length),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotesController],
      providers: [
        {
          provide: NotesService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<NotesController>(NotesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
