# Goal Pulse

SportWatch football app that shows data sent by a companion Android phone app over Wear Engine. After a 3 second splash, a menu opens four pages: standings, fixtures with live scores, news and "My Team" news (header fixed to Fenerbahce). Each page asks the phone for its data when it opens. Part of the [Explore-In-HMOS sample catalog](https://github.com/Explore-In-HMOS/hmos-index).

## Project

| | |
|---|---|
| Platform | SportWatch, `deviceType: ["liteWearable"]` in `entry/src/main/config.json` |
| Language | JavaScript with HML and CSS (lite JS framework, FA model). Not ArkTS: there is no `.ets` code and no `module.json5` |
| SDK | HarmonyOS 5.0.0(12), compatible; no target set (`build-profile.json5`) |
| System modules | `@system.wearengine` (through the bundled SDK), `@system.file`, `@system.router`, `@ohos.router` |
| Permissions | None |
| Tested on | SportWatch devices listed in the README: Huawei Watch GT 4/5/6, GT 4/5 Pro, Watch Fit 3/4, Watch D2, Watch Ultimate |

## Layout

| Path | Role |
|---|---|
| `entry/src/main/js/MainAbility/pages/index/index.js` | Splash and menu |
| `entry/src/main/js/MainAbility/pages/standing/standing.js` | League table |
| `entry/src/main/js/MainAbility/pages/fixture/fixture.js` | Matches, status and score |
| `entry/src/main/js/MainAbility/pages/news/news.js, pages/favorite/favorite.js` | News list and team news; nearly the same code |
| `entry/src/main/js/MainAbility/common/js/router.js` | `go(uri, params)` wrapper around `router.replace` |
| `entry/src/main/js/MainAbility/constants/constants.js` | Watch package, phone package and phone fingerprint |
| `entry/src/main/js/MainAbility/wearenginesdk/wearengine.js` | Vendored Huawei Wear Engine SDK 5.0.2.306 (Apache-2.0); do not edit |
| `entry/src/main/config.json` | App and module config: bundle name, device type, page list |

## Before it runs

- Replace the `USE YOUR CREDENTIALS` values of `PHONE_APP_PACKAGE_NAME` and `PHONE_APP_FINGERPRINT` in `constants/constants.js`.
- The Android phone app is required and is not in this repo, although the README describes its files, background workers and notifications. It calls the sports APIs; the watch has no network code.
- The watch and phone must be paired, with the phone app installed and online.

## How the watch and phone talk

When its receiver is registered, a page sends `{"type":"PAGE_OPEN","page":"<PAGE>"}`. The phone answers with JSON as a message, or as a file that the page reads from `internal://app/`.

| Page | `page` value | Expected JSON |
|---|---|---|
| Standings | `STANDINGS` | `league.name`, `league.country`, `league.standings[0][]` with `rank`, `team.name`, `points` |
| Fixtures | `FIXTURE` | Array of `fixture.status.short`, `fixture.status.elapsed`, `fixture.date`, `teams.home/away.name`, `goals.home/away`, `league.name` |
| News | `NEWS` | `results[]` with `article_id`, `title`, `description`, `creator[]` |
| My Team | `MYTEAM` | Same as News |

- Answers carry no page name, so a late answer goes to whichever receiver is registered.
- Kick-off time is cut out of the `fixture.date` string without time zone conversion.

## Build and run

1. Open the repository root in DevEco Studio 5.1 or later (`modelVersion` in `hvigor/hvigor-config.json5`) and let it sync.
2. Signing: `signingConfigs` in `build-profile.json5` is empty on purpose. Use File > Project Structure > Signing Configs, or a manual profile with the watch UDID.
3. Build: Build > Build Hap(s), or `hvigorw assembleHap --mode module -p product=default` with the DevEco command line tools.
4. Run on the SportWatch emulator or a physical watch: [Run on a SportWatch](https://github.com/Explore-In-HMOS/hmos-index/blob/main/docs/GETTING_STARTED.md#6-run-on-a-sportwatch). Without the phone app the menu works, but the four pages stay empty.

## Conventions

- Lite JS only: no `@kit.*` imports and no ArkUI components. Pages use `@system.*` and `@ohos.router`.
- Every page must be listed in `module.js[].pages` of `config.json`; the route is that exact string, including case.
- `go()` exists only on `common/js/router.js`; `@system.router` and `@ohos.router` have `replace`.
- Write "SportWatch" in this repo, not "Lite Wearable". Keep `liteWearable` in `config.json` and `lite_wearable` in the bundle name: they are identifiers.
- Write "HarmonyOS", never "HarmonyOS NEXT" or "Harmony OS".
- The first line of `README.md` is the catalog index note; keep it first.
- Never commit signing material (`*.p12`, `*.cer`, `*.p7b`).
- License: MIT, `Copyright (c) <year> Explore-In-HMOS`.
