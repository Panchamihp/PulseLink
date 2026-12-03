import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { Heart, Target, Users, Shield } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <section className="bg-teal-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-heading font-bold mb-4">About PulseLink</h1>
          <p className="text-teal-100 text-lg">Connecting Donors. Saving Lives.</p>
        </div>
      </section>
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-gray-700 leading-relaxed text-lg mb-8">
            PulseLink is a comprehensive blood donation and management system designed to bridge the gap between
            blood donors, hospitals, and administrators. Our platform streamlines the entire process of blood
            request management, donor coordination, inventory tracking, and donation record-keeping.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
            {[
              { icon: Target, title: 'Our Mission', text: 'To make blood donation management efficient, transparent, and accessible for everyone involved.' },
              { icon: Heart, title: 'Our Vision', text: 'A world where no life is lost due to lack of timely blood availability.' },
              { icon: Users, title: 'Community', text: 'Building a trusted network of donors and hospitals working together.' },
              { icon: Shield, title: 'Trust & Safety', text: 'Secure authentication, role-based access, and verified hospital accounts.' }
            ].map((item, i) => (
              <div key={i} className="card">
                <item.icon className="text-teal-700 mb-3" size={28} />
                <h3 className="font-heading font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 p-6 bg-mint-50 rounded-xl">
            <h3 className="font-heading font-semibold text-lg mb-2">Academic Project</h3>
            <p className="text-gray-600 text-sm">
              PulseLink is developed as a college mini-project demonstrating full-stack web development skills
              using React, Node.js, Express, and MySQL with a focus on real-world application design.
            </p>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
