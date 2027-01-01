# RepoForge dependency qualification — 1 January 2027 (UTC)

## Scope

This is the dependency repair for the 2027 website source refresh (#23) and audit follow-up (#24). It does not claim production hosting, a physical desktop session, installed-package acceptance, or a fix for any other repository.

## Dependency decisions

The previous npm audit reported 15 findings (7 low, 4 moderate, 4 high, 0 critical). The targeted manifest and registry-generated lockfile resolve the reported dependency paths without a forced audit fix, Electron downgrade, or disabled gate.

| Dependency | Previous locked | New locked | Scope |
| --- | --- | --- | --- |
| http-cache-semantics | 4.2.0 | 4.3.0 | compatible version override |
| js-yaml | 4.3.2 | 4.3.3 | v4-only override |
| parse5 | 7.3.0 and 8.0.1 | 8.1.1 | test DOM parser |
| jsdom | 26.1.0 | 27.4.0 | explicit major upgrade using parse5 8; Node 22.12+/24 supported |
| minimatch | 11.0.19 | 11.0.33 | direct dependency and existing scoped overrides |
| @isaacs/nonrecursive-glob-match | 1.1.9 | 1.1.15 | transitive via minimatch |
| glob (under @electron/asar) | 14.0.9 | 15.0.21 | scoped major override; archive round trip verified |
| tar | 8.1.10 | 8.2.4 | existing override refreshed |

No install scripts were executed in the local dependency-resolution or web/fixture test environment. Legacy deprecated packages in the packaging toolchain still emit warnings; a zero npm audit is a point-in-time result, not a guarantee of absence of vulnerabilities.

## Local verification

Clean npm install with Node 24.24.0 and npm 11.21.3; npm audit returned **0 findings at all severities**. 43 JavaScript tests (7 files), 17 Python tests, 3 cloud continuity Node tests, 17 Colab notebook cells (syntax/no saved outputs), both Vite builds and both Electron archive round trips passed. The generated standalone loading assets are checked byte-for-byte in the archive, and the landing page security policy retains exact local script order, no remote/inline scripts and the public GitHub-only connect boundary.

GitHub Actions dependencies were refreshed to official release tags with Node 24 runtime, and checkout credentials are not retained. The high-severity npm audit gate is preserved and added to standalone web/desktop packaging builds. Hosted validation is required on the proposed commit; manual production Pages and native physical-machine acceptance remain out of scope.

See [draft PR #23](https://github.com/HenricHuntsman/repo-manager-ultimate/pull/23) for hosted evidence.
