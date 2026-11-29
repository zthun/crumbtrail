# File Watch

Observe changes to a file or directory through RxJS. Directory targets are
watched recursively. Subscribe to `add()`, `update()`, or `remove()`, then await
`start()` for watcher readiness. Existing entries are skipped during the initial
scan. When finished, await `stop()` and unsubscribe.

## Exports

| Export                            | Kind      | Description                                                                            |
| --------------------------------- | --------- | -------------------------------------------------------------------------------------- |
| [`IZFileWatch`](./file-watch.mts) | Interface | Defines the watcher lifecycle and change observables.                                  |
| [`ZFileWatch`](./file-watch.mts)  | Class     | Polls a file or directory using Chokidar and emits change events as file system nodes. |
