import * as plans from './plans.ts';
import * as types from './types.ts';
interface MigrateOptions {
    inlineAsync?: boolean;
    partitionTables?: types.MigrationPartition[];
}
declare function isMigrationBamCommand(migrations: types.Migration[], row: {
    version: number | string;
    name: string;
    table: string;
    command: string;
}): boolean;
declare function getBamVersions(migrations: types.Migration[]): plans.BamVersions;
interface MigrationCommands {
    sql: string;
    concurrent: string[];
}
declare function rollback(schema: string, version: number, migrations?: types.Migration[], noAdvisoryLocks?: boolean): string;
declare function next(schema: string, version: number, migrations?: types.Migration[], noAdvisoryLocks?: boolean): string;
declare function migrateCommands(schema: string, version: number, migrations?: types.Migration[], noAdvisoryLocks?: boolean, options?: MigrateOptions): MigrationCommands;
declare function migrate(schema: string, version: number, migrations?: types.Migration[], noAdvisoryLocks?: boolean, options?: MigrateOptions): string;
declare function getMinVersion(schema: string): number;
declare function getAllForConfig(config: Pick<types.ResolvedConstructorOptions, 'schema' | 'noTablePartitioning' | 'noCoveringIndexes' | 'noAddColumnBackfill'>): types.Migration[];
declare function getAll(schema: string, noPartitioning?: boolean, noCovering?: boolean, noAddColumnBackfill?: boolean): types.Migration[];
export { rollback, next, migrate, migrateCommands, getAll, getAllForConfig, getMinVersion, isMigrationBamCommand, getBamVersions, };
//# sourceMappingURL=migrationStore.d.ts.map