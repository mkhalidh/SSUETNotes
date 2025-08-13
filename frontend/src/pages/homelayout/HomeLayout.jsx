
import Footer from '../../components/layout/homepage/Footer'
import Navbar from '../../components/layout/homepage/Navbar'
import '../../App.css'
import Homepage from './Homepage'




function HomeLayout() {
 

  return (
   <div>
    <Navbar/>
      <Homepage/>
    <Footer/>
   </div>
  )
}

export default HomeLayout