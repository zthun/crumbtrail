# File System

Search for files and directories with globs, inspect their metadata, or locate a
path by checking ancestor directories. Use the service interface to substitute a
test implementation and the builder to construct metadata fixtures.

`search()` returns nodes with absolute paths. Set `stat: false` to skip loading
timestamps and sizes. `walk()` returns the first absolute path that passes the
access check, or `null` when the search reaches its stop directory.

## Exports

| Export                                                   | Kind      | Description                                                                           |
| -------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------- |
| [`IZFileSystemNode`](./file-system-node.mts)             | Interface | Describes a path, its type, and available metadata.                                   |
| [`ZFileSystemNodeType`](./file-system-node.mts)          | Enum      | Identifies a file or folder.                                                          |
| [`ZFileSystemNodeBuilder`](./file-system-node.mts)       | Class     | Builds metadata nodes from paths and optional Node.js file stats.                     |
| [`IZFileSystemSearchOptions`](./file-system-service.mts) | Interface | Configures the directory and metadata for a glob search.                              |
| [`IZFileSystemWalkOptions`](./file-system-service.mts)   | Interface | Configures the start directory, stop directory, and access mode for an upward search. |
| [`IZFileSystemService`](./file-system-service.mts)       | Interface | Defines the metadata lookup, glob search, and upward search APIs.                     |
| [`ZFileSystemService`](./file-system-service.mts)        | Class     | Implements searches and access checks against the local file system.                  |
