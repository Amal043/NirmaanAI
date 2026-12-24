import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, ShieldAlert, X } from 'lucide-react';
import { PricingPlan } from './PricingSection';
import {
  ALLOWED_ROLES,
  validateContact,
  validateLoginIdentifier,
  validateName,
  validatePassword,
  validateRole,
} from '../utils/validation';
import { saveDemoSession } from '../utils/demoStorage';

interface ModalWrapperProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061C13]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E2EBE6] bg-white p-6 sm:p-7 arch-shadow-lg">
        <div className="flex items-start justify-between gap-4 border-b border-[#E2EBE6] pb-4">
          <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F] sm:text-xl">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg border border-[#E2EBE6] p-1.5 text-[#0A2E1F]/70 transition-colors hover:bg-[#F7FAF8] hover:text-[#0A2E1F] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
};

interface DemoAccessModalProps {
  isOpen: boolean;
  selectedPlan: PricingPlan | null;
  onClose: () => void;
}

export const DemoAccessModal: React.FC<DemoAccessModalProps> = ({
  isOpen,
  selectedPlan,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [role, setRole] = useState<string>(ALLOWED_ROLES[0]);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSubmitted(false);
    }
  }, [isOpen, selectedPlan]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const nameErr = validateName(name);
    if (nameErr) {
      setError(nameErr);
      return;
    }

    const contactErr = validateContact(contact);
    if (contactErr) {
      setError(contactErr);
      return;
    }

    const roleErr = validateRole(role);
    if (roleErr) {
      setError(roleErr);
      return;
    }

    setError(null);
    saveDemoSession({
      active: true,
      planName: selectedPlan ? `${selectedPlan.name} (${selectedPlan.price}${selectedPlan.period})` : 'Pro AI Guard Demo',
      audience: selectedPlan?.audience ?? 'homeowners',
      role: role.trim(),
      activatedAt: new Date().toISOString(),
    });
    setSubmitted(true);
  };

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title="Payment Gateway Integration Coming in Final Phase — Activate Free Demo Access"
    >
      {submitted ? (
        <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-5 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#10B981]" />
          <h3 className="mt-3 font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0A2E1F]">
            Free Demo Access Activated
          </h3>
          <p className="mt-1.5 text-sm text-[#0A2E1F]/75">
            Your workspace preview for{' '}
            <span className="font-semibold text-[#0A2E1F]">
              {selectedPlan ? selectedPlan.name : 'NirmaanAI'}
            </span>{' '}
            is ready. No billing or card details were collected.
          </p>
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              to="/dashboard"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#059669]"
            >
              Open Workspace Shell
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E2EBE6] bg-white px-5 py-2.5 text-sm font-semibold text-[#0A2E1F] hover:bg-[#F7FAF8] cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {selectedPlan && (
            <div className="rounded-xl border border-[#E2EBE6] bg-[#F7FAF8] px-4 py-3 text-xs text-[#0A2E1F]/80">
              Selected Plan:{' '}
              <span className="font-semibold text-[#0A2E1F]">
                {selectedPlan.name} ({selectedPlan.price}
                {selectedPlan.period})
              </span>{' '}
              — Free Phase 1 Preview
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="demo-name"
              className="block text-xs font-semibold text-[#0A2E1F]"
            >
              Full Name
            </label>
            <input
              id="demo-name"
              type="text"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] bg-white px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none transition-colors focus:border-[#10B981]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="demo-contact"
              className="block text-xs font-semibold text-[#0A2E1F]"
            >
              Phone Number or Email
            </label>
            <input
              id="demo-contact"
              type="text"
              maxLength={120}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="+91 98765 43210 or name@example.com"
              className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] bg-white px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none transition-colors focus:border-[#10B981]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="demo-role"
              className="block text-xs font-semibold text-[#0A2E1F]"
            >
              Your Role
            </label>
            <select
              id="demo-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] bg-white px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none transition-colors focus:border-[#10B981]"
            >
              {ALLOWED_ROLES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <p className="text-[11px] leading-relaxed text-[#0A2E1F]/60">
            Zero-PII local preview: your contact details are validated in-memory
            and are not stored in browser storage.
          </p>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#10B981] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#059669] cursor-pointer"
          >
            Activate Free Demo Access
          </button>
        </form>
      )}
    </ModalWrapper>
  );
};

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [validated, setValidated] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setValidated(false);
      setPassword('');
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idErr = validateLoginIdentifier(identifier);
    if (idErr) {
      setError(idErr);
      return;
    }

    const passErr = validatePassword(password);
    if (passErr) {
      setError(passErr);
      return;
    }

    setError(null);
    setPassword('');
    setValidated(true);
  };

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title="Sign in to NirmaanAI"
    >
      {validated ? (
        <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-5 text-center">
          <Lock className="mx-auto h-9 w-9 text-[#10B981]" />
          <h3 className="mt-3 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0A2E1F]">
            Phase 1 Auth Shell Verified
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#0A2E1F]/75">
            Secure JWT &amp; OTP authentication connects in Phase 2. No
            credentials were stored in your browser. You can explore the
            workspace shell right now.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              to="/dashboard"
              onClick={onClose}
              className="rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#059669]"
            >
              Go to Workspace
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="login-identifier"
              className="block text-xs font-semibold text-[#0A2E1F]"
            >
              Phone Number or Email
            </label>
            <input
              id="login-identifier"
              type="text"
              maxLength={120}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="+91 98765 43210 or name@company.in"
              className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] bg-white px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none transition-colors focus:border-[#10B981]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-[#0A2E1F]"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="mt-1.5 w-full rounded-xl border border-[#E2EBE6] bg-white px-3.5 py-2.5 text-sm text-[#0A2E1F] outline-none transition-colors focus:border-[#10B981]"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#0A2E1F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#11422D] cursor-pointer"
          >
            Continue to Workspace
          </button>
        </form>
      )}
    </ModalWrapper>
  );
};

export type LegalDocType = 'privacy' | 'terms' | null;

interface LegalModalProps {
  docType: LegalDocType;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ docType, onClose }) => {
  const isPrivacy = docType === 'privacy';
  const title = isPrivacy ? 'Privacy Policy (India Construction Data)' : 'Terms of Use & AI Verification Disclaimer';

  return (
    <ModalWrapper isOpen={docType !== null} onClose={onClose} title={title}>
      {isPrivacy ? (
        <div className="space-y-3 text-sm leading-relaxed text-[#0A2E1F]/80">
          <p>
            <strong className="text-[#0A2E1F]">1. DPDP Act Alignment:</strong>{' '}
            NirmaanAI processes site blueprints (2D Nakshas), GPS-locked
            progress photographs, voice notes, and material challans solely for
            authorized construction project tracking in accordance with India&apos;s
            Digital Personal Data Protection (DPDP) Act, 2023.
          </p>
          <p>
            <strong className="text-[#0A2E1F]">2. Site Ownership &amp; Access:</strong>{' '}
            All uploaded drawings, attendance logs, and daily progress reports
            remain the property of the project owner or contracting entity.
            GPS metadata is captured strictly at the moment of site photo
            submission to prevent backdated or off-site uploads.
          </p>
          <p>
            <strong className="text-[#0A2E1F]">3. Phase 1 Preview Notice:</strong>{' '}
            In this Phase 1 frontend preview, no personal data, phone numbers,
            or passwords are transmitted to external servers or stored in
            browser storage.
          </p>
        </div>
      ) : (
        <div className="space-y-3 text-sm leading-relaxed text-[#0A2E1F]/80">
          <p>
            <strong className="text-[#0A2E1F]">1. AI Verification Advisory:</strong>{' '}
            NirmaanAI&apos;s visual progress percentages, Green/Amber/Red room
            statuses, and cement/steel mismatch alerts are automated decision-support
            indicators. They do not replace statutory structural engineering
            inspections or licensed architect sign-offs.
          </p>
          <p>
            <strong className="text-[#0A2E1F]">2. Material &amp; Payroll Records:</strong>{' '}
            Challan logs, dihadi payroll calculations, and contractor advance
            khatas depend on accurate supervisor inputs and should be reconciled
            with physical invoices before final settlement.
          </p>
          <p>
            <strong className="text-[#0A2E1F]">3. Demo &amp; Billing Terms:</strong>{' '}
            Phase 1 offers non-commercial demo access only. Payment gateway
            processing and commercial SLAs will be activated in the final
            release phase.
          </p>
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl bg-[#0A2E1F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#11422D] cursor-pointer"
        >
          Close
        </button>
      </div>
    </ModalWrapper>
  );
};
