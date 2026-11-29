# Crumbtrail

Crumbtrail provides file system utilities for Node.js. Use it to search for
paths, read and write files, track directory changes, and debug file watching in
containers. Its interfaces let you substitute file system dependencies in unit
tests, including in NestJS applications.

## Packages

| Package                                                      | Description                                                                                     |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| [@zthun/crumbtrail-fs](packages/crumbtrail-fs/README.md)     | File system searches, file watchers, a file repository, and file and folder read/write helpers. |
| [@zthun/crumbtrail-cli](packages/crumbtrail-cli/README.md)   | Command-line utilities for watching directory changes and refreshing directory listings.        |
| [@zthun/crumbtrail-nest](packages/crumbtrail-nest/README.md) | A NestJS module and injection token for the file system service.                                |

## Development

Use Node.js 24.13.0 or later with Yarn 4. Install dependencies with
`yarn install --immutable`, then run any of the workspace checks.

| Command      | Purpose                                          |
| ------------ | ------------------------------------------------ |
| `yarn lint`  | Run ESLint.                                      |
| `yarn check` | Type-check the workspace without emitting files. |
| `yarn test`  | Run Vitest with coverage.                        |
| `yarn build` | Build all packages.                              |

## License

Licensed under the [MIT License](./LICENSE).
