module.exports = function (api) {
  api.cache(true);

  const plugins = [];

  if (process.env.NODE_ENV === 'production' || process.env.BABEL_ENV === 'production') {
    plugins.push(['transform-remove-console', { exclude: [] }]);
  }

  plugins.push('react-native-worklets/plugin');

  return {
    presets: [['babel-preset-expo', { reanimated: false }]],
    plugins,
  };
};
