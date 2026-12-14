import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

export const ContactPage = () => {
  const toast = useToast();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) {
      toast.error('Please fill in your name, phone/email, and message.');
      return;
    }
    setSending(true);
    setTimeout(() => {
      setSending(false);
      toast.success('Thank you! Your message has been received by the HILAARA concierge team.');
      setName('');
      setContact('');
      setMessage('');
    }, 500);
  };

  return (
    <div className="bg-warm-ivory min-h-screen py-12 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs uppercase tracking-widest-brand text-muted-olive font-semibold block">
            Client Concierge
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-charcoal">
            Contact HILAARA
          </h1>
          <p className="text-sm text-muted-text leading-relaxed">
            Questions about sizing, custom tailoring, or regional delivery? Reach our team directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Info Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-soft-beige rounded-xs p-6 shadow-soft space-y-5">
              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-muted-olive shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider-brand text-charcoal">Phone & WhatsApp</h3>
                  <a href="tel:+252615000000" className="text-sm text-muted-text hover:text-charcoal transition-colors block mt-1">
                    +252 61 500 0000
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-soft-beige/60">
                <Mail className="w-5 h-5 text-muted-olive shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider-brand text-charcoal">Email</h3>
                  <a href="mailto:support@hilaara.com" className="text-sm text-muted-text hover:text-charcoal transition-colors block mt-1">
                    support@hilaara.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-soft-beige/60">
                <MapPin className="w-5 h-5 text-muted-olive shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider-brand text-charcoal">Ateliers</h3>
                  <p className="text-sm text-muted-text mt-1">
                    Maka Al-Mukarama Rd, Hodan — Mogadishu<br />
                    Jigjiga Yar — Hargeisa
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-soft-beige/60">
                <Clock className="w-5 h-5 text-muted-olive shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider-brand text-charcoal">Hours</h3>
                  <p className="text-sm text-muted-text mt-1">
                    Saturday – Thursday: 8:30 AM – 8:00 PM EAT
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Message Form */}
          <div className="lg:col-span-7 bg-white border border-soft-beige rounded-xs p-6 sm:p-8 shadow-soft">
            <h2 className="font-serif text-2xl font-medium text-charcoal mb-1">Send a Message</h2>
            <p className="text-xs text-muted-text mb-6">We typically reply within 1–2 business hours.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Your Name"
                  required
                  placeholder="e.g. Fadumo Hassan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <Input
                  label="Phone or Email"
                  required
                  placeholder="+252 61... or email"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider-brand text-charcoal block">
                  Message <span className="text-status-error">*</span>
                </label>
                <textarea
                  rows={5}
                  required
                  placeholder="How can our atelier team assist you?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-warm-ivory/60 border border-soft-beige rounded-xs focus:outline-none focus:border-charcoal text-charcoal resize-none placeholder:text-muted-text/60"
                />
              </div>

              <Button type="submit" variant="primary" size="lg" isLoading={sending} icon={Send} iconPosition="right">
                Send Message
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
