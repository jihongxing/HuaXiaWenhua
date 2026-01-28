import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Entry } from '../../database/entities/entry.entity';
import { EntryRevision } from '../../database/entities/entry-revision.entity';

@Injectable()
export class EntryTransactionService {
  constructor(private dataSource: DataSource) {}

  async createWithRevision(entryData: Partial<Entry>, userId: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const entry = queryRunner.manager.create(Entry, {
        ...entryData,
        authorId: userId,
        version: 1,
      });

      const savedEntry = await queryRunner.manager.save(entry);

      const revision = queryRunner.manager.create(EntryRevision, {
        entryId: savedEntry.id,
        editorId: userId,
        version: 1,
        content: JSON.stringify(entryData),
        editSummary: '创建条目',
      });

      await queryRunner.manager.save(revision);
      await queryRunner.commitTransaction();

      return savedEntry;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async updateWithRevision(
    entryId: number,
    updateData: Partial<Entry>,
    userId: number,
    editSummary?: string,
  ) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const entry = await queryRunner.manager.findOne(Entry, {
        where: { id: entryId },
      });

      if (!entry) {
        throw new Error('条目不存在');
      }

      Object.assign(entry, updateData);
      entry.version += 1;

      const savedEntry = await queryRunner.manager.save(entry);

      const revision = queryRunner.manager.create(EntryRevision, {
        entryId: savedEntry.id,
        editorId: userId,
        version: savedEntry.version,
        content: JSON.stringify(updateData),
        editSummary: editSummary || '更新条目',
      });

      await queryRunner.manager.save(revision);
      await queryRunner.commitTransaction();

      return savedEntry;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
