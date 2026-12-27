# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [3.0.10](https://github.com/zthun/crumbtrail/compare/v3.0.9...v3.0.10) (2026-12-27)

### Bug Fixes

- publish correct version on docker publish ([1a9e46b](https://github.com/zthun/crumbtrail/commit/1a9e46b52c32613165c58ecb16817599b9993912))

## [3.0.9](https://github.com/zthun/crumbtrail/compare/v3.0.8...v3.0.9) (2026-12-27)

**Note:** Version bump only for package @zthun/crumbtrail-cli

## [3.0.8](https://github.com/zthun/crumbtrail/compare/v3.0.7...v3.0.8) (2026-12-25)

**Note:** Version bump only for package @zthun/crumbtrail-cli

## [3.0.7](https://github.com/zthun/crumbtrail/compare/v3.0.6...v3.0.7) (2026-12-23)

**Note:** Version bump only for package @zthun/crumbtrail-cli

## [3.0.6](https://github.com/zthun/crumbtrail/compare/v3.0.5...v3.0.6) (2026-12-16)

**Note:** Version bump only for package @zthun/crumbtrail-cli

## [3.0.5](https://github.com/zthun/crumbtrail/compare/v3.0.4...v3.0.5) (2026-11-29)

**Note:** Version bump only for package @zthun/crumbtrail-cli

## [3.0.4](https://github.com/zthun/crumbtrail/compare/v3.0.3...v3.0.4) (2026-10-14)

**Note:** Version bump only for package @zthun/crumbtrail-cli

## [3.0.2](https://github.com/zthun/crumbtrail/compare/v3.0.1...v3.0.2) (2026-10-01)

**Note:** Version bump only for package @zthun/crumbtrail-cli

## [3.0.1](https://github.com/zthun/crumbtrail/compare/v3.0.0...v3.0.1) (2026-08-25)

### Bug Fixes

- crumbtrail cli should now properly externalize dependencies ([b7874c8](https://github.com/zthun/crumbtrail/commit/b7874c8185b0d23f1e4bf675439ea3dd8d483156))

# [3.0.0](https://github.com/zthun/crumbtrail/compare/v2.4.12...v3.0.0) (2026-08-25)

### Code Refactoring

- cli only ([e84043d](https://github.com/zthun/crumbtrail/commit/e84043d2bcaca2a7508fbeac09c9377118c59616))
- move internals ([06926cb](https://github.com/zthun/crumbtrail/commit/06926cb6fe97e487582176ec64067eb4a6e17ef1))

### BREAKING CHANGES

- Crumbtrail cli no longer exports its internal api
- crumbtrail-cli's nudge and watch jobs have been moved down to crumbtrail-fs

## [2.4.12](https://github.com/zthun/crumbtrail/compare/v2.4.11...v2.4.12) (2026-08-10)

**Note:** Version bump only for package @zthun/crumbtrail-cli

## [2.4.11](https://github.com/zthun/crumbtrail/compare/v2.4.10...v2.4.11) (2026-05-26)

**Note:** Version bump only for package @zthun/crumbtrail-cli

## [2.4.10](https://github.com/zthun/crumbtrail/compare/v2.4.9...v2.4.10) (2026-04-26)

**Note:** Version bump only for package @zthun/crumbtrail-cli

## [2.4.9](https://github.com/zthun/crumbtrail/compare/v2.4.8...v2.4.9) (2026-04-01)

**Note:** Version bump only for package @zthun/crumbtrail-cli

## <small>2.4.8 (2026-02-07)</small>

**Note:** Version bump only for package @zthun/crumbtrail-cli

## <small>2.4.7 (2026-02-07)</small>

- fix: cli node directive ([ea3887f](https://github.com/zthun/crumbtrail/commit/ea3887f))

## <small>2.4.6 (2026-02-07)</small>

- docs: app name ([6e41245](https://github.com/zthun/crumbtrail/commit/6e41245))
- refactor: add logging for file events ([866204e](https://github.com/zthun/crumbtrail/commit/866204e))
- refactor: add logging for nudging ([076ce64](https://github.com/zthun/crumbtrail/commit/076ce64))
- refactor: invoking run twice should return the promise that's already running ([684881d](https://github.com/zthun/crumbtrail/commit/684881d))
- refactor: migrate nudge to crumbtrail cli ([ce7fdbc](https://github.com/zthun/crumbtrail/commit/ce7fdbc))
- refactor: move tsx to crumbtrail-cli ([76c4260](https://github.com/zthun/crumbtrail/commit/76c4260))
- refactor: rename app back to crumbtrail cli and use commander ([372ccac](https://github.com/zthun/crumbtrail/commit/372ccac))
- refactor: rename to crumbtrail watch ([80f8056](https://github.com/zthun/crumbtrail/commit/80f8056))
- refactor: shut the logger up if wanted ([a6178b6](https://github.com/zthun/crumbtrail/commit/a6178b6))
- refactor: start glob pattern default at [] ([40633b5](https://github.com/zthun/crumbtrail/commit/40633b5))
- refactor: use text, Node over file (to include folders as well) ([6af11e1](https://github.com/zthun/crumbtrail/commit/6af11e1))
- test: try with empty array for glob listing ([6aaa99f](https://github.com/zthun/crumbtrail/commit/6aaa99f))
- build: add binary launch information ([3263266](https://github.com/zthun/crumbtrail/commit/3263266))
- build: dependencies ([9017cf8](https://github.com/zthun/crumbtrail/commit/9017cf8))
- feat: crumbtrail-cli adds a command line tool for testing crumbtrail watches ([c4520e5](https://github.com/zthun/crumbtrail/commit/c4520e5))
