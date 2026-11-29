import { resolve } from "node:path";
import { cwd } from "node:process";

import { firstDefined } from "@zthun/helpful-fn";
import type { IZLogEntry, IZLogger } from "@zthun/lumberjacky-log";
import { ZLogEntryBuilder, ZLoggerContext } from "@zthun/lumberjacky-log";
import { uniq } from "lodash-es";
import { minimatch } from "minimatch";

import type { IZFileSystemNode } from "../file-system/file-system-node.mjs";
import { ZFileWatch } from "../file-watch/file-watch.mjs";

/**
 * Options for the job that watches a directory and logs changes.
 */
export interface IZCrumbtrailJobWatchOptions {
  /**
   * The directory to watch. Defaults to the current working directory.
   */
  directory?: string;

  /**
   * Glob patterns relative to the directory that filter logged events.
   * Defaults to `["**"]` when omitted or empty.
   */
  globs?: string[];
}

/**
 * Watches a directory and logs additions, removals, and file changes whose
 * paths match the configured globs.
 */
export class ZCrumbtrailJobWatch {
  private _logger: IZLogger;
  private _globs: string[] | undefined;
  private _watch: ZFileWatch | undefined;
  private _ready: Promise<void> = Promise.resolve();
  private _promise: Promise<number> | undefined;
  private _resolve: ((value: number) => void) | undefined;

  /**
   * Creates an informational log entry.
   *
   * @param msg -
   *        The message to log.
   * @returns
   *        The informational log entry.
   */
  public static msg(msg: string): IZLogEntry {
    return new ZLogEntryBuilder().info().message(msg).build();
  }

  /**
   * Creates an informational log entry for an addition.
   *
   * @param path -
   *        The added path.
   * @returns
   *        The addition log entry.
   */
  public static add(path: string): IZLogEntry {
    return new ZLogEntryBuilder().info().message(`Node added: ${path}`).build();
  }

  /**
   * Creates a warning log entry for a removal.
   *
   * @param path -
   *        The removed path.
   * @returns
   *        The removal log entry.
   */
  public static remove(path: string): IZLogEntry {
    return new ZLogEntryBuilder()
      .warning()
      .message(`Node removed: ${path}`)
      .build();
  }

  /**
   * Creates an informational log entry for a file change.
   *
   * @param path -
   *        The changed file path.
   * @returns
   *        The change log entry.
   */
  public static update(path: string): IZLogEntry {
    return new ZLogEntryBuilder()
      .info()
      .message(`Node updated: ${path}`)
      .build();
  }

  /**
   * Reports the watch path.
   *
   * @returns
   *        A promise that resolves to the configured path, or `undefined`
   *        while the job is stopped.
   */
  public watching() {
    return Promise.resolve(this._watch?.path);
  }

  /**
   * Reports the globs that filter logged events.
   *
   * @returns
   *        A promise that resolves to a copy of the glob patterns, or
   *        `undefined` while the job is stopped.
   */
  public globs() {
    return Promise.resolve(this._globs?.slice());
  }

  /**
   * Waits for the current watcher to initialize.
   *
   * @returns
   *        A promise that resolves when the watcher is ready or when no
   *        watcher is active.
   */
  public async ready() {
    return this._ready;
  }

  /**
   * Initializes a new instance of this object.
   *
   * @param logger -
   *        The logger to use to output events.
   */
  public constructor(logger: IZLogger) {
    this._logger = new ZLoggerContext("ZCrumbtrailApp", logger);
  }

  /**
   * Stops the watcher and completes the active run with exit code zero.
   *
   * @returns
   *        A promise that resolves after the watcher closes and the job state
   *        is cleared.
   */
  public async kill(): Promise<void> {
    await this._watch?.stop();

    delete this._watch;
    delete this._globs;
    this._ready = Promise.resolve();

    this._resolve?.(0);
    await this._promise;
    delete this._promise;
  }

  private _handleFsEvent(path: string, entry: IZLogEntry) {
    const globs = firstDefined(["**"], this._globs);
    const directory = firstDefined(cwd(), this._watch?.path);

    if (globs?.some((g) => minimatch(path, resolve(directory, g)))) {
      this._logger.log(entry);
    }
  }

  private _handleAdd(node: IZFileSystemNode) {
    this._handleFsEvent(node.path, ZCrumbtrailJobWatch.add(node.path));
  }

  private _handleRemove(node: IZFileSystemNode) {
    this._handleFsEvent(node.path, ZCrumbtrailJobWatch.remove(node.path));
  }

  private _handleUpdate(node: IZFileSystemNode) {
    this._handleFsEvent(node.path, ZCrumbtrailJobWatch.update(node.path));
  }

  /**
   * Starts logging matching file system events.
   *
   * Calling this method while the job is active waits for the existing run.
   * Call {@link ZCrumbtrailJobWatch.ready} after starting to wait for watcher
   * readiness.
   *
   * @param args -
   *        The directory to watch and globs to filter logged events.
   *
   * @returns
   *        A promise that resolves to zero when
   *        {@link ZCrumbtrailJobWatch.kill} stops the job.
   */
  public async run(args: IZCrumbtrailJobWatchOptions = {}): Promise<number> {
    if (this._promise) {
      return this._promise;
    }

    const { promise, resolve } = Promise.withResolvers<number>();
    this._resolve = resolve;
    this._promise = promise;

    const { directory = cwd(), globs = ["**"] } = args;

    this._globs = uniq(globs.slice());
    this._globs = this._globs.length ? this._globs : ["**"];
    this._watch = new ZFileWatch(directory);

    const filter = globs.join(",");
    this._logger.log(ZCrumbtrailJobWatch.msg("Welcome to Crumbtrail CLI"));
    this._logger.log(
      ZCrumbtrailJobWatch.msg(`You are now watching ${directory}`),
    );
    this._logger.log(
      ZCrumbtrailJobWatch.msg(`Logging files matching ${filter}.`),
    );
    this._logger.log(ZCrumbtrailJobWatch.msg("Press Ctrl+C to stop watching"));

    this._watch.add().subscribe(this._handleAdd.bind(this));
    this._watch.remove().subscribe(this._handleRemove.bind(this));
    this._watch.update().subscribe(this._handleUpdate.bind(this));

    this._ready = this._watch.start();
    await this._ready;

    return this._promise;
  }
}
