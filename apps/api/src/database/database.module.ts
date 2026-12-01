import { Module } from '@nestjs/common'
import { DrizzleModule } from '@nestjs/drizzle'
import { drizzle } from 'drizzle-orm/node-postgres'
import { databaseConfig, type DatabaseConfig } from '../config/database.config.js'
import { relations } from './relations.js'

@Module({
  imports: [
    DrizzleModule.forRootAsync({
      inject: [databaseConfig.KEY],
      useFactory: (config: DatabaseConfig) => ({
        drizzle,
        connection: config.DATABASE_URL,
        relations,
      }),
    }),
  ],
})
export class DatabaseModule {}
