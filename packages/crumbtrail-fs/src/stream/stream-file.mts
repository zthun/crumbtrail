import type { PathLike, Stats } from "node:fs";
import { readFile, stat, writeFile } from "node:fs/promises";

import { dirname } from "path";

import { resolvePathLike } from "../resolve-path-like/resolve-path-like.js";
import { ZStreamFolder } from "./stream-folder.mjs";
import type { IZStreamRead, IZStreamReadOptions } from "./stream-read.mjs";
import type { IZStreamWrite, IZStreamWriteOptions } from "./stream-write.mjs";

/**
 * Configures the in-memory cache for file reads.
 */
export interface IZStreamFileOptions {
  /**
   * Bounds the number and size of cached buffers. Raising either limit can
   * increase memory usage.
   */
  cache?: {
    /**
     * The largest file size eligible for caching. Defaults to 102,400 bytes
     * (100 KiB).
     */
    fileSize?: bigint;
    /**
     * The maximum number of cached files. Defaults to 1,000. Set to zero
     * to disable caching. The least recently read entry is evicted first.
     */
    maxFiles?: number;
  };
}

/**
 * Reads and writes whole files as buffers.
 *
 * Each instance caches small files by absolute path and checks their
 * modification times before reusing a buffer. Writing through the instance
 * invalidates its entry for that path.
 */
export class ZStreamFile implements IZStreamWrite, IZStreamRead {
  private static readonly FileSizeDefault = 102400; // One Hundred KibiBytes
  private static readonly MaxFilesDefault = 1000;

  private _cache = new Map<string, { stats: Stats; buffer: Promise<Buffer> }>();

  /**
   * Initializes a new instance of this object.
   *
   * @param options -
   *        The cache settings for this instance.
   */
  public constructor(public readonly options: IZStreamFileOptions = {}) {}

  /**
   * Reads the entire file, reusing its cached buffer if the modification
   * time has not advanced.
   *
   * @param path -
   *        A path string, path buffer, or file URL.
   * @param options -
   *        The abort signal and open flag passed to Node.js on a cache miss.
   * @returns
   *        A promise that resolves to the file contents.
   * @throws
   *        The promise rejects if the path cannot be resolved or read, or
   *        if the underlying file read is aborted.
   */
  public async read(
    path: PathLike,
    options?: IZStreamReadOptions,
  ): Promise<Buffer> {
    const _path = resolvePathLike(path);

    const stats = await stat(_path);
    const cached = this._cache.get(_path);

    const buffer =
      cached && cached.stats.mtimeMs >= stats.mtimeMs
        ? cached.buffer
        : readFile(_path, options);

    return this._addToCache(_path, { stats, buffer });
  }

  /**
   * Creates missing parent directories and writes a buffer to the file,
   * replacing any existing contents.
   *
   * @param path -
   *        A path string, path buffer, or file URL.
   * @param options -
   *        The buffer to write. Defaults to an empty buffer.
   * @returns
   *        A promise that resolves to the number of bytes written.
   * @throws
   *        The promise rejects if the path cannot be resolved, its parent
   *        directories cannot be created, or the file cannot be written.
   */
  public async write(
    path: PathLike,
    { buffer = Buffer.from("") }: IZStreamWriteOptions = {},
  ): Promise<number> {
    const _path = resolvePathLike(path);
    const directory = dirname(_path);

    await new ZStreamFolder().write(directory);
    await writeFile(_path, buffer, { flush: true });

    // If this file specifically was cached earlier,
    // we can just remove it now so we make room for
    // another file.  Consumers can just read the
    // file again to recache it.
    this._cache.delete(_path);

    return buffer.length;
  }

  private _addToCache(
    path: string,
    item: { stats: Stats; buffer: Promise<Buffer> },
  ) {
    const { cache = {} } = this.options;
    const {
      fileSize = ZStreamFile.FileSizeDefault,
      maxFiles = ZStreamFile.MaxFilesDefault,
    } = cache;

    if (item.stats.size > fileSize) {
      // In this case, the file size is too big to cache in memory,
      // so we're bowing out here.
      return item.buffer;
    }

    // We will remove this path from the cache first since
    // we want it to be the most recent file (at the end)
    // of the key list.  The removal does nothing if the
    // file was not cached.
    this._cache.delete(path);
    this._cache.set(path, item);

    if (this._cache.size > maxFiles) {
      // Retrieving the keys from a javascript map is order
      // by the time in which the keys are created.  So
      // we are going to remove the first key which is the
      // oldest.
      const itr = this._cache.keys();
      this._cache.delete(itr.next().value);
    }

    return item.buffer;
  }
}
