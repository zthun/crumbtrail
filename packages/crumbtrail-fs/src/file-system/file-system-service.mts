import { access } from "node:fs/promises";
import { dirname, isAbsolute, resolve } from "node:path";
import { cwd } from "node:process";

import { glob } from "glob";

import type { IZFileSystemNode } from "./file-system-node.mjs";
import { ZFileSystemNodeBuilder } from "./file-system-node.mjs";

/**
 * Controls where a glob search runs and which metadata it loads.
 */
export interface IZFileSystemSearchOptions {
  /**
   * The directory to search in. Defaults to the current working directory.
   */
  cwd?: string;

  /**
   * Whether to load timestamps and file sizes. Defaults to true.
   */
  stat?: boolean;
}

/**
 * Controls where an upward search starts, where it stops, and what access it
 * checks.
 */
export interface IZFileSystemWalkOptions {
  /**
   * The starting directory. Defaults to the current working directory.
   */
  start?: string;

  /**
   * The last directory to check. Use an absolute ancestor of `start`.
   * Defaults to `/`.
   */
  stop?: string;

  /**
   * The access mode passed to Node.js `fs.access()`. The default checks
   * existence.
   */
  mode?: number;
}

/**
 * Looks up file system metadata and locates files and folders.
 */
export interface IZFileSystemService {
  /**
   * Looks up the first result for a path with metadata loaded.
   *
   * @param path -
   *        The path to look up. It is interpreted as a glob pattern.
   *
   * @returns
   *        A promise that resolves to the first matching node. The Node.js
   *        implementation resolves to `undefined` when there is no match,
   *        although the declared type is `IZFileSystemNode`.
   */
  info(path: string): Promise<IZFileSystemNode>;

  /**
   * Finds files and folders that match glob patterns.
   *
   * @param pattern -
   *        A glob pattern or an array of glob patterns.
   * @param options -
   *        The starting directory and whether to load metadata.
   *
   * @returns
   *        A promise that resolves to matching nodes with absolute paths,
   *        or an empty array when there are no matches.
   */
  search(
    pattern: string | string[],
    options?: IZFileSystemSearchOptions,
  ): Promise<IZFileSystemNode[]>;

  /**
   * Checks for a path in the starting directory and then in each ancestor
   * through the stop directory.
   *
   * @param search -
   *        The relative file or folder path to check at each level. An
   *        absolute path is checked directly.
   * @param options -
   *        The starting directory, stop directory, and access mode.
   *
   * @returns
   *        A promise that resolves to the first absolute path that passes
   *        the access check, or `null` if none does.
   *
   * @example
   *
   * ```ts
   * import { resolve } from "node:path";
   * import { ZFileSystemService } from "@zthun/crumbtrail-fs";
   *
   * const service = new ZFileSystemService();
   * const vscode = await service.walk(".vscode");
   *
   * const start = import.meta.dirname;
   * const config = await service.walk(".config", { start });
   *
   * const stop = resolve(start, "../..");
   * const file = await service.walk("path/to/file.json", { start, stop });
   * ```
   */
  walk(
    search: string,
    options?: IZFileSystemWalkOptions,
  ): Promise<string | null>;
}

/**
 * Searches the local file system using glob patterns and Node.js access checks.
 */
export class ZFileSystemService implements IZFileSystemService {
  /** {@inheritDoc IZFileSystemService.info} */
  public async info(path: string): Promise<IZFileSystemNode> {
    const [file] = await this.search(path);
    return file;
  }

  /** {@inheritDoc IZFileSystemService.search} */
  public async search(
    pattern: string | string[],
    options?: IZFileSystemSearchOptions,
  ): Promise<IZFileSystemNode[]> {
    const paths = await glob(pattern, {
      stat: true,
      ...options,
      withFileTypes: true,
    });

    return paths.map((path) => {
      let info = new ZFileSystemNodeBuilder()
        .path(path.fullpath())
        .created(path.birthtime)
        .updated(path.atime)
        .size(path.size);

      // Note that for folders, node will return the size of the underlying OS metadata,
      // hence, why we remove the size on the folder here.
      info = path.isFile() ? info.file() : info.folder().size(undefined);

      return info.build();
    });
  }

  /** {@inheritDoc IZFileSystemService.walk} */
  public async walk(search: string, options?: IZFileSystemWalkOptions) {
    const start = options?.start || cwd();
    const stop = options?.stop || "/";
    const mode = options?.mode;

    const _test = async (path: string) => {
      try {
        await access(path, mode);
        return true;
      } catch {
        return false;
      }
    };

    if (isAbsolute(search)) {
      return (await _test(search)) ? search : null;
    }

    let dir = start;
    do {
      const path = resolve(dir, search);
      const exists = await _test(path);

      if (exists) {
        return path;
      }

      dir = dir === stop ? "" : dirname(dir);
    } while (dir.length);

    return null;
  }
}
