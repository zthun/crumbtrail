# Nudge Job

Refresh directory listings in a loop to help file changes become visible in
container mounts on non-Linux hosts. Each iteration reads the target directory's
parent listing and optionally scans subdirectories. The job backs the CLI's
`nudge` command.

Call `run()` to start and `kill()` to stop. The run resolves to zero after the
last iteration and its delay finish.

## Exports

| Export                                           | Kind      | Description                                                             |
| ------------------------------------------------ | --------- | ----------------------------------------------------------------------- |
| [`IZCrumbtrailJobNudgeOptions`](./job-nudge.mts) | Interface | Configures the target directory, recursive scanning, and refresh delay. |
| [`ZCrumbtrailJobNudge`](./job-nudge.mts)         | Class     | Runs and stops repeated directory refreshes.                            |
