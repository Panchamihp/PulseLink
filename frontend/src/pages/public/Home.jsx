import { Link } from 'react-router-dom';
import { Heart, Users, Building2, Activity, Shield, Clock, CheckCircle } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-teal-700 to-teal-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-heading font-bold leading-tight mb-5">
              Every Donation Can Make a Difference.
            </h1>
            <p className="text-lg md:text-xl text-teal-100 mb-8 leading-relaxed">
              Connecting blood donors, hospitals, and communities through a smarter blood donation management platform.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register/donor" className="btn-amber text-base px-6 py-3">
                Become a Donor
              </Link>
              <Link to="/register/hospital" className="bg-white text-teal-800 hover:bg-teal-50 font-medium px-6 py-3 rounded-lg transition">
                Hospital Registration
              </Link>
              <Link to="/login" className="border-2 border-white/60 text-white hover:bg-white/10 font-medium px-6 py-3 rounded-lg transition">
                Login
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-heading font-bold text-gray-900 mb-3">Why PulseLink?</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              A complete platform designed to streamline blood donation management for donors, hospitals, and administrators.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Users, title: 'For Donors', desc: 'Register, manage availability, track donation history, and respond to blood needs in your area.' },
              { icon: Building2, title: 'For Hospitals', desc: 'Create blood requests, manage inventory, track fulfillment, and connect with verified donors.' },
              { icon: Shield, title: 'For Admins', desc: 'Oversee the entire network — verify hospitals, manage requests, monitor inventory, and view analytics.' }
            ].map((f, i) => (
              <div key={i} className="card text-center hover:shadow-md transition">
                <div className="w-14 h-14 bg-mint-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <f.icon className="text-teal-700" size={28} />
                </div>
                <h3 className="font-heading font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-16 bg-mint-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-heading font-bold text-gray-900 mb-3">How It Works</h2>
            <p className="text-gray-600">Simple steps to connect donors with those in need.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '1', title: 'Register', desc: 'Create an account as a donor or hospital.' },
              { step: '2', title: 'Connect', desc: 'Hospitals create blood requests; donors stay available.' },
              { step: '3', title: 'Donate', desc: 'Donations are scheduled and recorded securely.' },
              { step: '4', title: 'Track', desc: 'Monitor inventory, requests, and donation history.' }
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-12 h-12 bg-teal-700 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-heading font-bold text-lg">
                  {s.step}
                </div>
                <h3 className="font-heading font-semibold mb-1">{s.title}</h3>
                <p className="text-sm text-gray-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-2xl font-heading font-bold text-gray-900 mb-6">Donor Benefits</h2>
              <ul className="space-y-4">
                {[
                  'Easy registration and profile management',
                  'Toggle availability status anytime',
                  'View complete donation history',
                  'See blood requests matching your group',
                  'Secure and private account'
                ].map((b, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="text-teal-600 flex-shrink-0 mt-0.5" size={20} />
                    <span className="text-gray-700">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-2xl font-heading font-bold text-gray-900 mb-6">Hospital Benefits</h2>
              <ul className="space-y-4">
                {[
                  'Create and track blood requests',
                  'Manage blood inventory by group',
                  'View request status in real time',
                  'Access verified donor network',
                  'Admin verification for trust'
                ].map((b, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="text-amber-500 flex-shrink-0 mt-0.5" size={20} />
                    <span className="text-gray-700">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-teal-700 text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <Heart className="mx-auto mb-4 text-amber-400" size={40} />
          <h2 className="text-3xl font-heading font-bold mb-4">Ready to Save Lives?</h2>
          <p className="text-teal-100 mb-8 text-lg">
            Join PulseLink today and become part of a community dedicated to making blood donation efficient and accessible.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register/donor" className="btn-amber px-6 py-3">
              Register as Donor
            </Link>
            <Link to="/register/hospital" className="bg-white text-teal-800 hover:bg-teal-50 font-medium px-6 py-3 rounded-lg transition">
              Register Hospital
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
