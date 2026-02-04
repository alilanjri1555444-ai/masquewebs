import React from 'react';
import { HeroParallax } from './ui/hero-parallax';

const Work: React.FC = () => {
  return (
    <section id="trabajos" className="bg-dark-bg">
      <HeroParallax products={products} />
    </section>
  );
};

export default Work;

const products = [
  {
    title: "Legal Tech Partners",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2670&auto=format&fit=crop",
  },
  {
    title: "Dr. Ana Ruiz Clínica",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=2670&auto=format&fit=crop",
  },
  {
    title: "FitLife Gym App",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2670&auto=format&fit=crop",
  },
  {
    title: "Urban Coffee E-com",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1453614512568-c4024d13c247?q=80&w=2832&auto=format&fit=crop",
  },
  {
    title: "TechFlow SaaS",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2426&auto=format&fit=crop",
  },
  {
    title: "Nexus Dashboard",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1551033406-611cf9a28f67?q=80&w=2574&auto=format&fit=crop",
  },
  {
    title: "Lumina Studio",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=2500&auto=format&fit=crop",
  },
  {
    title: "Elevate Real Estate",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=2573&auto=format&fit=crop",
  },
  {
    title: "FinWise App",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=2670&auto=format&fit=crop",
  },
  {
    title: "CourseMaster",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?q=80&w=2574&auto=format&fit=crop",
  },
  {
    title: "TravelGo Platform",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2621&auto=format&fit=crop",
  },
  {
    title: "Pure Food",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1493770348161-369560ae357d?q=80&w=2670&auto=format&fit=crop",
  },
  {
    title: "CyberSafe",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2670&auto=format&fit=crop",
  },
  {
    title: "ArchiDesign",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?q=80&w=2670&auto=format&fit=crop",
  },
  {
    title: "EcoEnergy",
    link: "#",
    thumbnail: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=2670&auto=format&fit=crop",
  },
];