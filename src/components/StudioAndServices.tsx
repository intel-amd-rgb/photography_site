import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import type { CelebrationEventType, WeddingPhoto } from '../data/weddings';
import {
  validateInquiryForm,
  type InquiryFormValues,
  type InquiryRecord,
  type ValidationErrors,
} from '../utils/galleryMath';

interface StudioAndServicesProps {
  aboutPhoto: WeddingPhoto;
  selectedEventType: CelebrationEventType;
  framePresetSummary: string;
  savedInquiries: InquiryRecord[];
  onSelectCollection: (eventType: CelebrationEventType) => void;
  onSubmitInquiry: (record: InquiryRecord) => void;
  onOpen3DGallery: () => void;
  onOpenArchive: () => void;
  onJumpToSection: (sectionId: string) => void;
}

const SERVICES: {
  num: string;
  eventType: CelebrationEventType;
  title: string;
  subtitle: string;
  deliverables: string[];
  coverage: string;
}[] = [
  {
    num: '01',
    eventType: 'Wedding',
    title: 'Wedding Stories',
    subtitle: 'Full-weekend and single-day editorial wedding coverage.',
    deliverables: [
      'Two senior editorial photographers',
      'Curated color & monochrome gallery',
      'Museum layflat heirloom album proof',
    ],
    coverage: '10–16 hours · Worldwide',
  },
  {
    num: '02',
    eventType: 'Engagement',
    title: 'Engagement Sessions',
    subtitle: 'Architectural portraits and candid proposal storytelling.',
    deliverables: [
      'Pre-shoot creative direction & location scouting',
      'Fine-art digital collection in color & B&W',
      'Framed print preview in custom mat & finish',
    ],
    coverage: '2–4 hours · Destination ready',
  },
  {
    num: '03',
    eventType: 'Birthday Party',
    title: 'Birthday Soirées',
    subtitle: 'Candlelit milestone dinners, rooftop toasts, and private galas.',
    deliverables: [
      'Editorial documentary & direct-flash coverage',
      'Rapid 72-hour highlight preview set',
      'Archival online gallery for every guest',
    ],
    coverage: '4–8 hours · Evening events',
  },
];

export function StudioAndServices({
  aboutPhoto,
  selectedEventType,
  framePresetSummary,
  savedInquiries,
  onSelectCollection,
  onSubmitInquiry,
  onOpen3DGallery,
  onOpenArchive,
  onJumpToSection,
}: StudioAndServicesProps) {
  const [name, setName] = useState('');
  const [eventType, setEventType] = useState<CelebrationEventType>(selectedEventType);
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submittedRecord, setSubmittedRecord] = useState<InquiryRecord | null>(null);

  const handleChooseCollection = (type: CelebrationEventType) => {
    setEventType(type);
    onSelectCollection(type);
    const el = document.getElementById('inquire');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const pkg: InquiryFormValues['packageType'] =
      eventType === 'Engagement'
        ? 'Portrait Session'
        : eventType === 'Birthday Party'
          ? 'Evening Celebration'
          : 'Full Weekend';

    const values: InquiryFormValues = {
      name,
      email,
      date,
      location,
      eventType,
      packageType: pkg,
      notes:
        notes.trim().length > 0
          ? notes
          : `Planning a ${eventType.toLowerCase()} in ${location || 'a destination venue'}.`,
      framePresetSummary,
    };

    const validation = validateInquiryForm(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    const record: InquiryRecord = {
      ...values,
      id: `inq-${Date.now()}`,
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    onSubmitInquiry(record);
    setSubmittedRecord(record);
    setErrors({});
  };

  return (
    <>
      {/* Services & Collections */}
      <section id="services" className="w-full scroll-mt-16 border-b border-[#e4e4e0] bg-white px-5 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="max-w-2xl">
            <p className="text-[13px] text-[#666662]">Collections</p>
            <h2 className="mt-3 text-[#0a0a0a] leading-[1.06]">
              <span className="font-sans text-[clamp(1.9rem,3.4vw,2.9rem)] font-light tracking-[-0.02em]">
                Tailored for{' '}
              </span>
              <span className="font-display text-[clamp(2.2rem,4vw,3.4rem)] font-normal italic">
                every milestone.
              </span>
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 divide-y divide-[#e4e4e0] border-y border-[#e4e4e0] md:grid-cols-3 md:divide-y-0 md:divide-x">
            {SERVICES.map((svc) => (
              <div
                key={svc.num}
                className="flex flex-col justify-between py-10 md:px-8 md:first:pl-0 md:last:pr-0"
              >
                <div>
                  <p className="font-mono text-xs tabular-nums text-[#666662]">{svc.num}</p>
                  <h3 className="mt-3 font-display text-3xl font-medium italic text-[#0a0a0a]">
                    {svc.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#52524e]">{svc.subtitle}</p>

                  <ul className="mt-6 space-y-2.5 border-t border-[#ecece8] pt-5 text-[13px] text-[#2d2d2a]">
                    {svc.deliverables.map((item) => (
                      <li key={item} className="leading-snug">
                        — {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#ecece8] pt-5">
                  <span className="text-xs text-[#666662]">{svc.coverage}</span>
                  <button
                    type="button"
                    onClick={() => handleChooseCollection(svc.eventType)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0a0a0a] underline decoration-[#0a0a0a]/35 underline-offset-4 transition-colors hover:decoration-[#0a0a0a] whitespace-nowrap cursor-pointer"
                  >
                    <span>Select</span>
                    <ArrowUpRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About / Studio Philosophy — Monochrome Split */}
      <section
        id="about"
        className="w-full scroll-mt-16 border-b border-[#e4e4e0] bg-[#0a0a0a] px-5 py-20 text-white md:px-10 md:py-28"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="aspect-[4/5] w-full overflow-hidden bg-[#1a1a1a]">
              <img
                src={aboutPhoto.imageUrl}
                alt={aboutPhoto.alt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover grayscale contrast-[1.08]"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs tracking-[0.12em] text-[#a3a39e]">ABOUT THE STUDIO</p>
            <h2 className="mt-4 leading-[1.06] text-white">
              <span className="font-sans text-[clamp(2rem,3.6vw,3.1rem)] font-light tracking-[-0.02em]">
                Inspired by people,{' '}
              </span>
              <span className="block font-display text-[clamp(2.4rem,4.4vw,3.8rem)] font-normal italic">
                influenced by fashion.
              </span>
            </h2>

            <p className="mt-6 max-w-[54ch] text-[15px] leading-[1.75] text-[#d4d4cf]">
              Over a decade photographing celebrations across Europe and worldwide has taught us
              that the most enduring photographs live somewhere between quiet architectural calm
              and unscripted joy. Whether it is a three-day villa wedding, a rooftop proposal, or
              an intimate candlelit birthday dinner, we compose every frame to age gracefully in
              print and digital form.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => handleChooseCollection('Wedding')}
                className="inline-flex h-11 items-center gap-2 bg-white px-6 text-xs font-medium tracking-[0.02em] text-[#0a0a0a] transition-colors hover:bg-[#e5e5e0] cursor-pointer whitespace-nowrap"
              >
                <span>Start a Conversation</span>
                <ArrowUpRight size={14} />
              </button>

              <button
                type="button"
                onClick={onOpen3DGallery}
                className="border-b border-white/40 pb-1 text-xs font-medium text-white transition-colors hover:border-white cursor-pointer whitespace-nowrap"
              >
                Walk the 3D Gallery
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Danilo & Sharon Signature Inline Letter Inquiry Form */}
      <section id="inquire" className="w-full scroll-mt-16 border-b border-[#e4e4e0] bg-white px-5 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-[920px]">
          <p className="text-xs tracking-[0.1em] text-[#666662]">RESERVE YOUR DATE</p>
          <h2 className="mt-3 font-display text-[clamp(2.4rem,4.8vw,4rem)] font-normal italic leading-[1.05] text-[#0a0a0a]">
            Dear Atelier Solène,
          </h2>

          {submittedRecord ? (
            <div className="mt-10 border border-[#e4e4e0] bg-[#f8f8f6] p-8 md:p-10">
              <div className="flex h-11 w-11 items-center justify-center bg-[#0a0a0a] text-white">
                <Check size={20} />
              </div>
              <h3 className="mt-5 font-display text-3xl italic text-[#0a0a0a]">
                Thank you, {submittedRecord.name}.
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#52524e]">
                Your {submittedRecord.eventType.toLowerCase()} note for {submittedRecord.date} in{' '}
                {submittedRecord.location} has been saved. Our studio will respond to{' '}
                <span className="text-[#0a0a0a]">{submittedRecord.email}</span> within 48 hours.
              </p>
              <p className="mt-3 font-mono text-[11px] text-[#666662]">
                Preferred framing: {submittedRecord.framePresetSummary}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRecord(null);
                  setName('');
                  setEmail('');
                  setDate('');
                  setLocation('');
                  setNotes('');
                }}
                className="mt-6 h-10 border border-[#0a0a0a] px-5 text-xs font-medium text-[#0a0a0a] transition-colors hover:bg-[#0a0a0a] hover:text-white cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-10">
              <div className="space-y-6 font-display text-[clamp(1.35rem,2.5vw,2rem)] leading-[1.6] text-[#2d2d2a]">
                <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-2">
                  <span>My name is</span>
                  <input
                    type="text"
                    aria-label="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Clara & Matteo"
                    className="w-52 border-b border-[#0a0a0a]/45 bg-transparent pb-0.5 font-sans text-[15px] text-[#0a0a0a] placeholder:text-[#9c9c96] focus:border-[#0a0a0a] focus:outline-none sm:w-64"
                  />
                  <span>and I am planning a</span>
                  <select
                    aria-label="Celebration type"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value as CelebrationEventType)}
                    className="border-b border-[#0a0a0a]/45 bg-transparent pb-0.5 font-sans text-[15px] text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none cursor-pointer"
                  >
                    <option value="Wedding">Wedding</option>
                    <option value="Engagement">Engagement</option>
                    <option value="Birthday Party">Birthday Party</option>
                  </select>
                </p>

                <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-2">
                  <span>in</span>
                  <input
                    type="text"
                    aria-label="City or venue"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Lake Como, Italy"
                    className="w-52 border-b border-[#0a0a0a]/45 bg-transparent pb-0.5 font-sans text-[15px] text-[#0a0a0a] placeholder:text-[#9c9c96] focus:border-[#0a0a0a] focus:outline-none sm:w-64"
                  />
                  <span>on</span>
                  <input
                    type="date"
                    aria-label="Celebration date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="border-b border-[#0a0a0a]/45 bg-transparent pb-0.5 font-sans text-[15px] text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none"
                  />
                  <span>.</span>
                </p>

                <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-2">
                  <span>Please send your proposal to</span>
                  <input
                    type="email"
                    aria-label="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="clara@example.com"
                    className="w-60 border-b border-[#0a0a0a]/45 bg-transparent pb-0.5 font-sans text-[15px] text-[#0a0a0a] placeholder:text-[#9c9c96] focus:border-[#0a0a0a] focus:outline-none sm:w-72"
                  />
                  <span>.</span>
                </p>
              </div>

              <div className="mt-8">
                <label htmlFor="letter-notes" className="block text-xs text-[#666662]">
                  Optional note about your celebration
                </label>
                <textarea
                  id="letter-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Guest count, mood, favorite venues, or timeline details..."
                  className="mt-2 w-full border-b border-[#0a0a0a]/30 bg-transparent py-2 text-sm text-[#0a0a0a] placeholder:text-[#9c9c96] focus:border-[#0a0a0a] focus:outline-none"
                />
              </div>

              {Object.keys(errors).length > 0 && (
                <div className="mt-4 space-y-1 text-xs text-[#b91c1c]" role="alert">
                  {Object.values(errors).map((msg, i) => (
                    <p key={i}>{msg}</p>
                  ))}
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#ecece8] pt-6">
                <p className="font-mono text-[11px] text-[#666662]">
                  Attached frame finish: {framePresetSummary}
                </p>

                <button
                  type="submit"
                  className="inline-flex h-12 items-center gap-2 bg-[#0a0a0a] px-8 text-xs font-medium tracking-[0.04em] text-white transition-colors hover:bg-[#2a2a28] cursor-pointer"
                >
                  <span>Let’s Connect</span>
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </form>
          )}

          {savedInquiries.length > 0 && (
            <div className="mt-12 border-t border-[#e4e4e0] pt-6">
              <h3 className="text-xs font-medium text-[#666662]">
                Saved Requests ({savedInquiries.length})
              </h3>
              <ul className="mt-3 divide-y divide-[#ecece8]">
                {savedInquiries.slice(0, 3).map((inq) => (
                  <li
                    key={inq.id}
                    className="flex items-center justify-between gap-4 py-2.5 text-xs text-[#2d2d2a]"
                  >
                    <span className="truncate">
                      {inq.name} · {inq.eventType} · {inq.location}
                    </span>
                    <span className="shrink-0 font-mono tabular-nums text-[#666662]">
                      {inq.date}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Clean Minimalist Monochrome Footer */}
      <footer className="w-full bg-white px-5 py-14 md:px-10">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <p className="font-display text-3xl font-medium text-[#0a0a0a]">Atelier Solène</p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#666662]">
              Editorial wedding, engagement, and milestone photography studio available across
              Europe, North America, and worldwide destinations.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#52524e] md:col-span-4"
          >
            <button
              type="button"
              onClick={() => onJumpToSection('stories')}
              className="hover:text-[#0a0a0a] cursor-pointer"
            >
              Stories
            </button>
            <button
              type="button"
              onClick={() => onJumpToSection('portfolio')}
              className="hover:text-[#0a0a0a] cursor-pointer"
            >
              Portfolio
            </button>
            <button
              type="button"
              onClick={() => onJumpToSection('services')}
              className="hover:text-[#0a0a0a] cursor-pointer"
            >
              Services
            </button>
            <button
              type="button"
              onClick={onOpenArchive}
              className="hover:text-[#0a0a0a] cursor-pointer"
            >
              Archive
            </button>
            <button
              type="button"
              onClick={onOpen3DGallery}
              className="hover:text-[#0a0a0a] cursor-pointer"
            >
              3D Gallery
            </button>
          </nav>

          <div className="text-xs text-[#666662] md:col-span-3 md:text-right">
            <p className="text-[#0a0a0a]">studio@ateliersolene.com</p>
            <p className="mt-1">© {new Date().getFullYear()} Atelier Solène</p>
          </div>
        </div>
      </footer>
    </>
  );
}
