import EventEmitter from 'node:events';
import type Db from './db.ts';
import type Navigator from './navigator.ts';
import type Notifier from './notifier.ts';
import type Timekeeper from './timekeeper.ts';
import * as types from './types.ts';
import Worker from './worker.ts';
import { type JobSpyInterface } from './spy.ts';
import { type TraceCarrier } from './telemetry.ts';
declare class Manager extends EventEmitter implements types.EventsMixin {
    #private;
    events: {
        error: string;
        warning: string;
        wip: string;
    };
    db: (types.IDatabase & {
        _pgbdb?: false;
    }) | Db;
    config: types.ResolvedConstructorOptions;
    wipTs: number;
    workers: Map<string, Worker>;
    stopped: boolean | undefined;
    queueCacheInterval: types.ClockTimer | undefined;
    wipInterval: types.ClockTimer | undefined;
    timekeeper: Timekeeper | undefined;
    notifier: Notifier | undefined;
    navigator: Navigator | undefined;
    queues: Record<string, types.QueueResult> | null;
    pendingOffWorkCleanups: Set<Promise<any>>;
    constructor(db: types.IDatabase, config: types.ResolvedConstructorOptions, instanceId?: string);
    get instanceId(): string;
    getSpy<T = object>(name: string): JobSpyInterface<T>;
    clearSpies(): void;
    start(): Promise<void>;
    onCacheQueues({ emit }?: {
        emit?: boolean | undefined;
    }): Promise<void>;
    getQueueCache(name: string): Promise<types.QueueResult>;
    get hasWorkers(): boolean;
    stop(): Promise<void>;
    failWip(): Promise<void>;
    work<ReqData>(name: string, handler: types.WorkHandler<ReqData>): Promise<string>;
    work<ReqData, const O extends types.WorkOptions = types.WorkOptions>(name: string, options: O, handler: types.WorkHandlerFor<O, ReqData>): Promise<string>;
    private addWorker;
    private removeWorker;
    private getWorkers;
    private emitWip;
    getWipData(options?: {
        includeInternal?: boolean;
    }): types.WipData[];
    trackCleanup(cleanup: Promise<unknown>): void;
    settleCleanups(): Promise<void>;
    offWork(name: string, options?: types.OffWorkOptions): Promise<void>;
    notifyWorker(workerId: string): void;
    /**
     * Runs the registered workers back to back until a pass over all of them finds nothing ready, then
     * resolves with how many jobs they handled. With a queue name, only that queue's workers.
     *
     * The workers do the fetching and settling exactly as they do under work(). drain() only skips
     * their polling delay and watches their fetches: a worker is idle once a fetch it began after the
     * last handled batch comes back empty, and the drain ends when every worker it covers is idle at
     * once. A batch handled by any of them sends the others back for another look, since its handler
     * may have sent jobs to their queues. Deferred jobs, including retries waiting out a backoff, are
     * not ready and are not waited for. A round that handled jobs ends with one flow pass, and the
     * drain runs another round when that pass resolved a parent, which picks up its released children.
     *
     * Overlapping calls each wait for their own idle point and each count what their workers handled
     * while they ran. With timeoutSeconds, the drain resolves at the deadline without waiting for the
     * batches still running, which stop() waits for. The workers keep polling afterwards as usual
     * until they are stopped.
     */
    drain(nameOrOptions?: string | types.DrainOptions, maybeOptions?: types.DrainOptions): Promise<types.DrainResult>;
    notifyQueue(payload: string): void;
    forceFetchLnWorkers(): void;
    subscribe(event: string, name: string): Promise<void>;
    unsubscribe(event: string, name: string): Promise<void>;
    getSubscriptions(event?: string, limit?: number, after?: Pick<types.Subscription, 'event' | 'name'>): Promise<types.Subscription[]>;
    publish(event: string, data?: object, options?: types.SendOptions): Promise<void>;
    send(request: types.Request): Promise<string | null>;
    send(name: string, data?: object | null, options?: types.SendOptions | null): Promise<string | null>;
    sendAfter(name: string, data: object | null, options: types.SendOptions | null, after: Date | string | number): Promise<string | null>;
    sendThrottled(name: string, data: object | null, options: types.SendOptions | null, seconds: number, key?: string): Promise<string | null>;
    sendDebounced(name: string, data: object | null, options: types.SendOptions | null, seconds: number, key?: string): Promise<string | null>;
    /**
     * The job fields a schedule's jobs are inserted with, resolved from its data and options as
     * send() resolves them. The cron statement inserts them for every occurrence it sends.
     */
    scheduledJobFields(name: string, data: unknown, options?: types.SendOptions): {
        id: string | null;
        name: string;
        data: object | null;
        priority: number | undefined;
        startAfter: string | number | Date | undefined;
        singletonKey: string | null;
        singletonSeconds: number | undefined;
        singletonOffset: number | undefined;
        groupId: string | null;
        groupTier: string | null;
        expireInSeconds: number | undefined;
        deleteAfterSeconds: number | undefined;
        retentionSeconds: number | undefined;
        retryLimit: number | undefined;
        retryDelay: number | undefined;
        retryBackoff: boolean | undefined;
        retryDelayMax: number | undefined;
        heartbeatSeconds: number | undefined;
        deadLetter: string | null;
    };
    /**
     * Runs the cron statement that sends schedules' jobs, under the same telemetry as send(), and
     * hands the jobs it inserted to the spies. `build` receives the trace context to store on each job.
     */
    sendScheduled(count: number, build: (traceContext: TraceCarrier | null) => {
        text: string;
        values: unknown[];
        data: Map<string, unknown>;
    }): Promise<any[]>;
    createJob(request: types.Request): Promise<string | null>;
    update(request: types.UpdateRequest): Promise<types.UpdateResponse>;
    update(name: string, data: object | null | undefined, options?: types.UpdateOptions): Promise<types.UpdateResponse>;
    upsert(request: types.UpdateRequest): Promise<types.UpsertResponse>;
    upsert(name: string, data: object | null | undefined, options?: types.UpdateOptions): Promise<types.UpsertResponse>;
    insert(name: string, jobs: types.JobInsert[], options?: types.InsertOptions & {
        __singletonSlots?: boolean;
    }): Promise<string[] | null>;
    flow(jobs: types.FlowJob[], options?: types.ConnectionOptions): Promise<Record<string, string>>;
    getDebounceStartAfter(singletonSeconds: number, clockOffset: number): number;
    fetch<T>(name: string): Promise<types.Job<T>[]>;
    fetch<T>(name: string, options: types.FetchOptions & {
        includeMetadata: true;
    }): Promise<types.JobWithMetadata<T>[]>;
    fetch<T>(name: string, options: types.FetchOptions): Promise<types.Job<T>[]>;
    private mapAttemptArg;
    private mapCompletionIdArg;
    private mapCompletionDataArg;
    private mapCommandResponse;
    complete(name: string, id: string | string[] | types.JobAttempt | types.JobAttempt[], data?: object | null, options?: types.CompleteOptions): Promise<types.CommandResponse>;
    private ensureTransaction;
    private completeDistributed;
    fail(name: string, id: string | string[] | types.JobAttempt | types.JobAttempt[], data?: any, options?: types.ConnectionOptions): Promise<types.CommandResponse>;
    private failDistributed;
    failJobsByTimeoutDistributed(table: string, queues: string[], limit?: number): Promise<number>;
    failJobsByHeartbeatDistributed(table: string, queues: string[], limit?: number): Promise<number>;
    resolveFlowJobsDistributed(table: string, names: string[], childNames: string[]): Promise<number>;
    private expireJobsDistributed;
    private reinsertFailedJobs;
    deleteJob(name: string, id: string | string[] | types.JobAttempt | types.JobAttempt[], options?: types.ConnectionOptions): Promise<types.CommandResponse>;
    redrive(name: string, options?: types.RedriveOptions): Promise<number>;
    previewRedrive(name: string, options?: types.RedrivePreviewOptions): Promise<types.RedrivePreview>;
    cancel(name: string, id: string | string[] | types.JobAttempt | types.JobAttempt[], options?: types.ConnectionOptions): Promise<types.CommandResponse>;
    resume(name: string, id: string | string[], options?: types.ConnectionOptions): Promise<types.CommandResponse>;
    restore(name: string, id: string | string[], options?: types.ConnectionOptions): Promise<void>;
    retry(name: string, id: string | string[], options?: types.ConnectionOptions): Promise<types.CommandResponse>;
    touch(name: string, id: string | string[] | types.JobAttempt | types.JobAttempt[], options?: types.ConnectionOptions): Promise<types.CommandResponse>;
    createQueue(name: string, options?: Omit<types.Queue, 'name'> & {
        name?: string;
    }): Promise<void>;
    getBlockedKeys(name: string, options?: types.ListOptions): Promise<string[]>;
    getQueues(names?: string | string[], limit?: number, after?: string): Promise<types.QueueResult[]>;
    updateQueue(name: string, options?: types.UpdateQueueOptions): Promise<void>;
    pauseQueue(name: string): Promise<void>;
    resumeQueue(name: string): Promise<void>;
    getQueue(name: string): Promise<types.QueueResult>;
    deleteQueue(name: string): Promise<void>;
    deleteQueuedJobs(name: string): Promise<number>;
    deleteStoredJobs(name: string): Promise<number>;
    deleteAllJobs(name?: string): Promise<number | null>;
    getQueueStats(name: string, options?: types.QueueStatsOptions): Promise<types.QueueStats[]>;
    getJobById<T>(name: string, id: string, options?: types.ConnectionOptions): Promise<types.JobWithMetadata<T> | null>;
    findJobs<T>(name: string, options?: types.FindJobsOptions): Promise<types.JobWithMetadata<T>[]>;
    getDependencies(name: string, id: string, options?: types.ConnectionOptions & types.ListOptions<types.DependencyRef>): Promise<types.DependencyRef[]>;
    getDependents(name: string, id: string, options?: types.ConnectionOptions & types.ListOptions<types.DependencyRef>): Promise<types.DependencyRef[]>;
    private assertDb;
}
export default Manager;
//# sourceMappingURL=manager.d.ts.map