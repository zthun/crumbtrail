import type { PathLike } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Converts a Node.js file system path to an absolute native path string.
 *
 * @param path -
 *        A path string, a buffer containing a UTF-8 path, or a file URL.
 *        Relative strings and buffer paths resolve from the current working
 *        directory.
 * @returns
 *        The absolute path.
 * @throws
 *        If a URL cannot be converted to a native file path.
 */
export function resolvePathLike(path: PathLike): string {
  if (typeof path === "string") {
    return resolve(path);
  }

  if (path instanceof URL) {
    return fileURLToPath(path);
  }

  return resolve(path.toString());
}
