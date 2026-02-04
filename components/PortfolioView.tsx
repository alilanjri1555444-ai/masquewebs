import React, { useState } from 'react';
import Header from './Header';
import Hero from './Hero';
import BentoGrid from './BentoGrid';
import Services from './Services';
import Work from './Work';
import Process from './Process';
import Testimonials from './Testimonials';
import FAQ from './FAQ';
import FooterCTA from './FooterCTA';
import BookingModal from './BookingModal';
import { CustomCursor } from './ui/CustomCursor';
import { SmoothScroll } from './ui/SmoothScroll';

const PortfolioView: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
    <>
      <CustomCursor />
      
      <Header onOpenModal={openModal} />
      
      <SmoothScroll debug={false}>
        <main>
          <Hero onOpenModal={openModal} />
          
          <div data-speed="0.05" className="relative z-10">
             <BentoGrid />
          </div>

          <Services onOpenModal={openModal} />
          <Work />
          <Process />
          <Testimonials />
          <FAQ />
          <FooterCTA onOpenModal={openModal} onOpenAuth={() => {}} />
        </main>
      </SmoothScroll>
      
      <BookingModal isOpen={isModalOpen} onClose={closeModal} />
    </>
  );
};

export default PortfolioView;