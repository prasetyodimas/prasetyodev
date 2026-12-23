module.exports = {
  pwaConfig: [
    {
      resolve: `gatsby-plugin-offline`,
      options: {
        appendScript: `config/plugin/pwa-sw-append.js`,
        workboxConfig: {
          importWorkboxFrom: `local`,
        },
      },
    },
  ],
}
