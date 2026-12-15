import { useRef, useState } from 'react';
import { z } from 'zod';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';
import { pushToast } from '@/store/slices/uiSlice';
import { AVAILABILITY_CONFIG } from '@/constants/portfolio';
import { cn } from '@/utils/formatters';
import { MotionReveal, SpotlightCard } from '@/animations/motionPrimitives';
import { useMotionPreference } from '@/hooks/useMotionPreference';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 characters).').max(100),
  email: z.string().trim().email('Please provide a valid email address.'),
  subject: z
    .string()
    .trim()
    .min(3, 'Please provide a brief subject (at least 3 characters).')
    .max(150),
  message: z
    .string()
    .trim()
    .min(10, 'Please include at least 10 characters in your message.')
    .max(3000, 'Message must be 3000 characters or fewer.'),
});

export function ContactSection({ settings }) {
  const dispatch = useDispatch();
  const { reducedMotion } = useMotionPreference();
  const mountedAtRef = useRef(Date.now());

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '', // Honeypot anti-spam trap
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState('');
  const [serverError, setServerError] = useState('');

  const availabilityKey = settings?.availabilityStatus || 'available';
  const availability = AVAILABILITY_CONFIG[availabilityKey] || AVAILABILITY_CONFIG.available;

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSubmittedMessage('');

    const parsed = contactSchema.safeParse({
      name: form.name,
      email: form.email,
      subject: form.subject,
      message: form.message,
    });

    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await portfolioApi.submitContact({
        ...parsed.data,
        website: form.website,
        formRenderedAt: mountedAtRef.current,
      });

      const confirmation =
        res?.message || 'Thank you for reaching out. Your inquiry has been recorded.';
      setSubmittedMessage(confirmation);
      setForm({ name: '', email: '', subject: '', message: '', website: '' });
      mountedAtRef.current = Date.now();
      dispatch(
        pushToast({
          variant: 'success',
          title: 'Message sent',
          message: confirmation,
        })
      );
    } catch (error) {
      const msg = extractErrorMessage(error, 'Unable to submit message right now.');
      setServerError(msg);
      dispatch(
        pushToast({
          variant: 'error',
          title: 'Submission failed',
          message: msg,
        })
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-14 sm:py-20 lg:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="08"
          eyebrow="Contact"
          title="Start a technical conversation."
          description="Send a project brief, full-stack role inquiry, or collaboration request directly."
        />

        <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-12 lg:gap-10">
          <MotionReveal className="min-w-0 space-y-6 md:col-span-5">
            <SpotlightCard hoverY={-3}>
              <div className="editorial-surface space-y-5 p-5 sm:p-7">
                <div className="space-y-2">
                  <p className="mono-label">Current Availability</p>
                  <div
                    className={cn(
                      'inline-flex flex-wrap items-center gap-2 rounded-[2px] border px-3 py-1.5 font-mono text-xs',
                      availability.badgeClass
                    )}
                  >
                    <span className="relative flex h-2 w-2 shrink-0">
                      {!reducedMotion && (
                        <motion.span
                          animate={{ scale: [1, 1.9, 1], opacity: [0.7, 0, 0.7] }}
                          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                          className={cn('absolute inset-0 rounded-full', availability.dotClass)}
                        />
                      )}
                      <span className={cn('relative h-2 w-2 rounded-full', availability.dotClass)} />
                    </span>
                    <span>{settings?.availabilityLabel || availability.label}</span>
                  </div>
                </div>

                {settings?.contactEmail && (
                  <div className="space-y-1.5 border-t border-charcoal-700 pt-5">
                    <p className="mono-label">Direct Email</p>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="inline-flex max-w-full items-center gap-2 break-all text-sm text-bone-100 hover:text-lime-accent sm:break-normal"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-lime-accent" />
                      <span>{settings.contactEmail}</span>
                    </a>
                  </div>
                )}

                {settings?.location && (
                  <div className="space-y-1.5 border-t border-charcoal-700 pt-5">
                    <p className="mono-label">Location</p>
                    <p className="inline-flex items-center gap-2 text-sm text-bone-300">
                      <MapPin className="h-4 w-4 shrink-0 text-bone-400" />
                      <span>{settings.location}</span>
                    </p>
                  </div>
                )}
              </div>
            </SpotlightCard>
          </MotionReveal>

          <MotionReveal delay={0.08} className="min-w-0 md:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="editorial-surface space-y-5 p-5 sm:p-7 lg:p-8"
            >
              {/* Honeypot field invisible to human users */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-website">Leave this field empty</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={handleChange('website')}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block font-mono text-xs text-bone-300">
                    Name <span className="text-lime-accent">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={handleChange('name')}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    placeholder="Your name"
                    className="h-11 w-full rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-3.5 text-sm text-bone-100 placeholder:text-bone-500 transition-colors focus:border-lime-accent focus:outline-none"
                  />
                  {errors.name && (
                    <p id="contact-name-error" className="text-xs text-red-400">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block font-mono text-xs text-bone-300">
                    Email <span className="text-lime-accent">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange('email')}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    placeholder="you@company.com"
                    className="h-11 w-full rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-3.5 text-sm text-bone-100 placeholder:text-bone-500 transition-colors focus:border-lime-accent focus:outline-none"
                  />
                  {errors.email && (
                    <p id="contact-email-error" className="text-xs text-red-400">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-subject" className="block font-mono text-xs text-bone-300">
                  Subject <span className="text-lime-accent">*</span>
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={handleChange('subject')}
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  placeholder="Full-Stack Engineering Opportunity or Project Inquiry"
                  className="h-11 w-full rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-3.5 text-sm text-bone-100 placeholder:text-bone-500 transition-colors focus:border-lime-accent focus:outline-none"
                />
                {errors.subject && (
                  <p id="contact-subject-error" className="text-xs text-red-400">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block font-mono text-xs text-bone-300">
                  Message <span className="text-lime-accent">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={handleChange('message')}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  placeholder="Share context, timeline, or technical scope..."
                  className="w-full rounded-[2px] border border-charcoal-700 bg-charcoal-950 p-3.5 text-sm text-bone-100 placeholder:text-bone-500 transition-colors focus:border-lime-accent focus:outline-none"
                />
                {errors.message && (
                  <p id="contact-message-error" className="text-xs text-red-400">
                    {errors.message}
                  </p>
                )}
              </div>

              {serverError && (
                <div
                  role="alert"
                  className="rounded-[2px] border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300"
                >
                  {serverError}
                </div>
              )}

              {submittedMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="status"
                  className="flex items-center gap-2 rounded-[2px] border border-lime-accent/40 bg-lime-accent/10 px-4 py-3 text-xs text-lime-accent"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{submittedMessage}</span>
                </motion.div>
              )}

              <div className="flex flex-col-reverse items-start justify-between gap-3 pt-1 sm:flex-row sm:items-center sm:gap-4">
                <span className="font-mono text-[11px] text-bone-500">
                  Validated &amp; rate-protected endpoint
                </span>
                <motion.div
                  whileHover={reducedMotion ? undefined : { y: -2, scale: 1.02 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  className="w-full sm:w-auto"
                >
                  <Button type="submit" variant="primary" disabled={submitting} className="w-full min-h-[44px] sm:w-auto">
                    <Send className="h-4 w-4" />
                    {submitting ? 'Sending...' : 'Send Message'}
                  </Button>
                </motion.div>
              </div>
            </form>
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}
