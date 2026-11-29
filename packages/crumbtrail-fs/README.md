# @zthun/crumbtrail-fs

File system utilities for Node.js, with interfaces that make dependencies easier
to mock in unit tests.

## Features

| Feature                                              | Description                                                                                           |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [File System](./src/file-system/README.md)           | Search with globs, look up metadata, find paths in ancestor directories, and build metadata fixtures. |
| [File Watch](./src/file-watch/README.md)             | Observe additions, updates, and removals through RxJS.                                                |
| [File Repository](./src/file-repository/README.md)   | Query an index of files that updates as the directory changes.                                        |
| [File and Directory Streams](./src/stream/README.md) | Read and write file buffers, cache reads, and create directories.                                     |
| [Path Resolution](./src/resolve-path-like/README.md) | Resolve strings, buffers, and file URLs to absolute paths.                                            |
| [Watch Delay](./src/sleep-watch-delay/README.md)     | Wait for polling-based watcher events in tests.                                                       |
| [Watch Job](./src/job-watch/README.md)               | Log file system changes that match glob patterns.                                                     |
| [Nudge Job](./src/job-nudge/README.md)               | Repeatedly refresh directory listings to help surface changes in container mounts.                    |

## Installation

Use Node.js 22.22.0 or later to meet the requirement of the Chokidar dependency.
The package itself declares Node.js 22.16.0 or later.

```sh
npm install @zthun/crumbtrail-fs
```

```sh
yarn add @zthun/crumbtrail-fs
```

## Usage

Use glob patterns to find files and folders. Use `walk()` to check the current
directory and its ancestors for a path.

```ts
import { ZFileSystemService } from "@zthun/crumbtrail-fs";

const fileSystem = new ZFileSystemService();
const sources = await fileSystem.search("**/*.ts", { cwd: "./src" });
const packagePath = await fileSystem.walk("package.json");
```

`search()` returns file system nodes with absolute paths. `walk()` returns the
first matching absolute path, or `null` if no match exists.

Read and write file contents as buffers.

```ts
import { ZStreamFile } from "@zthun/crumbtrail-fs";

const files = new ZStreamFile();
await files.write("./output/message.txt", { buffer: Buffer.from("Hello!\n") });
const contents = await files.read("./output/message.txt");
console.log(contents.toString("utf8"));
```

To watch changes, create a `ZFileWatch`, subscribe to its `add()`, `update()`,
or `remove()` observables, and await `start()`. Existing files do not generate
initial events. Call `stop()` and unsubscribe when you are finished. For a
`ZFileRepository`, call `initialize(path, globs)` to scan and watch files, then
call `reset()` when you are finished.
