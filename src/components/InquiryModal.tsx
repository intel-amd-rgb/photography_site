import { useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import {
  validateInquiryForm,
  type InquiryFormValues,
  type InquiryRecord,
  type ValidationErrors,
} from '../utils/galleryMath';

interface InquiryModalProps {
  initialNote?: string;
  initialEventType?: InquiryFormValues['eventType'];
  framePresetSummary?: string;
  savedInquiries: InquiryRecord[];
  onClose: () => void;
  onSubmitInquiry: (record: InquiryRecord) => void;
}

export function InquiryModal({
  initialNote = '',
  initialEventType = 'Wedding',
  framePresetSummary,
  savedInquiries,
  onClose,
  onSubmitInquiry,
}: InquiryModalProps) {
  const [values, setValues] = useState<InquiryFormValues>({
    name: '',
    email: '',
    date: '',
    location: '',
    eventType: initialEventType,
    packageType:
      initialEventType === 'Engagement'
        ? 'Portrait Session'
        : initialEventType === 'Birthday Party'
          ? 'Evening Celebration'
          : 'Full Weekend',
    notes: initialNote,
    framePresetSummary,
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [justSubmitted, setJustSubmitted] = useState<InquiryRecord | null>(null);

  const handleChange = <K extends keyof InquiryFormValues>(key: K, value: InquiryFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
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
    setJustSubmitted(record);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Celebration date inquiry"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="thin-scroll relative max-h-[92vh] w-full max-w-[580px] overflow-y-auto border border-[#d8d8d3] bg-white p-6 md:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inquiry modal"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center border border-[#d8d8d3] text-[#0a0a0a] transition-colors hover:border-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white cursor-pointer"
        >
          <X size={16} />
        </button>

        {justSubmitted ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center bg-[#0a0a0a] text-white">
              <Check size={22} />
            </div>
            <h2 className="mt-5 font-display text-3xl font-medium italic text-[#0a0a0a]">
              Inquiry Received
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#52524e]">
              Thank you, {justSubmitted.name}. Your {justSubmitted.eventType.toLowerCase()} date
              request for {justSubmitted.date} in {justSubmitted.location} has been saved locally.
              Our studio replies within 48 hours.
            </p>
            {justSubmitted.framePresetSummary && (
              <p className="mt-3 font-mono text-[11px] text-[#666662]">
                Frame preference: {justSubmitted.framePresetSummary}
              </p>
            )}
            <div className="mt-7 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="bg-[#0a0a0a] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#2a2a28] cursor-pointer"
              >
                Return to Portfolio
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-xs tracking-[0.12em] uppercase text-[#666662]">Contact · Inquiries</p>
            <h2 className="mt-1 font-display text-4xl font-normal italic text-[#0a0a0a]">
              Dear Atelier Solène,
            </h2>
            <p className="mt-1.5 text-sm text-[#52524e]">
              Share your celebration details and preferred finish so we can send tailored coverage
              and heirloom print pricing.
            </p>

            {framePresetSummary && (
              <p className="mt-3 border-t border-[#ecece8] pt-2.5 font-mono text-[11px] text-[#52524e]">
                Attached frame style: {framePresetSummary}
              </p>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-name" className="block text-xs text-[#40403c]">
                    Your Name(s)
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    value={values.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Clara & Matteo"
                    className="mt-1.5 h-10 w-full border border-[#d8d8d3] bg-white px-3 text-sm text-[#0a0a0a] placeholder:text-[#9c9c96] focus:border-[#0a0a0a]"
                  />
                  {errors.name && <p className="mt-1 text-xs text-[#b91c1c]">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="inq-email" className="block text-xs text-[#40403c]">
                    Email Address
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    value={values.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="clara@example.com"
                    className="mt-1.5 h-10 w-full border border-[#d8d8d3] bg-white px-3 text-sm text-[#0a0a0a] placeholder:text-[#9c9c96] focus:border-[#0a0a0a]"
                  />
                  {errors.email && <p className="mt-1 text-xs text-[#b91c1c]">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-event" className="block text-xs text-[#40403c]">
                    Celebration Type
                  </label>
                  <select
                    id="inq-event"
                    value={values.eventType}
                    onChange={(e) =>
                      handleChange('eventType', e.target.value as InquiryFormValues['eventType'])
                    }
                    className="mt-1.5 h-10 w-full border border-[#d8d8d3] bg-white px-3 text-sm text-[#0a0a0a] focus:border-[#0a0a0a]"
                  >
                    <option value="Wedding">Wedding</option>
                    <option value="Engagement">Engagement</option>
                    <option value="Birthday Party">Birthday Party</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="inq-package" className="block text-xs text-[#40403c]">
                    Coverage Preference
                  </label>
                  <select
                    id="inq-package"
                    value={values.packageType}
                    onChange={(e) =>
                      handleChange(
                        'packageType',
                        e.target.value as InquiryFormValues['packageType']
                      )
                    }
                    className="mt-1.5 h-10 w-full border border-[#d8d8d3] bg-white px-3 text-sm text-[#0a0a0a] focus:border-[#0a0a0a]"
                  >
                    <option value="Full Weekend">Full Weekend Coverage</option>
                    <option value="Wedding Day">Single Wedding Day</option>
                    <option value="Intimate Elopement">Intimate Elopement</option>
                    <option value="Portrait Session">Engagement Portrait Session</option>
                    <option value="Evening Celebration">Birthday Dinner / Soirée</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-date" className="block text-xs text-[#40403c]">
                    Celebration Date
                  </label>
                  <input
                    id="inq-date"
                    type="date"
                    value={values.date}
                    onChange={(e) => handleChange('date', e.target.value)}
                    className="mt-1.5 h-10 w-full border border-[#d8d8d3] bg-white px-3 text-sm text-[#0a0a0a] focus:border-[#0a0a0a]"
                  />
                  {errors.date && <p className="mt-1 text-xs text-[#b91c1c]">{errors.date}</p>}
                </div>

                <div>
                  <label htmlFor="inq-location" className="block text-xs text-[#40403c]">
                    City or Venue
                  </label>
                  <input
                    id="inq-location"
                    type="text"
                    value={values.location}
                    onChange={(e) => handleChange('location', e.target.value)}
                    placeholder="Paris, London, or Lake Como"
                    className="mt-1.5 h-10 w-full border border-[#d8d8d3] bg-white px-3 text-sm text-[#0a0a0a] placeholder:text-[#9c9c96] focus:border-[#0a0a0a]"
                  />
                  {errors.location && (
                    <p className="mt-1 text-xs text-[#b91c1c]">{errors.location}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="inq-notes" className="block text-xs text-[#40403c]">
                  Tell Us About Your Celebration
                </label>
                <textarea
                  id="inq-notes"
                  rows={3}
                  value={values.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  placeholder="Share guest count, setting, and what drew you to Atelier Solène..."
                  className="mt-1.5 w-full border border-[#d8d8d3] bg-white px-3 py-2 text-sm text-[#0a0a0a] placeholder:text-[#9c9c96] focus:border-[#0a0a0a]"
                />
                {errors.notes && <p className="mt-1 text-xs text-[#b91c1c]">{errors.notes}</p>}
              </div>

              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center bg-[#0a0a0a] text-xs font-medium tracking-wide text-white transition-colors hover:bg-[#2a2a28] cursor-pointer"
              >
                Send Date Inquiry
              </button>
            </form>

            {savedInquiries.length > 0 && (
              <div className="mt-7 border-t border-[#ecece8] pt-5">
                <h3 className="text-xs font-medium text-[#666662]">
                  Your Saved Requests ({savedInquiries.length})
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {savedInquiries.slice(0, 3).map((inq) => (
                    <li
                      key={inq.id}
                      className="flex items-center justify-between border-b border-[#ecece8] pb-2 text-xs text-[#40403c]"
                    >
                      <span className="truncate">
                        {inq.name} · {inq.eventType || 'Wedding'} · {inq.location}
                      </span>
                      <span className="ml-3 shrink-0 font-mono tabular-nums text-[#666662]">
                        {inq.date}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
