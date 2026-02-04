export interface NavItem {
  label: string;
  href: string;
}

export interface ServicePackage {
  title: string;
  price: string;
  description: string;
  features: string[];
  cta: string;
  isPopular?: boolean;
}

export interface Testimonial {
  name: string;
  role: string;
  company: string;
  quote: string;
  avatar: string;
}

export interface WorkItem {
  title: string;
  category: string;
  image: string;
  description: string;
}

export interface FAQItem {
  question: string;
  answer: string;
  category: 'general' | 'precio' | 'plazos';
}