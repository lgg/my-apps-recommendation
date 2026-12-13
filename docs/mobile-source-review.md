# Mobile source re-review — 2026-12-13

Research follow-up to #1 and #2. Source/release dates below are from upstream GitHub metadata; actual on-device compatibility has not been tested.

## Android: AutoTask

- Original: https://github.com/xjunz/AutoTask; the previously listed ITAnt/ShizukuAutoTask is a fork. Both last pushed 2024-04-26; neither publishes GitHub release assets. The author linked https://fir.xcxwo.com/tasker; the BrowserOS visit returned HTTP 200 but no usable download content. No verified Obtainium HTML or release source.
- Continuation: https://github.com/chenyubo10665/AutoTask/releases/tag/v1.6.9.8 (2026-11-21). Universal APK exists, package ID top.xjunz.tasker.beta, distinct from top.xjunz.tasker. The maintainer states use of debug signing and that source was not published starting with 1.5.0; some recent releases also attach source archives, which have not been independently reconciled against binaries. Given Shizuku/accessibility privileges, do not silently substitute or endorse this continuation.
- Possible separate project, not a replacement: https://github.com/yao140514/AutoTask; v0.1.5 2026-09-26. Requires separate source/security review and owner approval.

## iOS

| Project | Verified distribution |
| --- | --- |
| Finamp | https://apps.apple.com/us/app/finamp/id1574922594 / https://testflight.apple.com/join/UqHTQTSs; GitHub 1.0.2 2026-10-29, no iOS IPA |
| Swiftfin | https://apps.apple.com/us/app/swiftfin/id1604098728 / upstream TestFlight; release 1.7.1 2026-11-16 without IPA; v70 IPA from 2022-01-20 |
| a-Shell | https://apps.apple.com/us/app/a-shell/id1473805438; active source and App Store releases, no current release IPA |
| Enchanted | https://github.com/gluonfield/enchanted; 1.8.2 2026-06-15 without IPA; https://apps.apple.com/gb/app/enchanted-llm/id6474268307 (regional availability not guaranteed); maintainer points to https://github.com/gluonfield/jaz as successor |
| KDE Connect | https://apps.apple.com/us/app/kde-connect/id1580245991 / https://testflight.apple.com/join/vxCluwBF; active upstream, no public GitHub IPA |
| Moonlight | https://apps.apple.com/us/app/moonlight-game-streaming/id1000551566; active upstream; last listed upstream IPA v0.9.2 2015-07-16. Separate forks with IPA are not the original app. |
| SideKick | https://github.com/huzaifah1530-bot/SideKick; v0.9.2 stable-tagged release 2026-10-19, v0.10.0 early prerelease 2026-10-20. Both include SideKick.ipa. Pinned upstream patch declares com.sidekick.app, iOS 18 deployment target. Configure stable asset inspection in the generator. Experimental standalone signing manager; not a validated LiveContainer guest. Apple account and signing workflows require separate testing. |

No App Store binaries, obsolete IPAs, or unreviewed forks substituted into AltStore source. Store apps can be installed directly; no separate store section requested.

## Desktop

Defer Windows/macOS catalog population and Updainium protocol design to a separate discussion. Browser share/export is not a native filtered subscription. Consider stable selection IDs in a URL fragment and client-side filtering of the canonical HTTPS JSON, with explicit membership and update semantics; do not pretend a static Pages URL returns a different JSON.
