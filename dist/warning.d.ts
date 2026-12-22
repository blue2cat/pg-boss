import type EventEmitter from 'node:events';
import type * as types from './types.ts';
export declare const WARNING_TYPES: Readonly<{
    readonly slow_query: "slow_query";
    readonly queue_backlog: "queue_backlog";
    readonly queue_paused: "queue_paused";
    readonly clock_skew: "clock_skew";
    readonly listen_notify_unavailable: "listen_notify_unavailable";
    readonly invalid_schedule: "invalid_schedule";
    readonly index_bloat: "index_bloat";
    readonly xmin_horizon: "xmin_horizon";
    readonly autovacuum_disabled: "autovacuum_disabled";
    readonly monitor_backoff: "monitor_backoff";
    readonly transactional_pool_headroom: "transactional_pool_headroom";
    readonly transaction_timeout_probe: "transaction_timeout_probe";
    readonly start_retry: "start_retry";
    readonly schema_newer: "schema_newer";
    readonly handler_overrun: "handler_overrun";
    readonly unsupported_backend: "unsupported_backend";
}>;
export interface WarningContext {
    emitter: EventEmitter;
    db: types.IDatabase;
    schema: string;
    persistWarnings?: boolean;
    errorEvent: string;
}
/**
 * Emits a warning event without persisting it
 */
export declare function emitWarning<T extends types.WarningType>(emitter: EventEmitter, type: T, message: string, data: types.WarningDataMap[T]): void;
/**
 * Emits a warning event and optionally persists it to the database.
 * This is a shared utility to avoid duplicating warning persistence logic
 * across boss.ts and timekeeper.ts.
 */
export declare function emitAndPersistWarning<T extends types.WarningType>(ctx: WarningContext, type: T, message: string, data: types.WarningDataMap[T]): Promise<void>;
/**
 * Writes a warning to the warning table without emitting it, for a caller that emits its events on
 * another cadence than it writes rows. A failed write is emitted as an error and never thrown.
 */
export declare function persistWarning(ctx: Pick<WarningContext, 'emitter' | 'db' | 'schema' | 'errorEvent'>, type: types.WarningType, message: string, data: object): Promise<void>;
//# sourceMappingURL=warning.d.ts.map