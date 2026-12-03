import { useState } from 'react';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { Mail, MapPin, Phone } from 'lucide-react';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill all fields.');
      return;
    }
    toast.success('Thank you! Your message has been received. (Demo — no email sent)');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <section className="bg-teal-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-heading font-bold mb-4">Contact Us</h1>
          <p className="text-teal-100">We'd love to hear from you</p>
        </div>
      </section>
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-2xl font-heading font-bold mb-6">Get in Touch</h2>
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <Mail className="text-teal-700 mt-1" size={20} />
                <div>
                  <p className="font-medium">Email</p>
                  <p className="text-gray-600 text-sm">support@pulselink.demo</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="text-teal-700 mt-1" size={20} />
                <div>
                  <p className="font-medium">Phone</p>
                  <p className="text-gray-600 text-sm">+91 1800-XXX-XXXX</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="text-teal-700 mt-1" size={20} />
                <div>
                  <p className="font-medium">Address</p>
                  <p className="text-gray-600 text-sm">College Campus, India</p>
                </div>
              </div>
            </div>
          </div>
          <div className="card">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Name</label>
                <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="label">Message</label>
                <textarea className="input-field" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
              <button type="submit" className="btn-primary w-full">Send Message</button>
            </form>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
