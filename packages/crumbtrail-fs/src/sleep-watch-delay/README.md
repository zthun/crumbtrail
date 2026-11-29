# Watch Delay

Pause for 1,500 milliseconds to give a polling watcher time to observe an I/O
change in tests. To wait for a specific event, filter the watcher's observable
and use RxJS `firstValueFrom()`.

## Exports

| Export                                       | Kind     | Description                                                          |
| -------------------------------------------- | -------- | -------------------------------------------------------------------- |
| [`ZWatchDelay`](./sleep-watch-delay.mts)     | Constant | The default wait in milliseconds for the sleep helper and nudge job. |
| [`sleepWatchDelay`](./sleep-watch-delay.mts) | Function | Resolves after the default wait.                                     |
