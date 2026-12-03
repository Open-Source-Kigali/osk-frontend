import { useEffect } from "react"
import { Outlet, useLocation } from "react-router"
import MainNavigation from "../components/MainNavigation"
import Footer from "../components/Footer"
import BackToTop from "../components/UI/BackToTop"
import { recordVisit } from "@/api"

const LEDGER_PAGES = new Set(["/", "/partnersform", "/donate"])

const RootLayer = () => {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
    recordVisit(location.pathname)
  }, [location.pathname])

  const home = LEDGER_PAGES.has(location.pathname)

  return (
    <>
      {!home && <MainNavigation />}
      <main key={location.pathname} className="page-fade">
        <Outlet />
      </main>
      {!home && <BackToTop />}
      {!home && <Footer />}
    </>
  )
}

export default RootLayer
