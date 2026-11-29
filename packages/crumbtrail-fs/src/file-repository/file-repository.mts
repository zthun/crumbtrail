import { resolve, sep } from "node:path";

import { firstDefined, sleep } from "@zthun/helpful-fn";
import type { IZDataRequest, IZDataSource } from "@zthun/helpful-query";
import { ZDataSourceStatic } from "@zthun/helpful-query";
import { find, findIndex, flatten, trimEnd, uniqBy } from "lodash-es";
import { minimatch } from "minimatch";
import type { Subscription } from "rxjs";

import {
  type IZFileSystemNode,
  ZFileSystemNodeType,
} from "../file-system/file-system-node.mjs";
import {
  type IZFileSystemService,
  ZFileSystemService,
} from "../file-system/file-system-service.mjs";
import { type IZFileWatch, ZFileWatch } from "../file-watch/file-watch.mjs";

/**
 * A queryable collection of file metadata indexed by absolute path.
 */
export interface IZFileRepository extends IZDataSource<IZFileSystemNode> {
  /**
   * Retrieves a single file from the repository.
   *
   * @param path -
   *        The fully qualified path to the file.
   *
   * @returns
   *        A promise that resolves to the file node, or `null` if the path
   *        is absent from the repository.
   */
  get(path: string): Promise<IZFileSystemNode | null>;
}

/**
 * Indexes matching files under a directory and updates the index as files
 * change.
 *
 * Call {@link ZFileRepository.initialize} before querying and
 * {@link ZFileRepository.reset} to stop watching and clear the index.
 */
export class ZFileRepository implements IZFileRepository {
  private _service: IZFileSystemService = new ZFileSystemService();
  private _watcher: IZFileWatch | undefined;
  private _nodes: Promise<ZDataSourceStatic<IZFileSystemNode>> =
    Promise.resolve(new ZDataSourceStatic<IZFileSystemNode>([]));
  private _globs: string[] = ["**"];
  private _path: string = "";
  private _add: Subscription | undefined;
  private _remove: Subscription | undefined;
  private _update: Subscription | undefined;

  /**
   * The configured watch path, or an empty string before initialization or
   * after reset.
   */
  public get path() {
    return this._path;
  }

  /**
   * A copy of the configured glob patterns.
   */
  public get globs() {
    return this._globs.slice();
  }

  /**
   * Resets the repository, starts a background scan, and starts watching the
   * new root.
   *
   * Queries wait for the background scan to finish.
   *
   * @param path -
   *        The root directory to scan and watch.
   * @param globs -
   *        Glob patterns relative to the root. Defaults to `["**"]`.
   *        An empty array indexes no files.
   * @returns
   *        A promise that resolves when the watcher is ready.
   */
  public async initialize(path: string, globs: string[] = ["**"]) {
    await this.reset();

    this._path = path;
    this._globs = globs;

    // Queries await the initial scan through _nodes. Initialization awaits
    // watcher readiness.
    const matches = globs.map((g) =>
      this._service.search(g, {
        cwd: path,
        stat: true,
      }),
    );

    this._nodes = Promise.all(matches)
      .then((nodes) => {
        const flat = flatten(nodes);
        const uniq = uniqBy(flat, (n) => n.path);
        return uniq.filter((n) => n.type === ZFileSystemNodeType.File);
      })
      .then((files) => {
        return new ZDataSourceStatic(files);
      });

    this._watcher = new ZFileWatch(path);

    this._add = this._watcher.add().subscribe((node: IZFileSystemNode) => {
      void (async () => {
        if (
          node.type === ZFileSystemNodeType.File &&
          this._globs.some((g) => minimatch(node.path, resolve(this._path, g)))
        ) {
          const nodes = await this._nodes;
          this._nodes = nodes.insert(node);
        }
      })();
    });

    this._remove = this._watcher
      .remove()
      .subscribe((node: IZFileSystemNode) => {
        void (async () => {
          let nodes = await this._nodes;
          const path = trimEnd(node.path, sep);

          // It's possible that the node given was a folder.  If that happens,
          // we need to remove all files that start with the given path.
          // If the node does point to a file, then there is no possibility that
          // more than 1 item would be removed.

          const next = async () =>
            findIndex(await nodes.items(), (n) => {
              return (
                n.path === path ||
                (n.path.startsWith(path) &&
                  n.path.substring(path.length).charAt(0) === sep)
              );
            });

          for (let index = await next(); index >= 0; index = await next()) {
            nodes = await nodes.removeAt(index);
          }

          this._nodes = Promise.resolve(nodes);
        })();
      });

    this._update = this._watcher
      .update()
      .subscribe((node: IZFileSystemNode) => {
        void (async () => {
          const nodes = await this._nodes;
          const index = findIndex(
            await nodes.items(),
            (n) => n.path === node.path,
          );

          // It's possible node was filtered out by the globs, or
          // it is a directory.  If so, then we won't have it in our
          // list.
          if (index >= 0) {
            const next = await nodes.removeAt(index);
            this._nodes = next.insert(node, index);
          }
        })();
      });

    // Give the background scan time to advance before starting the watcher.
    await sleep(100);

    await this._watcher?.start();
  }

  /**
   * Stops watching, clears the index, and restores the default path and globs.
   *
   * @returns
   *        A promise that resolves when the watcher is closed and the
   *        repository has been cleared.
   */
  public async reset(): Promise<void> {
    await this._watcher?.stop();

    this._add?.unsubscribe();
    this._remove?.unsubscribe();
    this._update?.unsubscribe();

    delete this._add;
    delete this._remove;
    delete this._update;
    delete this._watcher;

    this._path = "";
    this._globs = ["**"];
    this._nodes = Promise.resolve(new ZDataSourceStatic<IZFileSystemNode>([]));
  }

  /** {@inheritDoc IZFileRepository.get} */
  public async get(path: string): Promise<IZFileSystemNode | null> {
    const nodes = await this._nodes;
    const items = await nodes.items();
    const node = find(items, (f) => f.path === path);

    return firstDefined(null, node);
  }

  /**
   * Counts indexed files that match a query before pagination.
   *
   * @param request -
   *        The data request used to filter the index.
   * @returns
   *        A promise that resolves to the count.
   */
  public async count(request: IZDataRequest): Promise<number> {
    const source = await this._nodes;
    return source.count(request);
  }

  /**
   * Retrieves indexed file metadata using a data request.
   *
   * @param request -
   *        The query, including any filters, sorting, and pagination.
   * @returns
   *        A promise that resolves to the requested file nodes.
   */
  public async retrieve(request: IZDataRequest): Promise<IZFileSystemNode[]> {
    const source = await this._nodes;
    return source.retrieve(request);
  }
}
