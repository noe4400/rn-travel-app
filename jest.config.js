module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    // Rive animation files are binary assets; tests only need a stable stand-in.
    '\\.riv$': '<rootDir>/test/fileMock.js',
    // Rive, Reanimated and worklets are native; tests use small fakes (see test/).
    '^@rive-app/react-native$': '<rootDir>/test/riveMock.tsx',
    '^react-native-reanimated$': '<rootDir>/test/reanimatedMock.tsx',
    '^react-native-worklets$': '<rootDir>/test/workletsMock.ts',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
