import type { PathLike } from "fs";
import { mkdir } from "fs/promises";

import type { IZStreamWrite } from "./stream-write.mjs";

/**
 * Creates directories and any missing parents.
 */
export class ZStreamFolder implements IZStreamWrite {
  /**
   * Creates the directory and succeeds if it already exists.
   *
   * @param path -
   *        The directory to create.
   * @returns
   *        A promise that resolves to zero once the directory exists.
   * @throws
   *        The promise rejects if the directory cannot be created, such as
   *        when a file exists at the target path.
   */
  public async write(path: PathLike): Promise<number> {
    await mkdir(path, { recursive: true });

    return 0;
  }
}
