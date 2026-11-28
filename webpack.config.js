const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ForkTsCheckerWebpackPlugin = require('fork-ts-checker-webpack-plugin');
const { DefinePlugin } = require('webpack');

module.exports = {
  entry: path.resolve(__dirname, 'src/index.tsx'),
  output: { path: path.resolve(__dirname, 'dist'), filename: 'assets/[name].[contenthash].js' },
  resolve: { extensions: ['.tsx', '.ts', '.js'] },
  module: {
    rules: [
      { test: /\.[jt]sx?$/, exclude: /node_modules/, use: 'babel-loader' },
      {
        test: /\.module\.css$/,
        use: [
          'style-loader',
          {
            loader: 'css-loader',
            options: {
              // 保留原始 kebab 类名：验收测试使用 .wo-modal 选择器，且模块内包含 .ant-* 覆盖。
              modules: { localIdentName: '[local]' },
            },
          },
        ],
      },
      { test: /\.css$/, exclude: /\.module\.css$/, use: ['style-loader', 'css-loader'] },
      { test: /\.(png|svg|jpe?g|woff2?|ttf|otf)$/, use: 'file-loader' },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({ template: path.resolve(__dirname, 'public/index.html') }),
    new ForkTsCheckerWebpackPlugin({ typescript: { configFile: path.resolve(__dirname, 'tsconfig.json') } }),
    new DefinePlugin({
      __API_MODE__: JSON.stringify(process.env.APP_API_MODE || 'mock'),
      __API_BASE_URL__: JSON.stringify(process.env.APP_API_BASE_URL || 'http://127.0.0.1:3100'),
    }),
  ],
  devServer: { host: '127.0.0.1', port: 8080, hot: false, liveReload: false, historyApiFallback: true },
};
