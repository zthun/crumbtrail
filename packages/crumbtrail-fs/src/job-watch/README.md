# Watch Job

Log additions, removals, and file changes under a directory. Pass a logger to
the job and supply relative glob patterns to `run({ globs })` to filter logged
events. The job backs the CLI's `watch` command.

After calling `run()`, await `ready()` before making changes you want to
observe. Call `kill()` to stop watching and resolve the run with exit code zero.

## Exports

| Export                                           | Kind      | Description                                        |
| ------------------------------------------------ | --------- | -------------------------------------------------- |
| [`IZCrumbtrailJobWatchOptions`](./job-watch.mts) | Interface | Configures the watch directory and glob filters.   |
| [`ZCrumbtrailJobWatch`](./job-watch.mts)         | Class     | Runs a directory watcher and logs matching events. |
