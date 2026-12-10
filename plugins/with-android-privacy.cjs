const { withAndroidManifest, withDangerousMod } = require('expo/config-plugins');
const { mkdir, writeFile } = require('node:fs/promises');
const path = require('node:path');

const excludedDomains = [
  'root', 'file', 'database', 'sharedpref', 'external',
  'device_root', 'device_file', 'device_database', 'device_sharedpref',
];
const exclusions = excludedDomains.map(domain => `    <exclude domain="${domain}" path="." />`).join('\n');

module.exports = function withAndroidPrivacy(config) {
  config = withAndroidManifest(config, config => {
    const application = config.modResults.manifest.application[0].$;
    application['android:allowBackup'] = 'false';
    application['android:fullBackupContent'] = '@xml/no_backup';
    application['android:dataExtractionRules'] = '@xml/no_data_transfer';
    application['android:usesCleartextTraffic'] = 'false';
    return config;
  });

  return withDangerousMod(config, ['android', async config => {
    const main = path.join(config.modRequest.platformProjectRoot, 'app/src/main');
    const xml = path.join(main, 'res/xml');
    const release = path.join(main, '../release');
    await Promise.all([mkdir(xml, { recursive: true }), mkdir(release, { recursive: true })]);
    // Keep Metro available in local debug builds, but drop inherited permissions
    // from the standalone release, including Expo's template INTERNET entry.
    const permissions = [
      'INTERNET', 'ACCESS_NETWORK_STATE', 'ACCESS_WIFI_STATE',
      'READ_EXTERNAL_STORAGE', 'WRITE_EXTERNAL_STORAGE',
      'SYSTEM_ALERT_WINDOW', 'VIBRATE', 'POST_NOTIFICATIONS',
      'com.google.android.gms.permission.AD_ID', 'com.google.android.c2dm.permission.RECEIVE',
    ].map(name => `    <uses-permission android:name="${name.includes('.') ? name : 'android.permission.' + name}" tools:node="remove" />`).join('\n');

    await Promise.all([
      writeFile(path.join(xml, 'no_backup.xml'), `<full-backup-content>\n${exclusions}\n</full-backup-content>\n`),
      writeFile(path.join(xml, 'no_data_transfer.xml'),
        `<data-extraction-rules>\n  <cloud-backup>\n${exclusions}\n  </cloud-backup>\n  <device-transfer>\n${exclusions}\n  </device-transfer>\n</data-extraction-rules>\n`),
      writeFile(path.join(release, 'AndroidManifest.xml'),
        `<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools">\n${permissions}\n</manifest>\n`),
    ]);
    return config;
  }]);
};
