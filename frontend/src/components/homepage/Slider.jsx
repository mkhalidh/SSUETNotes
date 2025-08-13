import React, { useRef, useState } from 'react';
// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/pagination';

import '../../App.css';

// import required modules
import { FreeMode, Pagination } from 'swiper/modules';

export default function Slider() {
  return (
    <>
      <Swiper
          slidesPerView={4}
          spaceBetween={20} 
          loop={true} 
          loopAdditionalSlides={3} 
          freeMode={true} 
          modules={[FreeMode]} 
          className="mySwiper"
      >
        <SwiperSlide className='slide '> 
            <img src="/image.png" alt="Slide 1" />
        </SwiperSlide>
        <SwiperSlide className='slide'>
        <img src="/cautious.png" alt="Slide 2" />
        </SwiperSlide>
        <SwiperSlide className='slide'>
        <img src="/default.png" alt="Slide 3" />
        </SwiperSlide>

        <SwiperSlide className='slide'>
        <img src="/vite.svg" alt="Slide 4" />
        </SwiperSlide>
      
        <SwiperSlide className='slide'>
        <img src="/image.png" alt="Slide 5" />
        </SwiperSlide >
        
        <SwiperSlide className='slide'> 
            <img src="/cautious.png" alt="Slide 6" />
        </SwiperSlide>
        <SwiperSlide className='slide'>
        <img src="/default.png" alt="Slide 7" />
        </SwiperSlide>
        <SwiperSlide className='slide'>
        <img src="/vite.svg" alt="Slide 8" />
        </SwiperSlide>
        <SwiperSlide className='slide'> 
        <img src="/image.png" alt="Slide 9" />
        </SwiperSlide>
      
        <SwiperSlide className='slide'> 
        <img src="/cautious.png" alt="Slide 10" />
        </SwiperSlide>
      </Swiper>
    </>
  );
}