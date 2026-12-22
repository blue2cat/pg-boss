import * as plans from "./plans.js";
export const WARNING_TYPES = Object.freeze({
    slow_query: 'slow_query',
    queue_backlog: 'queue_backlog',
    queue_paused: 'queue_paused',
    clock_skew: 'clock_skew',
    listen_notify_unavailable: 'listen_notify_unavailable',
    invalid_schedule: 'invalid_schedule',
    index_bloat: 'index_bloat',
    xmin_horizon: 'xmin_horizon',
    autovacuum_disabled: 'autovacuum_disabled',
    monitor_backoff: 'monitor_backoff',
    transactional_pool_headroom: 'transactional_pool_headroom',
    transaction_timeout_probe: 'transaction_timeout_probe',
    start_retry: 'start_retry',
    schema_newer: 'schema_newer',
    handler_overrun: 'handler_overrun',
    unsupported_backend: 'unsupported_backend'
});
/**
 * Emits a warning event without persisting it
 */
export function emitWarning(emitter, type, message, data) {
    emitter.emit('warning', { type, message, data });
}
/**
 * Emits a warning event and optionally persists it to the database.
 * This is a shared utility to avoid duplicating warning persistence logic
 * across boss.ts and timekeeper.ts.
 */
export async function emitAndPersistWarning(ctx, type, message, data) {
    emitWarning(ctx.emitter, type, message, data);
    if (ctx.persistWarnings) {
        await persistWarning(ctx, type, message, data);
    }
}
/**
 * Writes a warning to the warning table without emitting it, for a caller that emits its events on
 * another cadence than it writes rows. A failed write is emitted as an error and never thrown.
 */
export async function persistWarning(ctx, type, message, data) {
    try {
        const sql = plans.insertWarning(ctx.schema);
        await ctx.db.executeSql(sql, [type, message, JSON.stringify(data)]);
    }
    catch (err) {
        try {
            ctx.emitter.emit(ctx.errorEvent, err);
        }
        catch {
            // With no `error` listener on the PgBoss instance, emit() throws ERR_UNHANDLED_ERROR (see
            // Manager.failWip()). A warning that could not be written must not fail start() or crash the
            // process from a timer, so it is dropped.
        }
    }
}
