import { ArrowUpRight, CheckCircle2, Mail, MapPin, MessageCircle, Send, Sparkles } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useSubmitEnquiryMutation } from '../../store/api/contactApi.js';

export default function ContactInfoSection() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);
  const [submitEnquiry, { isLoading: submitting }] = useSubmitEnquiryMutation();

  const submitted = Boolean(submittedEnquiry);

  const update = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };

    if (!payload.name || !payload.email || !payload.subject || !payload.message) {
      toast.error('Please fill all required fields.');
      return;
    }

    try {
      const res = await submitEnquiry(payload).unwrap();
      setSubmittedEnquiry(res.data || payload);
      toast.success(
        res.message || 'Message submitted successfully! We will get back to you within 24 hours.',
        { duration: 4000, icon: '⚡' }
      );
    } catch (err) {
      toast.error(err?.data?.message || 'Unable to send message. Please try again.');
    }
  };

  const handleReset = () => {
    setForm({ name: '', email: '', subject: '', message: '' });
    setSubmittedEnquiry(null);
  };

  return (
    <section className="relative w-full bg-[#fafafa] font-sans text-[#111827]">
      {/* Editorial Contact Hero Banner matching Shop & About Heroes */}
      <div className="relative w-full min-h-[290px] sm:min-h-[330px] lg:min-h-[370px] flex items-end bg-[#041a20] text-white overflow-hidden">
        <img
          src="/assets/contact-hero-banner.jpg"
          alt="BLCK Streetwear Contact Studio"
          className="absolute inset-0 w-full h-full object-cover object-[center_48%]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#041a20]/90 via-[#041a20]/35 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#041a20]/70 via-transparent to-[#041a20]/45 pointer-events-none"
          aria-hidden="true"
        />

        <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto relative z-10 pt-24 sm:pt-28 pb-8 sm:pb-10">
          <div className="max-w-xl">
            <span className="inline-block font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.18em] uppercase text-[#7CC5BE] mb-2.5">
              SAY WHAT'S UP / DIRECT DISPATCH
            </span>
            <h1 className="font-serif text-[clamp(44px,7vw,90px)] leading-[0.88] tracking-[-0.02em] text-white m-0">
              LET'S<br />
              <em className="text-[#7CC5BE] italic font-medium">TALK.</em>
            </h1>
            <p className="max-w-[440px] text-sm sm:text-base leading-[1.65] text-white/90 font-['Outfit',sans-serif] font-semibold mt-4 mb-0">
              Questions about a capsule drop, sizing, custom corporate orders or brand collaborations? Reach out directly.
            </p>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1460px] mx-auto px-4 sm:px-6 md:px-8 py-12 sm:py-16 md:py-20">
        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          
          {/* Left Column: Direct Contact Info & Official BLCK Logo Badge */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#112340] font-serif tracking-tight mb-8">
                DROP US<br />A LINE.
              </h2>

              <div className="space-y-6 sm:space-y-7">
                {/* Email Box */}
                <div className="flex items-start gap-4 p-4 rounded-xl bg-white border border-gray-200/80 hover:border-[#7CC5BE] transition-all duration-300 shadow-xs hover:shadow-md group">
                  <div className="w-11 h-11 rounded-lg bg-[#068F8F]/10 text-[#068F8F] flex items-center justify-center flex-shrink-0 group-hover:bg-[#068F8F] group-hover:text-white transition-colors">
                    <Mail size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-widest block">
                      Email Us
                    </span>
                    <a
                      href="mailto:Contact@blckofficial.com"
                      className="text-sm sm:text-base font-bold text-[#0f172a] hover:text-[#068F8F] transition-colors inline-flex items-center gap-1.5 mt-0.5"
                    >
                      Contact@blckofficial.com
                      <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </a>
                  </div>
                </div>

                {/* WhatsApp Box */}
                <div className="flex items-start gap-4 p-4 rounded-xl bg-white border border-gray-200/80 hover:border-[#25D366] transition-all duration-300 shadow-xs hover:shadow-md group">
                  <div className="w-11 h-11 rounded-lg bg-[#25D366]/15 text-[#25D366] flex items-center justify-center flex-shrink-0 group-hover:bg-[#25D366] group-hover:text-black transition-colors">
                    <MessageCircle size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-widest block">
                      WhatsApp Quick Chat
                    </span>
                    <a
                      href="https://wa.me/919899733351"
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm sm:text-base font-bold text-[#0f172a] hover:text-[#25D366] transition-colors inline-flex items-center gap-1.5 mt-0.5"
                    >
                      +91 98997 33351
                      <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </a>
                  </div>
                </div>

                {/* Location Box */}
                <div className="flex items-start gap-4 p-4 rounded-xl bg-white border border-gray-200/80 shadow-xs">
                  <div className="w-11 h-11 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center flex-shrink-0">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-widest block">
                      Studio Location
                    </span>
                    <p className="text-sm sm:text-base font-bold text-[#0f172a] mt-0.5">
                      India
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Official BLCK Logo Stamp / Card (Replaced the old "B" logo) */}
            <div className="mt-10 sm:mt-12 p-6 sm:p-7 rounded-2xl bg-[#041a20] border border-[#165863] text-white flex items-center justify-between shadow-xl group hover:border-[#7CC5BE] transition-all">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-[#7CC5BE]">
                  <Sparkles size={12} />
                  Official Studio
                </span>
                <p className="text-xs text-white/70 mt-1 font-sans">
                  Crafted with pride in India.
                </p>
              </div>

              {/* Official BLCK Wordmark Logo */}
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 group-hover:scale-105 transition-transform">
                <img
                  src="/assets/blck-wordmark.png"
                  alt="BLCK Logo"
                  className="h-8 sm:h-9 w-auto object-contain brightness-0 invert opacity-95"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Beautiful, Elevated Modern Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="p-8 sm:p-12 rounded-3xl bg-white border border-gray-200 shadow-xl flex flex-col items-start justify-center">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5 border border-emerald-200">
                  <CheckCircle2 size={32} />
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-1">
                  Submission Confirmed{submittedEnquiry?.enquiryCode ? ` · ${submittedEnquiry.enquiryCode}` : ''}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#112340] font-serif tracking-tight">
                  Thank You, {form.name || 'Friend'}!
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed mt-3 mb-8">
                  Your inquiry regarding <strong>"{form.subject}"</strong> has been safely received by our support desk. We will respond directly to <strong>{form.email}</strong> within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-3.5 rounded-xl bg-[#0f172a] hover:bg-[#068F8F] text-white text-xs font-extrabold tracking-wider uppercase transition-colors shadow-md"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <div className="p-6 sm:p-10 md:p-12 rounded-3xl bg-white border border-gray-200/90 shadow-xl">
                {/* Form Header */}
                <div className="mb-8">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7CC5BE]/15 text-[#068F8F] text-[11px] font-extrabold uppercase tracking-wider mb-2">
                    <Sparkles size={12} />
                    Direct Inquiry Desk
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#112340] font-serif tracking-tight">
                    Send a Message.
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1.5 leading-relaxed">
                    Leave your inquiry or feedback below and our support team will get back to you promptly.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Your Name */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                        Your Name <span className="text-[#068F8F]">*</span>
                      </label>
                      <div className="relative">
                        <input
                          required
                          name="name"
                          value={form.name}
                          onChange={update}
                          placeholder="e.g. Rushal Mehta"
                          className="w-full px-4 py-3 rounded-xl bg-[#f8fafc] border border-gray-200 text-sm text-[#0f172a] placeholder-gray-400 focus:outline-none focus:bg-white focus:border-[#068F8F] focus:ring-2 focus:ring-[#7CC5BE]/25 transition-all"
                        />
                      </div>
                    </div>

                    {/* Email Address */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                        Email Address <span className="text-[#068F8F]">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          required
                          name="email"
                          value={form.email}
                          onChange={update}
                          placeholder="you@example.com"
                          className="w-full px-4 py-3 rounded-xl bg-[#f8fafc] border border-gray-200 text-sm text-[#0f172a] placeholder-gray-400 focus:outline-none focus:bg-white focus:border-[#068F8F] focus:ring-2 focus:ring-[#7CC5BE]/25 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                      Subject <span className="text-[#068F8F]">*</span>
                    </label>
                    <input
                      required
                      name="subject"
                      value={form.subject}
                      onChange={update}
                      placeholder="e.g. Order Tracking, Custom Pack, or Sizing Advice"
                      className="w-full px-4 py-3 rounded-xl bg-[#f8fafc] border border-gray-200 text-sm text-[#0f172a] placeholder-gray-400 focus:outline-none focus:bg-white focus:border-[#068F8F] focus:ring-2 focus:ring-[#7CC5BE]/25 transition-all"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                      Message <span className="text-[#068F8F]">*</span>
                    </label>
                    <textarea
                      required
                      rows="5"
                      name="message"
                      value={form.message}
                      onChange={update}
                      placeholder="Tell us what you need help with..."
                      className="w-full px-4 py-3 rounded-xl bg-[#f8fafc] border border-gray-200 text-sm text-[#0f172a] placeholder-gray-400 focus:outline-none focus:bg-white focus:border-[#068F8F] focus:ring-2 focus:ring-[#7CC5BE]/25 transition-all resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto min-w-[200px] py-4 px-8 rounded-xl bg-[#0f172a] hover:bg-[#068F8F] active:scale-98 text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all shadow-lg hover:shadow-[0_10px_25px_rgba(6,143,143,0.3)] disabled:opacity-60 cursor-pointer"
                    >
                      <Send size={16} />
                      <span>{submitting ? 'Submitting Inquiry...' : 'Submit Message'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
