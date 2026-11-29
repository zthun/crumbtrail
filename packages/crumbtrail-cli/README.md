# @zthun/crumbtrail-cli

Crumbtrail CLI provides command-line utilities for debugging file system
changes. It can watch a directory and log additions, removals, and updates, or
repeatedly refresh directory listings to help file changes become visible in
container-mounted directories.

## Installation

Requires Node.js 24.13.0 or later.

```sh
npm install -g @zthun/crumbtrail-cli
```

## Usage

### Watch a directory

`watch` is the default command. It logs additions, file changes, and removals
after the initial scan. Press Ctrl+C to stop watching.

```sh
crumbtrail-cli
crumbtrail-cli watch --directory /path/to/directory
```

| Option                  | Description                                                                    | Default                   |
| ----------------------- | ------------------------------------------------------------------------------ | ------------------------- |
| `-d, --directory <dir>` | Directory to watch.                                                            | Current working directory |
| `-g, --glob <pattern>`  | Repeatable glob option. The CLI currently accepts it but ignores the patterns. | `[]`                      |

To filter logged events programmatically, pass `globs` to the
[watch job](../crumbtrail-fs/src/job-watch/README.md).

### Refresh directory listings

The `nudge` command repeatedly reads the target directory's parent directory.
This can help file changes become visible in Docker mounts on non-Linux hosts.

```sh
crumbtrail-cli nudge --directory /path/to/directory
crumbtrail-cli nudge --directory /path/to/directory --recursive --every 2000 --silent
```

| Option                   | Description                                | Default                   |
| ------------------------ | ------------------------------------------ | ------------------------- |
| `-d, --directory <path>` | Directory to refresh.                      | Current working directory |
| `--recursive`            | Also scan subdirectories.                  | Disabled                  |
| `-e, --every <ms>`       | Delay after each refresh, in milliseconds. | `1500`                    |
| `--silent`               | Suppress log output.                       | Disabled                  |

Press Ctrl+C to stop nudging. Recursive scans can increase CPU usage in large
directory trees.

Use `-h` or `--help` to list commands and options. For help with a specific
command, run `crumbtrail-cli help watch` or `crumbtrail-cli nudge --help`.
