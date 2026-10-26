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
