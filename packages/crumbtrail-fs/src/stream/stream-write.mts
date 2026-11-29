import type { PathLike } from "node:fs";

/**
 * Options for the write operation.
 */
export interface IZStreamWriteOptions {
  /**
   * The data buffer to write to a file. Omit it to create an empty file or
   * truncate an existing file. Directory creation ignores this option.
   */
  buffer?: Buffer;
}

/**
 * An object that writes a file or creates a directory.
 */
export interface IZStreamWrite {
  /**
   * Writes to a given path.
   *
   * @param path -
   *        The path to write to. Missing parent directories are created.
   * @param options -
   *        The options for the write.
   *
   * @returns
   *        A promise that resolves to the number of bytes written, or zero
   *        for an empty file or a directory.
   * @throws
   *        The promise rejects if the path cannot be written.
   */
  write(path: PathLike, options?: IZStreamWriteOptions): Promise<number>;
}
