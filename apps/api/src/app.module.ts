import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { ErrorsModule } from './errors/errors.module';
import { EssaysModule } from './essays/essays.module';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { SavedLinksModule } from './saved-links/saved-links.module';
import { SettingsModule } from './settings/settings.module';
import { StudiesImportModule } from './studies-import/studies-import.module';
import { StudySessionsModule } from './study-sessions/study-sessions.module';
import { SubjectsModule } from './subjects/subjects.module';
import { TasksModule } from './tasks/tasks.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    HealthModule,
    AuthModule,
    AdminModule,
    SubjectsModule,
    TasksModule,
    EssaysModule,
    ErrorsModule,
    StudiesImportModule,
    StudySessionsModule,
    SettingsModule,
    SavedLinksModule,
  ],
})
export class AppModule {}
