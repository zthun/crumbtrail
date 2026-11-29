/**
 * The NestJS injection token for the file system service.
 *
 * Inject this token with the `IZFileSystemService` interface from
 * `@zthun/crumbtrail-fs`.
 */
export const ZFileSystemToken = Symbol("crumbtrail-file-system-service");
