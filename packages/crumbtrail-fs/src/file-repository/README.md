# File Repository

Keep a queryable index of matching files under a directory, such as project
assets or configuration files. Initialize the repository with a root and
optional relative globs. Queries wait for the initial scan, and the watcher
updates the index as files change. Call `reset()` to stop watching and clear it.

Use `get()` for an absolute path, `count()` for the total before pagination, and
`retrieve()` to query a page of file metadata.

## Exports

| Export                                      | Kind      | Description                                                          |
| ------------------------------------------- | --------- | -------------------------------------------------------------------- |
| [`IZFileRepository`](./file-repository.mts) | Interface | Defines file lookup and data source queries.                         |
| [`ZFileRepository`](./file-repository.mts)  | Class     | Indexes matching files and tracks additions, changes, and deletions. |
