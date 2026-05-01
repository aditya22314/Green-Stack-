import React, { useState } from 'react';
import { assets } from '../assets/assets';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';

const Contact = () => {
  const { axios } = useAppContext();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      return toast.error("Please fill all the fields.");
    }

    setLoading(true);
    try {
      const { data } = await axios.post("/api/contact/send", formData);
      if (data.success) {
        toast.success(data.message);
        setFormData({ name: '', email: '', message: '' });
      } else {
        toast.error(data.message || "Failed to send message.");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12 md:py-20 min-h-screen">
      <div className="text-center mb-16">
        <h1 className="text-3xl md:text-5xl font-semibold mb-4 text-gray-800">Contact Us</h1>
        <p className="text-gray-500 max-w-xl mx-auto">
          We'd love to hear from you. Please fill out the form below or reach out to us using the contact details.
        </p>
      </div>

      <div className="flex flex-col md:flex-row justify-center gap-10 md:gap-20">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex-1 max-w-lg">
          <h2 className="text-2xl font-medium mb-6 text-gray-800">Send us a message</h2>
          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input 
                type="text" 
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your name" 
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com" 
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea 
                rows="4" 
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="How can we help you?" 
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none"
              ></textarea>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className={`mt-2 bg-primary hover:bg-primary-dull text-white py-3 px-6 rounded-lg font-medium transition-colors ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
            >
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>

        <div className="flex-1 max-w-md flex flex-col justify-center gap-8">
          <div>
            <h3 className="text-xl font-medium text-gray-800 mb-2">Our Store</h3>
            <p className="text-gray-500 leading-relaxed">
              123 Green Avenue, Suite 400<br/>
              Eco District, ED 90210<br/>
              United States
            </p>
          </div>
          <div>
            <h3 className="text-xl font-medium text-gray-800 mb-2">Contact Info</h3>
            <p className="text-gray-500 leading-relaxed">
              Phone: +1 (555) 123-4567<br/>
              Email: support@greenstack.com
            </p>
          </div>
          <div>
            <h3 className="text-xl font-medium text-gray-800 mb-2">Business Hours</h3>
            <p className="text-gray-500 leading-relaxed">
              Monday - Friday: 9:00 AM - 6:00 PM<br/>
              Saturday - Sunday: Closed
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;

