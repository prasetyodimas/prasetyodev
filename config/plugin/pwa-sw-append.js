/* global caches, fetch, self, workbox, Promise, Request, URL */

;(function () {
  var offlineResourcesPromise = null

  var cacheResource = function (cache, resource) {
    var request = new Request(resource, { credentials: "same-origin" })
    var shouldRevalidate =
      resource.indexOf("/page-data/") !== -1 ||
      resource.indexOf("offline-pages.json") !== -1

    return cache.match(request).then(function (cachedResponse) {
      if (cachedResponse && !shouldRevalidate) return cachedResponse

      return fetch(request)
        .then(function (response) {
          if (!response || !response.ok) return cachedResponse || null

          return cache.put(request, response.clone()).then(function () {
            return response
          })
        })
        .catch(function () {
          return cachedResponse || null
        })
    })
  }

  var cacheOfflineResources = function (cache) {
    if (!offlineResourcesPromise) {
      var manifestUrl = new URL("offline-pages.json", self.registration.scope)
        .href

      offlineResourcesPromise = fetch(manifestUrl)
        .then(function (response) {
          return response.ok ? response.json() : { resources: [] }
        })
        .then(function (manifest) {
          return Promise.all(
            (manifest.resources || []).map(function (resource) {
              return cacheResource(cache, resource)
            })
          )
        })
        .catch(function () {
          return undefined
        })
    }

    return offlineResourcesPromise
  }

  var pageDataPrefix = function (resource) {
    var match = resource.match(/^(.*\/page-data\/).*\/page-data\.json/)
    return match && match[1]
  }

  var cacheStaticQueries = function (cache, resource, response) {
    var prefix = pageDataPrefix(resource)

    if (!prefix || !response) return Promise.resolve()

    return response
      .json()
      .then(function (pageData) {
        return Promise.all(
          (pageData.staticQueryHashes || []).map(function (hash) {
            return cacheResource(cache, prefix + "sq/d/" + hash + ".json")
          })
        )
      })
      .catch(function () {
        return undefined
      })
  }

  self.addEventListener("message", function (event) {
    var data = event.data || {}

    if (
      data.gatsbyApi !== "setPathResources" ||
      !Array.isArray(data.resources)
    ) {
      return
    }

    event.waitUntil(
      caches.open(workbox.core.cacheNames.runtime).then(function (cache) {
        var resources = data.resources.slice()
        var prefix = resources.map(pageDataPrefix).filter(Boolean)[0]

        if (prefix) resources.push(prefix + "app-data.json")

        return Promise.all([
          cacheOfflineResources(cache),
          Promise.all(
            resources.map(function (resource) {
              return cacheResource(cache, resource).then(function (response) {
                return cacheStaticQueries(cache, resource, response)
              })
            })
          ),
        ])
      })
    )
  })
})()
