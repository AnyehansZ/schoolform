#!/bin/sh
set -eu

apk=${1:-android/app/build/outputs/apk/release/app-release.apk}
sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}
aapt=${AAPT:-}
if [ -z "$aapt" ]; then
  aapt=$(command -v aapt || true)
fi
if [ -z "$aapt" ] && [ -n "$sdk" ]; then
  aapt=$(find "$sdk/build-tools" -name aapt -print | sort -V | tail -n 1)
fi
if [ ! -r "$apk" ] || [ ! -x "$aapt" ]; then
  printf '%s\n' 'A release APK and Android SDK build-tools (aapt) are required.' >&2
  exit 1
fi

permissions=$("$aapt" dump permissions "$apk")
printf '%s\n' "$permissions"
# AndroidX defines an app-local signature permission for dynamic receivers.
# Reject all other requests; do not silently accept newly inherited permissions.
if printf '%s\n' "$permissions" | grep "uses-permission:" |
  grep -v "name='com.anyehansz.campusstudent.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION'" |
  grep -q .; then
  printf '%s\n' 'Unexpected requested Android permission.' >&2
  exit 1
fi

manifest=$("$aapt" dump xmltree "$apk" AndroidManifest.xml)
printf '%s\n' "$manifest" | grep -q 'android:allowBackup.*0x0$'
printf '%s\n' "$manifest" | grep -q 'android:fullBackupContent.*=@'
printf '%s\n' "$manifest" | grep -q 'android:dataExtractionRules.*=@'
printf '%s\n' "$manifest" | grep -q 'android:usesCleartextTraffic.*0x0$'
if printf '%s\n' "$manifest" | grep -q 'android:debuggable.*0xffffffff$'; then
  printf '%s\n' 'APK is debuggable; inspect a release build instead.' >&2
  exit 1
fi

resource_table=$("$aapt" dump --values resources "$apk")
manifest_xml() {
  # AAPT can shorten resource paths in release builds. Follow the reference
  # from the manifest to the actual file in the APK instead of guessing it.
  id=$(printf '%s\n' "$manifest" | sed -n "s/.*android:$1([^)]*)=@\(0x[0-9a-f]*\)$/\1/p")
  path=$(printf '%s\n' "$resource_table" | awk -v id="$id" '
    $1 == "resource" && $2 == id {
      getline
      split($0, fields, "\"")
      print fields[2]
      exit
    }')
  test -n "$path"
  "$aapt" dump xmltree "$apk" "$path"
}

legacy=$(manifest_xml fullBackupContent)
transfer=$(manifest_xml dataExtractionRules)
printf '%s\n' "$legacy" | grep -q 'E: full-backup-content'
printf '%s\n' "$transfer" | grep -q 'E: cloud-backup'
printf '%s\n' "$transfer" | grep -q 'E: device-transfer'
for domain in root file database sharedpref external device_root device_file device_database device_sharedpref; do
  test "$(printf '%s\n' "$legacy" | grep -c "domain=\"$domain\"")" -eq 1
  test "$(printf '%s\n' "$transfer" | grep -c "domain=\"$domain\"")" -eq 2
done
test "$(printf '%s\n' "$legacy" | grep -c 'path="\."')" -eq 9
test "$(printf '%s\n' "$transfer" | grep -c 'path="\."')" -eq 18

printf '%s\n' 'Release permissions and backup/cleartext manifest settings passed.'
