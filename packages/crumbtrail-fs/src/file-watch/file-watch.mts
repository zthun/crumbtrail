import { type Stats } from "node:fs";
import { resolve } from "node:path";

import type { FSWatcher } from "chokidar";
import { watch } from "chokidar";
import type { Observable } from "rxjs";
import { Subject } from "rxjs";

import {
  type IZFileSystemNode,
  ZFileSystemNodeBuilder,
} from "../file-system/file-system-node.mjs";

/**
 * Watches a file or directory and exposes changes as observables.
 */
export interface IZFileWatch {
  /**
   * Starts the watch operation.
   *
   * @returns
   *        A promise that resolves when the watcher is ready.
   */
  start(): Promise<void>;

  /**
   * Stops the watch operation.
   *
   * @returns
   *        A promise that resolves when the watcher is closed.
   */
  stop(): Promise<void>;

  /**
   * Observes files and directories being added.
   *
   * @returns
   *        An observable that emits a node for each addition.
   */
  add(): Observable<IZFileSystemNode>;

  /**
   * Observes modifications to a watched file or to files under a watched
   * directory.
   *
   * @returns
   *        An observable that emits a node for each file change.
   */
  update(): Observable<IZFileSystemNode>;

  /**
   * Observes deletions of the watched path or entries under a watched
   * directory.
   *
   * @returns
   *        An observable that emits a node for each deletion. Use the
   *        absolute path to identify the removed entry. The Node.js watcher
   *        emits removals without stats and uses the builder's default type.
   */
  remove(): Observable<IZFileSystemNode>;
}

/**
 * Uses Chokidar polling to watch a file or directory.
 *
 * Subscribe before starting the watcher to receive new events as they
 * arrive. The initial scan is silent. Stop the watcher and unsubscribe
 * when finished.
 */
export class ZFileWatch implements IZFileWatch {
  private _add: Subject<IZFileSystemNode> = new Subject<IZFileSystemNode>();
  private _update: Subject<IZFileSystemNode> = new Subject<IZFileSystemNode>();
  private _remove: Subject<IZFileSystemNode> = new Subject<IZFileSystemNode>();
  private _watcher: FSWatcher | undefined;

  /**
   * Initializes a new instance of this object.
   *
   * @param path -
   *        The file or directory path to watch, stored as `path`.
   */
  public constructor(public readonly path: string) {}

  /**
   * Closes any existing watcher and starts a new one for the configured path.
   *
   * @returns
   *        A promise that resolves after the initial scan.
   */
  public async start() {
    await this.stop();

    this._watcher = watch(this.path, {
      usePolling: true,
      alwaysStat: true,
      ignoreInitial: true,

      awaitWriteFinish: {
        stabilityThreshold: 500,
        pollInterval: 50,
      },
    });

    function next(
      observable: Subject<IZFileSystemNode>,
      file: string,
      stats: Stats | undefined,
    ) {
      const node = new ZFileSystemNodeBuilder().path(resolve(this.path, file));
      observable.next(stats ? node.stats(stats).build() : node.build());
    }

    this._watcher
      .on("add", next.bind(this, this._add))
      .on("addDir", next.bind(this, this._add))
      .on("change", next.bind(this, this._update))
      .on("unlink", next.bind(this, this._remove))
      .on("unlinkDir", next.bind(this, this._remove));

    return new Promise<void>((resolve) =>
      this._watcher?.on("ready", () => resolve()),
    );
  }

  /**
   * Closes the active watcher. Existing subscriptions can receive events
   * again after restarting.
   *
   * @returns
   *        A promise that resolves when the watcher is closed.
   */
  public async stop() {
    await this._watcher?.close();
    delete this._watcher;
  }

  /** {@inheritDoc IZFileWatch.add} */
  public add() {
    return this._add.asObservable();
  }

  /** {@inheritDoc IZFileWatch.update} */
  public update() {
    return this._update.asObservable();
  }

  /** {@inheritDoc IZFileWatch.remove} */
  public remove() {
    return this._remove.asObservable();
  }
}
