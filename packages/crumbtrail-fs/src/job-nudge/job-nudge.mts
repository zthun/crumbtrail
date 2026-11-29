import { readdir } from "node:fs/promises";
import { dirname } from "node:path";

import { firstTruthy, sleep } from "@zthun/helpful-fn";
import type { IZLogger } from "@zthun/lumberjacky-log";
import { ZLogEntryBuilder, ZLoggerContext } from "@zthun/lumberjacky-log";
import glob from "fast-glob";
import { noop } from "lodash-es";

import { ZWatchDelay } from "../sleep-watch-delay/sleep-watch-delay.mjs";

/**
 * Options for repeatedly refreshing directory listings.
 */
export interface IZCrumbtrailJobNudgeOptions {
  /**
   * The target directory. Defaults to the current working directory.
   */
  directory?: string;

  /**
   * Whether to scan subdirectories as well. Defaults to false. Recursive
   * scans can increase CPU usage in large directory trees.
   */
  recursive?: boolean;

  /**
   * The delay in milliseconds after each refresh. Omit it or pass zero
   * to use {@link ZWatchDelay}.
   */
  every?: number;
}

/**
 * Repeatedly reads the target directory's parent listing and optionally
 * scans its subdirectories.
 *
 * Refreshing listings can help file changes become visible in container
 * mounts on non-Linux hosts.
 */
export class ZCrumbtrailJobNudge {
  private _controller?: AbortController;
  private _resolve?: (val: number) => void;
  private _promise?: Promise<number>;
  private readonly _logger: IZLogger;

  /**
   * Initializes a new instance of this object.
   *
   * @param logger -
   *        The logger that receives refresh activity and warnings.
   */
  public constructor(logger: IZLogger) {
    this._logger = new ZLoggerContext("ZCrumbtrailNudge", logger);
  }

  /**
   * Requests that the current refresh loop stop.
   *
   * @returns
   *        A promise that resolves after the current iteration and its delay
   *        finish, or immediately if no loop is active.
   */
  public async kill(): Promise<void> {
    this._controller?.abort();
    delete this._controller;

    await this._promise;
    delete this._promise;
  }

  /**
   * Starts a refresh loop, stopping any previous loop on this instance.
   * Directory listing and scan failures are ignored so later iterations
   * can retry.
   *
   * @param options -
   *        The target directory, scan depth, and delay between iterations.
   * @returns
   *        A promise that resolves to zero when
   *        {@link ZCrumbtrailJobNudge.kill} stops the loop.
   */
  public async run(options: IZCrumbtrailJobNudgeOptions = {}): Promise<number> {
    await this.kill();

    const controller = new AbortController();
    this._controller = controller;

    const { promise, resolve } = Promise.withResolvers<number>();
    this._promise = promise;
    this._resolve = resolve;

    const {
      directory = process.cwd(),
      recursive,
      every = ZWatchDelay,
    } = options;

    const ms = firstTruthy(ZWatchDelay, every);

    this._logger.log(
      new ZLogEntryBuilder()
        .info()
        .message(`Starting a nudge loop every ${ms} milliseconds`)
        .build(),
    );

    if (recursive) {
      this._logger.log(
        new ZLogEntryBuilder()
          .warning()
          .message("Nudging is recursive.  Child folders will be nudged too.")
          .build(),
      );
    }

    do {
      this._logger.log(
        new ZLogEntryBuilder()
          .info()
          .message(`Nudging ${directory} to refresh`)
          .build(),
      );
      await readdir(dirname(directory)).catch(noop);

      if (recursive) {
        await glob(`${directory}/**`, { onlyDirectories: true }).catch(noop);
      }

      await sleep(ms);
    } while (!controller.signal.aborted);

    resolve(0);
    delete this._resolve;

    return this._promise;
  }
}
