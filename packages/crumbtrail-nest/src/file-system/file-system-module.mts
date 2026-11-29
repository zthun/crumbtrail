import { Module } from "@nestjs/common";
import { ZFileSystemService } from "@zthun/crumbtrail-fs";

import { ZFileSystemToken } from "./file-system-service.mjs";

/**
 * Registers the Node.js file system service under its class and
 * {@link ZFileSystemToken}.
 */
@Module({
  providers: [
    { provide: ZFileSystemToken, useClass: ZFileSystemService },
    ZFileSystemService,
  ],
  exports: [ZFileSystemToken, ZFileSystemService],
})
export class ZFileSystemModule {}
