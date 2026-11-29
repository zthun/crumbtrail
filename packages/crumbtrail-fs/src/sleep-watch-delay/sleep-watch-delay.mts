import { sleep } from "@zthun/helpful-fn";

/**
 * The default wait of 1,500 milliseconds used by the watch delay helper
 * and the directory refresh job.
 */
export const ZWatchDelay = 1500;

/**
 * Waits for {@link ZWatchDelay} milliseconds.
 *
 * Use this in file watcher tests to give the polling watcher time to
 * observe a change.
 *
 * @returns
 *        A promise that resolves after the delay.
 */
export function sleepWatchDelay() {
  return sleep(ZWatchDelay);
}
