import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Region from './pages/Region.jsx'
import Shop from './pages/Shop.jsx'
import Ticket from './pages/Ticket.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import OrderComplete from './pages/OrderComplete.jsx'
import ComingSoon from './pages/ComingSoon.jsx'
import Credits from './pages/Credits.jsx'
import Tour from './pages/Tour.jsx'
import { StoryDetail, StoryList } from './pages/Stories.jsx'
import Goods from './pages/Goods.jsx'
import Membership from './pages/Membership.jsx'
import About from './pages/About.jsx'
import Member from './pages/Member.jsx'
import Groups from './pages/Groups.jsx'
import Partner from './pages/Partner.jsx'
import Dashboard from './pages/Dashboard.jsx'


export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="/region/kansai" element={<Region />} />
        <Route path="/region/:other" element={<ComingSoon title="這個地區" region />} />
        <Route path="/shop/:id" element={<Shop />} />
        <Route path="/ticket/:id" element={<Ticket />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order/:no" element={<OrderComplete />} />
        <Route path="/credits" element={<Credits />} />
        <Route path="/tour" element={<Tour />} />
        <Route path="/stories" element={<StoryList />} />
        <Route path="/stories/:id" element={<StoryDetail />} />
        <Route path="/goods" element={<Goods />} />
        <Route path="/membership" element={<Membership />} />
        <Route path="/about" element={<About />} />
        <Route path="/member" element={<Member />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/partner" element={<Partner />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<ComingSoon title="這一頁" notFound />} />
      </Route>
    </Routes>
  )
}
