import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { MEDICAL_DISCLAIMER_TEXT } from '../lib/defaults';

export function PrivacyPolicyPage() {
  return (
    <div>
      <SeoHead
        title="Privacy Policy | Solanki Hospital & Pre Medical Center"
        description="Privacy policy explaining how Solanki Hospital & Pre Medical Center handles appointment and enquiry information."
      />
      <PageHero
        kicker="Legal"
        title="Privacy Policy"
        description="How appointment requests, contact enquiries, and camp registrations are collected and safeguarded."
      />
      <div className="max-w-4xl mx-auto px-5 sm:px-6 lg:px-8 py-14 space-y-6 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
        <section>
          <h2 className="text-lg font-bold text-[#0B1F3A] mb-2">1. Information We Collect</h2>
          <p>
            When you submit an appointment request, camp registration, or contact enquiry, we collect only the details you enter (such as name, mobile number, age, gender, city, target recruitment category, preferred date/time, and optional message).
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-[#0B1F3A] mb-2">2. How Information Is Used</h2>
          <p>
            Submitted details are used solely by authorized hospital staff to coordinate appointments, respond to enquiries, and communicate camp updates. Personal contact details are never displayed publicly on this website.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-[#0B1F3A] mb-2">3. Data Storage &amp; Access</h2>
          <p>
            Form submissions are stored securely in Neon PostgreSQL through protected backend API routes with role-based access controls restricting read and management permissions strictly to authorized administrators.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-[#0B1F3A] mb-2">4. Contact for Data Requests</h2>
          <p>
            To request correction or removal of an enquiry or appointment record, please contact reception at +91 8104080258.
          </p>
        </section>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div>
      <SeoHead
        title="Terms & Conditions | Solanki Hospital & Pre Medical Center"
        description="Terms and conditions governing use of the Solanki Hospital & Pre Medical Center website and appointment request system."
      />
      <PageHero
        kicker="Legal"
        title="Terms & Conditions"
        description="General terms for using this website and submitting online appointment requests."
      />
      <div className="max-w-4xl mx-auto px-5 sm:px-6 lg:px-8 py-14 space-y-6 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
        <section>
          <h2 className="text-lg font-bold text-[#0B1F3A] mb-2">1. Informational Purpose</h2>
          <p>
            Content on this website provides general healthcare and pre-medical awareness information and does not constitute an emergency service, formal medical diagnosis, or binding recruitment guidance.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-[#0B1F3A] mb-2">2. Appointment Confirmation</h2>
          <p>
            Submitting an appointment request creates a pending booking reference. Actual consultation slots, physician availability, and applicable charges are confirmed by hospital reception.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-[#0B1F3A] mb-2">3. External Links</h2>
          <p>
            Links to official recruitment portals, Instagram, YouTube, WhatsApp, and Google Maps are provided for convenience. Solanki Hospital &amp; Pre Medical Center is not responsible for the policies or updates of external websites.
          </p>
        </section>
      </div>
    </div>
  );
}

export function MedicalDisclaimerPage() {
  return (
    <div>
      <SeoHead
        title="Medical Disclaimer | Solanki Hospital & Pre Medical Center"
        description="Important medical disclaimer regarding preliminary pre-medical assessments and recruitment board decisions."
      />
      <PageHero
        kicker="Compliance & Ethics"
        title="Medical Disclaimer"
        description="Please read carefully regarding preliminary pre-medical guidance and recruitment fitness standards."
      />
      <div className="max-w-4xl mx-auto px-5 sm:px-6 lg:px-8 py-14 space-y-6 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
        <div className="bg-[#EEF7F8] border border-[#0D7C85]/25 rounded-2xl p-6 text-[#0B1F3A] leading-relaxed">
          {MEDICAL_DISCLAIMER_TEXT}
        </div>
        <section>
          <h2 className="text-lg font-bold text-[#0B1F3A] mb-2">Emergency Notice</h2>
          <p>
            This website and its appointment request form are not intended for medical emergencies. In any acute or life-threatening emergency, immediately seek urgent hospital emergency care.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-[#0B1F3A] mb-2">Official Recruitment Standards</h2>
          <p>
            Candidates must always rely on the latest official notifications published by SSC, Indian Army, Indian Airforce, CAPF, CRPF, BSF, CISF, ITBP, SSB, Railway Recruitment Boards, or the relevant State Police recruitment authority.
          </p>
        </section>
      </div>
    </div>
  );
}
