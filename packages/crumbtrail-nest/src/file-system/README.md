# File System Module

Import `ZFileSystemModule` into a NestJS module to provide the local file system
service. Inject `ZFileSystemToken` with the `IZFileSystemService` type from
`@zthun/crumbtrail-fs`. In NestJS tests, override the token with a test provider
to avoid accessing the local file system. The module also makes the concrete
`ZFileSystemService` class available for injection.

## Exports

| Export                                          | Kind     | Description                                                           |
| ----------------------------------------------- | -------- | --------------------------------------------------------------------- |
| [`ZFileSystemModule`](./file-system-module.mts) | Class    | Registers and exports the file system providers in NestJS.            |
| [`ZFileSystemToken`](./file-system-service.mts) | Constant | Identifies the file system service provider for dependency injection. |
