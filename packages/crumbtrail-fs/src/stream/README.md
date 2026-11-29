# File and Directory Streams

Read and write whole files as buffers or create directory trees. File writes
create missing parents and replace existing contents. To disable the file
reader's in-memory cache, construct it with `{ cache: { maxFiles: 0 } }`.

## Exports

| Export                                       | Kind      | Description                                                                          |
| -------------------------------------------- | --------- | ------------------------------------------------------------------------------------ |
| [`IZStreamFileOptions`](./stream-file.mts)   | Interface | Sets the limits for the read cache.                                                  |
| [`ZStreamFile`](./stream-file.mts)           | Class     | Reads and writes file buffers and caches eligible reads.                             |
| [`ZStreamFolder`](./stream-folder.mts)       | Class     | Creates directories recursively and succeeds if the target directory already exists. |
| [`IZStreamRead`](./stream-read.mts)          | Interface | Defines buffered reads.                                                              |
| [`IZStreamReadOptions`](./stream-read.mts)   | Interface | Supplies an abort signal or file open flag.                                          |
| [`IZStreamWrite`](./stream-write.mts)        | Interface | Defines file writes and directory creation.                                          |
| [`IZStreamWriteOptions`](./stream-write.mts) | Interface | Supplies the buffer for a file write.                                                |
