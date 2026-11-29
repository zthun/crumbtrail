import type { OpenMode, PathLike } from "node:fs";

/**
 * Options for reading from a stream.
 */
export interface IZStreamReadOptions {
  /**
   * A signal that can cancel the underlying read.
   */
  signal?: AbortSignal;

  /**
   * The Node.js file open flag. Defaults to `"r"`.
   */
  flag?: OpenMode;
}

/**
 * An object that reads buffered contents from a file system path.
 */
export interface IZStreamRead {
  /**
   * Reads from the given path.
   *
   * @param path -
   *        The path to read from.
   * @param options -
   *        Options for the read.
   *
   * @returns
   *        A promise that resolves to the buffered data.
   * @throws
   *        The promise rejects if the path cannot be read.
   */
  read(path: PathLike, options?: IZStreamReadOptions): Promise<Buffer>;
}
