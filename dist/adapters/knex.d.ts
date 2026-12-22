import type { IDatabase } from '../types.ts';
export interface KnexTransactionLike {
    raw<T = any>(sql: string, bindings?: readonly unknown[]): Promise<{
        rows: T[];
    } | {
        rows: any[];
    }[]>;
}
/**
 * Wraps a Knex transaction as an {@link IDatabase} for scoping job operations inside an existing transaction.
 *
 * @see https://pgboss.io/api/adapters#knex
 */
export declare function fromKnex(trx: KnexTransactionLike): IDatabase;
//# sourceMappingURL=knex.d.ts.map