const { expo } = require('./app.json');
const { versionName, versionCode } = require('./version.js');

module.exports = {
  expo: {
    ...expo,
    version: versionName,
    android: {
      ...expo.android,
      versionCode,
    },
    ios: {
      ...expo.ios,
      buildNumber: String(versionCode),
    },
    extra: {
      ...expo.extra,
      versionName,
      versionCode,
    },
  },
};
