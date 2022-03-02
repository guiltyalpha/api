module.exports = {
  rootDir: '.',
  testRegex: './test/*/.*.test.ts$',
  transform: {
    '^.+\\.(ts|tsx)?$': 'ts-jest',
  },
  testEnvironment: 'node',
  testPathIgnorePatterns: ['data_volumes', 'node_modules'],
};
