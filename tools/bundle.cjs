const path = require('node:path');
const webpack = require('webpack');
module.exports = (server = false, review = false) =>
  new Promise((resolve, reject) => {
    const output = server ? 'render.cjs' : review ? 'review.js' : 'site.js';
    const compiler = webpack({
      mode: 'production',
      target: server ? 'node' : 'web',
      entry: server ? './src/render.jsx' : './src/client.jsx',
      output: {
        path: path.resolve('.cache'),
        filename: output,
        ...(server && { library: { type: 'commonjs2' } }),
      },
      module: { rules: [{ test: /\.jsx$/, loader: path.resolve('tools/jsx.cjs') }] },
      resolve: { extensions: ['.js', '.jsx', '.json'] },
      externals: server ? [/^react(?:-dom)?(?:\/.*)?$/] : [],
      plugins: [new webpack.DefinePlugin({ __REVIEW__: JSON.stringify(review) })],
      optimization: { minimize: !server },
      performance: { hints: false },
      devtool: false,
    });
    compiler.run((err, stats) =>
      compiler.close(() => {
        if (err || stats.hasErrors())
          reject(err || Error(stats.toString({ all: false, errors: true })));
        else resolve(output);
      }),
    );
  });
