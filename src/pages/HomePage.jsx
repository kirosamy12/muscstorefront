import Navbar from '../components/Navbar'
import HeroBanner from '../components/HeroBanner'
import ShopByCategory from '../components/ShopByCategory'
import LimitedTimeOffers from '../components/LimitedTimeOffers'
import PromoBanner from '../components/PromoBanner'
import FeaturedAppliance from '../components/FeaturedAppliance'
import SanitaryWare from '../components/SanitaryWare'
import ValueProps from '../components/ValueProps'
import Footer from '../components/Footer'

export default function HomePage() {
  return (
    <div className="bg-gray-50 text-neutral-800 antialiased min-h-screen">
      <Navbar />

      <main className="w-full space-y-8 sm:space-y-10 pb-12">
        <div className="px-3 sm:px-6 lg:px-10">
          <HeroBanner />
        </div>
        <div className="px-3 sm:px-6 lg:px-10 space-y-8 sm:space-y-10">
          <ShopByCategory />
          <LimitedTimeOffers />
          <PromoBanner />
          <FeaturedAppliance />
          <SanitaryWare />
          <ValueProps />
        </div>
      </main>

      <Footer />
    </div>
  )
}
