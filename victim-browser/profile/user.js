// DNS Rebinding Lab — victim Firefox profile preferences.
// Loaded from this profile on every startup (firefox -profile /config/ffprofile).
//
// The whole point: make Firefox re-resolve DNS almost immediately and never
// reuse a pooled connection, so the rebind becomes visible within seconds
// instead of being hidden by Firefox's ~60s DNS cache.

// --- make DNS rebinding fast & reliable ---
// Keep Firefox's DNS pin short so it re-resolves almost immediately. Connection
// reuse is handled on the server side (the web servers send `Connection: close`
// and use a tiny keep-alive timeout), so every poll opens a fresh connection
// that re-resolves DNS.
user_pref("network.dnsCacheExpiration", 1);            // cache A records ~1s
user_pref("network.dnsCacheExpirationGracePeriod", 0); // don't serve stale
user_pref("network.trr.mode", 5);                      // disable DNS-over-HTTPS
user_pref("network.dns.disableIPv6", true);            // force IPv4 (A records)
user_pref("network.dns.disablePrefetch", true);
user_pref("browser.cache.disk.enable", false);
user_pref("browser.cache.memory.enable", false);

// --- strip first-run / onboarding noise so the demo is clean ---
user_pref("browser.aboutwelcome.enabled", false);
user_pref("datareporting.policy.dataSubmissionEnabled", false);
user_pref("datareporting.healthreport.uploadEnabled", false);
user_pref("browser.shell.checkDefaultBrowser", false);
user_pref("toolkit.telemetry.reportingpolicy.firstRun", false);
user_pref("browser.startup.homepage_override.mstone", "ignore");
user_pref("trailhead.firstrun.didSeeAboutWelcome", true);
user_pref("browser.aboutConfig.showWarning", false);

// --- clean start: open ONLY the lure, never restore old tabs ---
// Startup page 0 = blank; the lure URL is passed on the command line, so the
// browser opens exactly one tab with http://rebind.lab:8080 and nothing else.
user_pref("browser.startup.page", 0);
user_pref("browser.sessionstore.resume_from_crash", false);
user_pref("browser.sessionstore.max_resumed_crashes", 0);
user_pref("browser.sessionstore.resume_session_once", false);
user_pref("browser.sessionstore.restore_on_demand", false);
// No "restore previous session" / "tab crashed" bars, no close warnings.
user_pref("browser.tabs.warnOnClose", false);
user_pref("browser.tabs.warnOnCloseOtherTabs", false);
user_pref("browser.warnOnQuit", false);
user_pref("browser.sessionstore.max_tabs_undo", 0);
// A clean, empty new-tab page and no onboarding tours.
user_pref("browser.newtabpage.enabled", false);
user_pref("browser.newtabpage.activity-stream.showSponsoredTopSites", false);
user_pref("browser.messaging-system.whatsNewPanel.enabled", false);
user_pref("browser.uitour.enabled", false);
// Hide the bookmarks toolbar so the chrome is tidy; keep the address bar
// visible — it shows that the origin stays http://rebind.lab:8080 the whole time.
user_pref("browser.toolbars.bookmarks.visibility", "never");
// No update nags inside the lab.
user_pref("app.update.auto", false);
user_pref("browser.search.update", false);
