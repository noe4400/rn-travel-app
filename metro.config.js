// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Rive animation files are bundled as assets (loaded with require('...riv')).
config.resolver.assetExts.push('riv');

module.exports = config;
