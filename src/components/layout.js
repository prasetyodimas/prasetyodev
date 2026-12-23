import React, { Fragment, useEffect } from "react"
import { prefetchPathname } from "gatsby"
import Footer from "../components/footer"
import Navbar from "./navbar"

const Layout = ({ location, title, children }) => {
  const rootPath = `${__PATH_PREFIX__}/`
  const isRootPath = location.pathname === rootPath
  const brand = isRootPath ? "{ Dimas Prasetyo }" : title

  useEffect(() => {
    let isCancelled = false

    window
      .fetch(`${__PATH_PREFIX__}/offline-pages.json`)
      .then(response => (response.ok ? response.json() : { pages: [] }))
      .then(({ pages = [] }) => {
        if (!isCancelled) {
          pages.forEach(prefetchPathname)
        }
      })
      .catch(() => {})

    return () => {
      isCancelled = true
    }
  }, [])

  return (
    <Fragment>
      <Navbar title={brand} location={location} />
      <div className="global-wrapper" data-is-root-path={isRootPath}>
        <main className="container">{children}</main>
        <Footer />
      </div>
    </Fragment>
  )
}

export default Layout
