import type { Stats } from "node:fs";
import { basename, dirname, extname } from "node:path";

import { type ZMutable } from "@zthun/helpful-fn";
import { isUndefined, omitBy } from "lodash-es";

/**
 * Identifies a file or folder in a file system result.
 */
export enum ZFileSystemNodeType {
  File = "file",
  Folder = "folder",
}

/**
 * Describes a file system path and its available metadata.
 */
export interface IZFileSystemNode {
  /**
   * The node's path. Searches and watchers supply absolute paths.
   */
  path: string;

  /**
   * The type of the node (file or folder).
   */
  type: ZFileSystemNodeType;

  /**
   * The creation timestamp, when available.
   */
  created?: string;

  /**
   * The timestamp supplied by the producer, when available.
   *
   * File system searches use access time. The builder's stats method uses
   * modification time.
   */
  updated?: string;

  /**
   * The size of the node in bytes.
   */
  size?: bigint;

  /**
   * The file or folder name with the extension.
   *
   * Calculated from the path.
   */
  readonly name: string;

  /**
   * The file extension, including its leading dot. Empty for folders and
   * files without an extension.
   */
  readonly extension: string;

  /**
   * The file name without its extension, or the folder name.
   */
  readonly title: string;

  /**
   * The parent directory path, or an empty string when the builder has no
   * parent directory to report.
   */
  readonly parent: string;
}

/**
 * Builds file or folder metadata, including fixtures for tests.
 *
 * Starts with a folder at `/` and derives the name, extension, title, and
 * parent when you set the path or type.
 */
export class ZFileSystemNodeBuilder {
  private _node: ZMutable<IZFileSystemNode> = {
    path: "/",
    type: ZFileSystemNodeType.Folder,
    extension: "",
    name: "",
    parent: "",
    title: "",
  };

  /**
   * Sets the creation timestamp.
   *
   * @param at -
   *        A date to serialize with `Date.toJSON()`, a string to store as given,
   *        or `undefined` to clear the timestamp.
   * @returns
   *        This builder.
   */
  public created(at?: Date | string) {
    this._node.created = at instanceof Date ? at.toJSON() : at;

    return this;
  }

  /**
   * Sets the update timestamp.
   *
   * @param at -
   *        A date to serialize with `Date.toJSON()`, a string to store as given,
   *        or `undefined` to clear the timestamp.
   * @returns
   *        This builder.
   */
  public updated(at?: Date | string) {
    this._node.updated = at instanceof Date ? at.toJSON() : at;

    return this;
  }

  /**
   * Sets the node's size in bytes.
   *
   * @param bytes -
   *        A bigint or integer number, or `undefined` to clear the size.
   * @returns
   *        This builder.
   * @throws
   *        A `RangeError` if a number cannot be converted to a bigint.
   */
  public size(bytes: bigint | number | undefined) {
    this._node.size = typeof bytes == "number" ? BigInt(bytes) : bytes;

    return this;
  }

  /**
   * Sets the path and recomputes the fields derived from it.
   *
   * @param path -
   *        The path to store as given.
   * @returns
   *        This builder.
   */
  public path(path: string) {
    this._node.path = path;

    return this.decorate();
  }

  /**
   * Sets the type and recomputes the fields derived from the path.
   *
   * @param type -
   *        The file or folder type.
   * @returns
   *        This builder.
   */
  public type(type: ZFileSystemNodeType) {
    this._node.type = type;

    return this.decorate();
  }

  /**
   * Sets the type to file and returns this builder.
   */
  public file = this.type.bind(this, ZFileSystemNodeType.File);

  /**
   * Sets the type to folder and returns this builder.
   */
  public folder = this.type.bind(this, ZFileSystemNodeType.Folder);

  /**
   * Sets the size, creation time, modification time, and type from Node.js
   * file system stats.
   *
   * @param s -
   *        The stats to copy. Entries where `isFile()` returns false are
   *        represented as folders.
   * @returns
   *        This builder.
   */
  public stats(s: Stats) {
    const builder = this.size(s.size).created(s.birthtime).updated(s.mtime);

    return s.isFile() ? builder.file() : builder.folder();
  }

  /**
   * Builds a snapshot of the current metadata.
   *
   * @returns
   *        An independent node object with undefined properties omitted.
   */
  public build() {
    const clone = structuredClone(this._node);

    return omitBy(clone, isUndefined) as IZFileSystemNode;
  }

  private decorate() {
    const { path, type } = this._node;

    this._node.name = basename(path);
    this._node.extension = "";
    this._node.title = this._node.name;
    this._node.parent = dirname(path);

    if (type === ZFileSystemNodeType.File) {
      const extension = extname(path);
      this._node.extension = extension;
      this._node.title = basename(path, extension);
    }

    if (!path || path === "/" || this._node.parent === ".") {
      this._node.parent = "";
    }

    return this;
  }
}
