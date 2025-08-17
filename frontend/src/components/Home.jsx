

import InfiniteMenu from '../Pages/Page1.jsx';
import { items } from '../Pages/Page1_Items.jsx';
// import { GalleryWrapper } from '../Pages/responsive.jsx';

function Home() {
  


  return (
    <div>
      {/* Top Section with InfiniteMenu */}
      <div  className="relative">
        <div className="h-[90vh] bg-[#7A5CFA] relative">
          <InfiniteMenu items={items} />
          
        </div>
      </div>

    
    </div>
  )
}

export default Home;