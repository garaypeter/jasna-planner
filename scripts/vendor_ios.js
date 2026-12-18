// After `npx cap sync ios`: copies Capacitor and the two plugins into ios/vendor so the Xcode project
// builds on a Mac without Node or npm, and rewrites the Swift package paths to point there.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), ios = path.join(root, 'ios'), vendor = path.join(ios, 'vendor');
const cp = (a, b, skip = []) => fs.cpSync(a, b, { recursive: true, filter: s => !skip.some(x => s.includes(x)) });
fs.rmSync(vendor, { recursive: true, force: true });
cp(path.join(root, 'node_modules/@capacitor/ios'), path.join(vendor, 'capacitor-ios'), ['/scripts']);
const plugins = { 'background-geolocation': 'CapacitorCommunityBackgroundGeolocation', 'text-to-speech': 'CapacitorCommunityTextToSpeech' };
for (const dir of Object.keys(plugins)) {
  const src = path.join(root, 'node_modules/@capacitor-community', dir), dst = path.join(vendor, dir);
  fs.mkdirSync(dst, { recursive: true });
  for (const f of ['Package.swift', 'LICENSE', 'package.json']) if (fs.existsSync(path.join(src, f))) fs.copyFileSync(path.join(src, f), path.join(dst, f));
  cp(path.join(src, 'ios'), path.join(dst, 'ios'));
  const ps = path.join(dst, 'Package.swift');
  fs.writeFileSync(ps, fs.readFileSync(ps, 'utf8').replace(/path: "[^"]*symlinks\/capacitor-ios"/, 'path: "../capacitor-ios"'));
}
const app = path.join(ios, 'App/CapApp-SPM/Package.swift');
let s = fs.readFileSync(app, 'utf8')
  .replace('path: "symlinks/capacitor-ios"', 'path: "../../vendor/capacitor-ios"')
  .replace(/path: "\.\.\/\.\.\/\.\.\/node_modules\/@capacitor-community\/([^"]+)"/g, 'path: "../../vendor/$1"')
  .replace('// DO NOT MODIFY THIS FILE - managed by Capacitor CLI commands', '// Managed by `npm run ios` (Capacitor CLI + scripts/vendor_ios.js): dependencies point at ios/vendor so no npm is needed on the Mac');
fs.writeFileSync(app, s);
fs.rmSync(path.join(ios, 'App/CapApp-SPM/symlinks'), { recursive: true, force: true });
console.log('ios/vendor ready');
