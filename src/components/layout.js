import React, { Fragment } from "react"
import Footer from "../components/footer"
import Navbar from "./navbar"

const Layout = ({ location, title, children }) => {
  const rootPath = `${__PATH_PREFIX__}/`
  const isRootPath = location.pathname === rootPath
  const brand = isRootPath ? "{ Dimas Prasetyo }" : title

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
