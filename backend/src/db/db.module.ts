import { Global, Inject, Module, type OnApplicationShutdown } from "@nestjs/common";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import { requireEnv } from "../config.js";
import * as schema from "./schema.js";

export const DB = Symbol("DB");
const POOL = Symbol("POOL");

export type Database = NodePgDatabase<typeof schema>;

/** Inject the Drizzle database: `constructor(@InjectDb() private readonly db: Database)`. */
export const InjectDb = () => Inject(DB);

export function createPool(): pg.Pool {
  return new pg.Pool({ connectionString: requireEnv("DATABASE_URL"), max: 5 });
}

@Global()
@Module({
  providers: [
    { provide: POOL, useFactory: createPool },
    { provide: DB, inject: [POOL], useFactory: (pool: pg.Pool) => drizzle(pool, { schema }) },
  ],
  exports: [DB],
})
export class DbModule implements OnApplicationShutdown {
  constructor(@Inject(POOL) private readonly pool: pg.Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
