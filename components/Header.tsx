import React from 'react';
import { Button } from './ui/Buttons';
import { 
  Navbar, 
  NavBody, 
  NavItems, 
  NavbarLogo 
} from './ui/resizable-navbar';
import StaggeredMenu from './ui/StaggeredMenu';

const navItems = [
  { name: 'Servicios', link: '#servicios' },
  { name: 'Trabajos', link: '#trabajos' },
  { name: 'Proceso', link: '#proceso' },
  { name: 'Opiniones', link: '#opiniones' },
];

const Header: React.FC<{ onOpenModal: () => void }> = ({ onOpenModal }) => {

  // Logo Component to reuse
  const Logo = () => (
    <div 
      className="text-xl font-bold font-display text-white tracking-tighter cursor-pointer" 
      onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
    >
      Más que webs<span className="text-brand">.</span>
    </div>
  );

  // Configure menu items for StaggeredMenu
  const mobileMenuItems = [
    { label: 'Inicio', link: '#', action: () => window.scrollTo({top: 0, behavior: 'smooth'}) },
    { label: 'Servicios', link: '#servicios' },
    { label: 'Trabajos', link: '#trabajos' },
    { label: 'Proceso', link: '#proceso' },
    { label: 'Opiniones', link: '#opiniones' },
    { label: 'Auditoría', link: '#', action: onOpenModal } // Special action item
  ];

  const socialItems = [
    { label: 'Twitter', link: '#' },
    { label: 'LinkedIn', link: '#' },
    { label: 'Instagram', link: '#' }
  ];

  return (
    <>
        {/* DESKTOP NAVIGATION (Hidden on Mobile/Tablet) */}
        <div className="hidden lg:block">
            <Navbar className="top-4">
                <NavBody>
                    <NavbarLogo>
                    <Logo />
                    </NavbarLogo>
                    
                    <NavItems items={navItems} />
                    
                    <div className="flex items-center gap-4">
                    <Button 
                        onClick={onOpenModal} 
                        className="!py-2 !px-5 text-xs h-9"
                    >
                        Reservar Auditoría
                    </Button>
                    </div>
                </NavBody>
            </Navbar>
        </div>

        {/* MOBILE NAVIGATION (Staggered Menu - Visible only on Mobile/Tablet) */}
        <div className="lg:hidden block">
            <StaggeredMenu 
                isFixed={true}
                items={mobileMenuItems}
                socialItems={socialItems}
                position="right"
                colors={['#7C3AED', '#4C1D95']} // Brand Colors
                menuButtonColor="#ffffff"
                openMenuButtonColor="#ffffff"
                accentColor="#7C3AED"
            />
        </div>
    </>
  );
};

export default Header;