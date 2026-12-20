import type {
  FaqItem,
  GalleryItem,
  RecruitmentCategoryName,
  RecruitmentGuide,
  ServiceItem,
  SiteSettings,
} from './types';

export const HOSPITAL_PHOTOS = {
  image1:
    'https://lh3.googleusercontent.com/grass-cs/AL4_8Wg9hYHAIaHyd0M9UNtEYD_HwYM8iRlXKadLJsbCqJ4RW8puVgzdexWXiKjNS-NDhyeEcaVIEEPAwz3pLpG4mxwTOmmlJWvG8WMgwHf5adCpcNrVjnDjc4C7aM1Z_1zhxWoGbnS5=s680-w680-h510-rw',
  image2:
    'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb6KRv6BLTtQHj1uR0NCSAMnOFkPQ3qJHr-rUveb2iZjYjRd7VFCtJ0zGgQXXKfaHg1v8XBoVzqzYbXPFbJHexWnhlNlDHvx8mMd_55rI_KicokQALfxMP9hfviZssGoXHP-4DBW=s680-w680-h510-rw',
  image3:
    'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb7fA-RzjVcfBilG6FL75SPzFBZZkTGIUt9_nne3ODbh_ZoWK4BALilce2DqBFPby6xayFGAqIN8Q2Afaug1pGux8esX9gMXCTkWusyun4Q7esIfPK0ttfcAi8Xid6jD2LGhXx8=s680-w680-h510-rw',
  image4:
    'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb5A9DrjRnEBP9JmpO7v0a1p5Ddkc1WZatP906AtBplCXX1rwwKMY76vMRWHAB1BHei-xSyk8dcUTiIpIAdHViLncH3cbZXyafiPNIOphE85nhA0mP5XQ1X7wCPiVOCnqkHx68r8OA=s680-w680-h510-rw',
  image5:
    'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb6raAlkggm646aRUY0fcWekwkmsX1ONIn2AGrCwtBkmFxGshQnxdQJd4rpdTwL8rUnB0F19pKsvFcOp4MG68IC9BVh_UybXWxt_PdXb-aWuUVEYTT3pKqiv5ipCfiLBfxTNTb3-3U7fMOGB=w141-h236-n-k-no-nu',
  image6: 'https://img.magicpin.com/10114721_store_images_20.webp',
};

export const BRAND_IMAGES = {
  heroDoctor: HOSPITAL_PHOTOS.image1,
  hospitalExterior: HOSPITAL_PHOTOS.image1,
  examRoom: HOSPITAL_PHOTOS.image2,
  medicalCamp: HOSPITAL_PHOTOS.image3,
  defenceBanner: HOSPITAL_PHOTOS.image4,
  eyeEntDiagnostic: HOSPITAL_PHOTOS.image6,
};

export const MEDICAL_DISCLAIMER_TEXT =
  'Solanki Hospital & Pre Medical Center provides medical services and pre-medical guidance subject to actual service availability and qualified professional assessment. Pre-medical assessments do not guarantee selection or fitness in any recruitment examination. Final medical fitness is determined exclusively by the authorized medical board under the applicable official recruitment standards. Medical treatment decisions must be made in consultation with qualified medical professionals.';

export const DEFAULT_SETTINGS: SiteSettings = {
  hospitalName: 'Solanki Hospital & Pre Medical Center',
  tagline: 'Your Dream, Our Responsibility',
  phone: '8104080258',
  whatsapp: '918104080258',
  email: '',
  address: 'Kakua, Gwalior Road, Rohta, Agra, Uttar Pradesh, India',
  openingHours: 'Confirm clinic hours with reception by calling 8104080258',
  instagramUrl: 'https://www.instagram.com/solanki_pre_medical_hospital/',
  youtubeUrl: 'https://www.youtube.com/@MahipalSingh-mk4br',
  instagramFollowersText: '4,137+',
  youtubeSubscribersText: '15.9K+',
  youtubeVideosText: '866+',
  googleMapsEmbedUrl: '',
  googleMapsDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Kakua+Gwalior+Road+Rohta+Agra+Uttar+Pradesh+India',
};

export const RECRUITMENT_OPTIONS: RecruitmentCategoryName[] = [
  'SSC GD',
  'Army',
  'Airforce',
  'CAPF',
  'CRPF',
  'BSF',
  'CISF',
  'ITBP',
  'SSB',
  'Police',
  'RPF',
  'Other',
];

export const GALLERY_CATEGORIES = [
  'All',
  'Hospital Photos',
  'Medical Checkups',
  'Medical Camps',
  'Patient Awareness',
  'Hospital Events',
  'Medical Team',
] as const;

export const DEFAULT_PRE_MEDICAL_SERVICES: ServiceItem[] = [
  {
    id: 'pm-ssc-gd',
    title: 'SSC GD Pre-Medical Checkup',
    category: 'pre-medical',
    iconName: 'ShieldCheck',
    description:
      'Preliminary physical and clinical screening designed to help SSC GD aspirants understand potential concerns before their official medical board.',
    order: 1,
    published: true,
  },
  {
    id: 'pm-army',
    title: 'Army Pre-Medical Checkup',
    category: 'pre-medical',
    iconName: 'Award',
    description:
      'Structured pre-recruitment health review covering vision, ENT, posture, dental hygiene, and general fitness awareness for Army candidates.',
    order: 2,
    published: true,
  },
  {
    id: 'pm-airforce',
    title: 'Airforce Medical Guidance',
    category: 'pre-medical',
    iconName: 'Compass',
    description:
      'Informational guidance and preliminary clinical observations for aspirants preparing for Airforce recruitment medical stages.',
    order: 3,
    published: true,
  },
  {
    id: 'pm-capf',
    title: 'CAPF Medical Checkup',
    category: 'pre-medical',
    iconName: 'ClipboardCheck',
    description:
      'Comprehensive preliminary evaluation helping CAPF candidates review general health indicators ahead of authorized board assessments.',
    order: 4,
    published: true,
  },
  {
    id: 'pm-crpf',
    title: 'CRPF Medical Guidance',
    category: 'pre-medical',
    iconName: 'FileCheck2',
    description:
      'Pre-medical consultation focusing on awareness of common examination areas relevant to CRPF recruitment candidates.',
    order: 5,
    published: true,
  },
  {
    id: 'pm-bsf',
    title: 'BSF Medical Guidance',
    category: 'pre-medical',
    iconName: 'Shield',
    description:
      'Preliminary review and medical advice to help BSF applicants address treatable health questions in consultation with doctors.',
    order: 6,
    published: true,
  },
  {
    id: 'pm-cisf',
    title: 'CISF Medical Guidance',
    category: 'pre-medical',
    iconName: 'UserCheck',
    description:
      'Individual health screening guidance supporting CISF aspirants preparing for their formal recruitment medical process.',
    order: 7,
    published: true,
  },
  {
    id: 'pm-itbp',
    title: 'ITBP Medical Guidance',
    category: 'pre-medical',
    iconName: 'Activity',
    description:
      'Preliminary clinical assessment and health guidance tailored for candidates preparing for ITBP recruitment.',
    order: 8,
    published: true,
  },
  {
    id: 'pm-ssb',
    title: 'SSB Medical Guidance',
    category: 'pre-medical',
    iconName: 'Stethoscope',
    description:
      'Awareness-focused pre-medical evaluation to help SSB aspirants recognize areas requiring qualified specialist consultation.',
    order: 9,
    published: true,
  },
  {
    id: 'pm-rpf-police',
    title: 'RPF and Police Medical Guidance',
    category: 'pre-medical',
    iconName: 'BadgeCheck',
    description:
      'General medical checkup and pre-examination consultation for Railway Protection Force and State Police recruitment candidates.',
    order: 10,
    published: true,
  },
];

export const DEFAULT_EXAMINATION_SERVICES: ServiceItem[] = [
  {
    id: 'ex-eye',
    title: 'Eye Examination',
    category: 'examination',
    iconName: 'Eye',
    description: 'Preliminary visual acuity and eye health screening with guidance on follow-up ophthalmological consultation.',
    order: 1,
    published: true,
  },
  {
    id: 'ex-color',
    title: 'Colour Vision Assessment',
    category: 'examination',
    iconName: 'ScanEye',
    description: 'Basic colour perception screening using standard clinical plates to help candidates understand their visual profile.',
    order: 2,
    published: true,
  },
  {
    id: 'ex-ear',
    title: 'Ear & Hearing Examination',
    category: 'examination',
    iconName: 'Ear',
    description: 'Preliminary ear canal, tympanic membrane, and basic hearing awareness checkup.',
    order: 3,
    published: true,
  },
  {
    id: 'ex-dental',
    title: 'Dental Examination',
    category: 'examination',
    iconName: 'Smile',
    description: 'Oral hygiene, tooth alignment, and general dental health review highlighting concerns worth treating early.',
    order: 4,
    published: true,
  },
  {
    id: 'ex-chest',
    title: 'Chest Examination',
    category: 'examination',
    iconName: 'HeartPulse',
    description: 'Preliminary chest wall symmetry, respiratory comfort, and auscultation review.',
    order: 5,
    published: true,
  },
  {
    id: 'ex-knock-knee',
    title: 'Knock Knee Assessment',
    category: 'examination',
    iconName: 'Accessibility',
    description: 'Observational lower-limb alignment check to identify potential genu valgum concerns for specialist review.',
    order: 6,
    published: true,
  },
  {
    id: 'ex-flat-foot',
    title: 'Flat Foot Assessment',
    category: 'examination',
    iconName: 'Footprints',
    description: 'Preliminary plantar arch inspection and posture awareness guidance.',
    order: 7,
    published: true,
  },
  {
    id: 'ex-varicose',
    title: 'Varicose Veins Assessment',
    category: 'examination',
    iconName: 'Activity',
    description: 'Visual and clinical screening for prominent superficial leg veins to recommend timely vascular consultation.',
    order: 8,
    published: true,
  },
  {
    id: 'ex-dns-ent',
    title: 'DNS / ENT Assessment',
    category: 'examination',
    iconName: 'Wind',
    description: 'Preliminary nasal septum, throat, and sinus evaluation for early awareness of ENT concerns.',
    order: 9,
    published: true,
  },
  {
    id: 'ex-spine',
    title: 'Spine & Posture Assessment',
    category: 'examination',
    iconName: 'AlignCenter',
    description: 'Observational spinal curvature and shoulder-symmetry evaluation for general postural health.',
    order: 10,
    published: true,
  },
  {
    id: 'ex-wrist',
    title: 'Wrist and Joint Movement Assessment',
    category: 'examination',
    iconName: 'Hand',
    description: 'Range-of-motion observation for wrists, elbows, and major joints during routine physical evaluation.',
    order: 11,
    published: true,
  },
  {
    id: 'ex-general',
    title: 'General Body Fitness Assessment',
    category: 'examination',
    iconName: 'ClipboardList',
    description: 'Broad baseline review covering vitals, BMI context, skin inspection, and general wellness guidance.',
    order: 12,
    published: true,
  },
];

export const DEFAULT_TREATMENTS: ServiceItem[] = [
  {
    id: 'tr-varicose-veins',
    title: 'Varicose Veins',
    category: 'treatment',
    description:
      'Enlarged, twisted superficial veins typically affecting the lower limbs. Consultation covers conservative management and referral options subject to clinical evaluation.',
    availabilityNote: 'Availability subject to confirmation at the hospital',
    order: 1,
    published: true,
  },
  {
    id: 'tr-piles',
    title: 'Piles',
    category: 'treatment',
    description:
      'Swollen veins in the lower rectum or anus. Qualified clinicians advise on dietary measures, medical therapy, or further procedural evaluation as appropriate.',
    availabilityNote: 'Availability subject to confirmation at the hospital',
    order: 2,
    published: true,
  },
  {
    id: 'tr-dns',
    title: 'DNS',
    category: 'treatment',
    description:
      'Deviated Nasal Septum can affect airflow or cause recurring sinus discomfort. ENT consultation evaluates symptoms and appropriate next steps.',
    availabilityNote: 'Availability subject to confirmation at the hospital',
    order: 3,
    published: true,
  },
  {
    id: 'tr-pilonidal-sinus',
    title: 'Pilonidal Sinus',
    category: 'treatment',
    description:
      'A small tract or cyst near the tailbone that may become inflamed or infected. Individual clinical assessment guides hygiene and medical care.',
    availabilityNote: 'Availability subject to confirmation at the hospital',
    order: 4,
    published: true,
  },
  {
    id: 'tr-tympanoplasty',
    title: 'Tympanoplasty',
    category: 'treatment',
    description:
      'An educational overview of surgical eardrum evaluation and repair options discussed strictly with a qualified ENT specialist after diagnostic testing.',
    availabilityNote: 'Availability subject to confirmation at the hospital',
    order: 5,
    published: true,
  },
  {
    id: 'tr-eye-laser',
    title: 'Eye Laser Procedures',
    category: 'treatment',
    description:
      'Information on refractive vision correction options. Recruitment eligibility rules regarding eye procedures vary by force and official notification.',
    availabilityNote: 'Confirm current recruitment rules before any procedure',
    order: 6,
    published: true,
  },
  {
    id: 'tr-knock-knees',
    title: 'Knock Knees',
    category: 'treatment',
    description:
      'Lower-limb alignment condition where the knees angle inward. Orthopedic consultation assesses degree, posture factors, and suitable guidance.',
    availabilityNote: 'Availability subject to confirmation at the hospital',
    order: 7,
    published: true,
  },
  {
    id: 'tr-cubitus-valgus',
    title: 'Cubitus Valgus',
    category: 'treatment',
    description:
      'An outward angle of the forearm when the arm is extended. Clinical review clarifies individual anatomy and whether specialist opinion is warranted.',
    availabilityNote: 'Availability subject to confirmation at the hospital',
    order: 8,
    published: true,
  },
  {
    id: 'tr-gynecomastia',
    title: 'Gynecomastia',
    category: 'treatment',
    description:
      'Benign enlargement of male breast tissue. Confidential medical consultation differentiates physiological findings from conditions requiring further evaluation.',
    availabilityNote: 'Availability subject to confirmation at the hospital',
    order: 9,
    published: true,
  },
  {
    id: 'tr-varicocele',
    title: 'Varicocele',
    category: 'treatment',
    description:
      'Enlargement of veins within the scrotum. Urological or surgical consultation evaluates grade, symptoms, and appropriate evidence-based options.',
    availabilityNote: 'Availability subject to confirmation at the hospital',
    order: 10,
    published: true,
  },
  {
    id: 'tr-hydrocele',
    title: 'Hydrocele',
    category: 'treatment',
    description:
      'Fluid collection around a testicle causing painless or mild swelling. Diagnosis and care plans are decided only after proper clinical examination.',
    availabilityNote: 'Availability subject to confirmation at the hospital',
    order: 11,
    published: true,
  },
  {
    id: 'tr-hernia',
    title: 'Hernia',
    category: 'treatment',
    description:
      'Protrusion of tissue through a weak spot in the abdominal wall or groin. Early surgical consultation helps assess risks and individualized management.',
    availabilityNote: 'Availability subject to confirmation at the hospital',
    order: 12,
    published: true,
  },
];

export const DEFAULT_RECRUITMENT_GUIDES: RecruitmentGuide[] = [
  {
    slug: 'ssc-gd',
    name: 'SSC GD',
    summary: 'Preliminary pre-medical awareness and clinical review for Staff Selection Commission Constable (GD) aspirants.',
    checkupNotes:
      'Commonly reviewed areas include general physical wellness, vision and colour perception screening, ENT, dental hygiene, chest symmetry, posture, lower-limb alignment, and skin/vein observations. Candidates must always verify official standards in the latest SSC GD recruitment notification.',
    officialNotificationUrl: 'https://ssc.gov.in/',
    lastVerifiedDate: 'Update via Admin Dashboard',
    published: true,
  },
  {
    slug: 'army',
    name: 'Indian Army',
    summary: 'Preliminary pre-recruitment medical checkup and consultation supporting Indian Army aspirants.',
    checkupNotes:
      'Reviews focus on general health awareness across eyes, ears, nose, throat, dental status, musculoskeletal alignment, flat foot, knock knee, and surgical history questions. Final standards are governed strictly by the official Army medical board.',
    officialNotificationUrl: 'https://joinindianarmy.nic.in/',
    lastVerifiedDate: 'Update via Admin Dashboard',
    published: true,
  },
  {
    slug: 'airforce',
    name: 'Indian Airforce',
    summary: 'Informational pre-medical guidance helping Airforce candidates understand general health evaluation areas.',
    checkupNotes:
      'Airforce medical assessments depend heavily on specific branch and entry notification rules. Our preliminary checkups provide general health awareness only; candidates should consult official IAF recruitment documentation for branch-specific medical criteria.',
    officialNotificationUrl: 'https://indianairforce.nic.in/',
    lastVerifiedDate: 'Update via Admin Dashboard',
    published: true,
  },
  {
    slug: 'capf',
    name: 'CAPF',
    summary: 'Preliminary health checkup guidance for Central Armed Police Forces recruitment aspirants.',
    checkupNotes:
      'Covers general baseline checks and awareness across vision, ENT, dental, joint mobility, and posture. Official CAPF medical guidelines issued by the recruiting authority remain the sole binding reference.',
    officialNotificationUrl: 'https://www.mha.gov.in/',
    lastVerifiedDate: 'Update via Admin Dashboard',
    published: true,
  },
  {
    slug: 'crpf',
    name: 'CRPF',
    summary: 'Pre-medical screening guidance for Central Reserve Police Force candidates.',
    checkupNotes: 'Preliminary awareness checks covering vision, hearing, ENT, dental, and general musculoskeletal observations. Refer to the latest official CRPF notification for exact criteria.',
    officialNotificationUrl: 'https://crpf.gov.in/',
    lastVerifiedDate: 'Update via Admin Dashboard',
    published: true,
  },
  {
    slug: 'bsf',
    name: 'BSF',
    summary: 'Preliminary consultation and physical health awareness for Border Security Force applicants.',
    checkupNotes: 'General outpatient screening to help candidates identify health questions early before their scheduled official BSF medical board.',
    officialNotificationUrl: 'https://bsf.gov.in/',
    lastVerifiedDate: 'Update via Admin Dashboard',
    published: true,
  },
  {
    slug: 'cisf',
    name: 'CISF',
    summary: 'Pre-medical awareness checkup guidance for Central Industrial Security Force aspirants.',
    checkupNotes: 'Preliminary checks on general health, vision, hearing, dental condition, and posture. Always cross-check requirements in the official CISF recruitment notice.',
    officialNotificationUrl: 'https://www.cisf.gov.in/',
    lastVerifiedDate: 'Update via Admin Dashboard',
    published: true,
  },
  {
    slug: 'itbp',
    name: 'ITBP',
    summary: 'Preliminary health screening awareness for Indo-Tibetan Border Police recruitment candidates.',
    checkupNotes: 'General medical evaluation covering baseline wellness and early consultation for common concerns. Official ITBP medical boards determine final eligibility.',
    officialNotificationUrl: 'https://recruitment.itbpolice.nic.in/',
    lastVerifiedDate: 'Update via Admin Dashboard',
    published: true,
  },
  {
    slug: 'ssb',
    name: 'SSB',
    summary: 'Medical awareness consultations for Sashastra Seema Bal recruitment aspirants.',
    checkupNotes: 'Informational screening designed to prepare candidates with clearer awareness of general health before formal board examination.',
    officialNotificationUrl: 'https://ssbrectt.gov.in/',
    lastVerifiedDate: 'Update via Admin Dashboard',
    published: true,
  },
  {
    slug: 'state-police',
    name: 'State Police',
    summary: 'General pre-medical checkup and wellness consultation for State Police recruitment candidates.',
    checkupNotes: 'Covers routine outpatient observations including vision, dental, hearing, and physical posture. Standards vary by state recruitment board notification.',
    officialNotificationUrl: '',
    lastVerifiedDate: 'Update via Admin Dashboard',
    published: true,
  },
  {
    slug: 'rpf',
    name: 'RPF',
    summary: 'Preliminary health checkup awareness for Railway Protection Force recruitment aspirants.',
    checkupNotes: 'Routine vision, colour perception, ENT, and general physical evaluation for awareness ahead of the authorized railway medical examination.',
    officialNotificationUrl: '',
    lastVerifiedDate: 'Update via Admin Dashboard',
    published: true,
  },
  {
    slug: 'group-d',
    name: 'Group D',
    summary: 'General baseline health screening and medical guidance for Group D recruitment candidates.',
    checkupNotes: 'Preliminary review of general fitness, vision, and baseline health indicators prior to official departmental medical examinations.',
    officialNotificationUrl: '',
    lastVerifiedDate: 'Update via Admin Dashboard',
    published: true,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What is a Pre-Medical Checkup?',
    answer:
      'A pre-medical checkup is a preliminary clinical review conducted before an official recruitment medical examination. It helps candidates understand general health observations and seek timely consultation with qualified medical professionals where needed. It is not an official fitness certificate.',
    order: 1,
    published: true,
  },
  {
    id: 'faq-2',
    question: 'Is SSC GD Pre-Medical Guidance Available?',
    answer:
      'Yes. Solanki Hospital & Pre Medical Center provides preliminary medical screening and guidance for SSC GD aspirants. Always cross-check exact eligibility criteria against the latest official SSC notification.',
    order: 2,
    published: true,
  },
  {
    id: 'faq-3',
    question: 'Do You Provide Army Medical Guidance?',
    answer:
      'Yes, preliminary medical evaluations and awareness consultations are available for candidates preparing for Indian Army recruitment. Final medical fitness is decided exclusively by the authorized Army medical board.',
    order: 3,
    published: true,
  },
  {
    id: 'faq-4',
    question: 'How Can I Book an Appointment?',
    answer:
      'You can book directly through the Book Appointment page on this website to receive a reference number, call us on 8104080258, or send an enquiry via WhatsApp.',
    order: 4,
    published: true,
  },
  {
    id: 'faq-5',
    question: 'Where Is Solanki Hospital Located?',
    answer:
      'We are located at Kakua, Gwalior Road, Rohta, Agra, Uttar Pradesh, India.',
    order: 5,
    published: true,
  },
  {
    id: 'faq-6',
    question: 'What Medical Examinations Are Available?',
    answer:
      'Available preliminary screenings include eye examination, colour vision assessment, ear and hearing checkup, dental review, chest examination, knock knee and flat foot assessments, varicose veins check, DNS/ENT screening, spine and posture review, wrist/joint movement check, and general body fitness assessment.',
    order: 6,
    published: true,
  },
  {
    id: 'faq-7',
    question: 'Do You Provide Medical Treatment?',
    answer:
      'We provide educational information and consultation pathways for various conditions including varicose veins, piles, DNS, pilonidal sinus, hernia, hydrocele, and others, strictly subject to actual service availability at the hospital and qualified clinical assessment.',
    order: 7,
    published: true,
  },
  {
    id: 'faq-8',
    question: 'How Can I Contact Your Team?',
    answer:
      'Call 8104080258, message us on WhatsApp using the link on our Contact page, or submit the online enquiry form for a callback from our reception desk.',
    order: 8,
    published: true,
  },
  {
    id: 'faq-9',
    question: 'How Can I Register for Medical Camps?',
    answer:
      'Visit the Medical Camps page to view announced dates and submit your registration online. When no camp is currently scheduled, upcoming camp announcements are posted there and on our official social channels.',
    order: 9,
    published: true,
  },
];

export const SUPPLIED_HOSPITAL_GALLERY: GalleryItem[] = [
  {
    id: 'hospital-photo-1',
    title: 'Solanki Hospital & Pre Medical Center — Photo 1',
    category: 'Hospital Photos',
    imageUrl: HOSPITAL_PHOTOS.image1,
    caption: 'Owner-supplied photograph of Solanki Hospital & Pre Medical Center, Agra.',
    isRepresentative: false,
    published: true,
  },
  {
    id: 'hospital-photo-2',
    title: 'Solanki Hospital & Pre Medical Center — Photo 2',
    category: 'Hospital Photos',
    imageUrl: HOSPITAL_PHOTOS.image2,
    caption: 'Owner-supplied facility photograph, Agra.',
    isRepresentative: false,
    published: true,
  },
  {
    id: 'hospital-photo-3',
    title: 'Solanki Hospital & Pre Medical Center — Photo 3',
    category: 'Hospital Photos',
    imageUrl: HOSPITAL_PHOTOS.image3,
    caption: 'Owner-supplied photograph of the center.',
    isRepresentative: false,
    published: true,
  },
  {
    id: 'hospital-photo-4',
    title: 'Solanki Hospital & Pre Medical Center — Photo 4',
    category: 'Hospital Photos',
    imageUrl: HOSPITAL_PHOTOS.image4,
    caption: 'Owner-supplied photograph of the center.',
    isRepresentative: false,
    published: true,
  },
  {
    id: 'hospital-photo-5',
    title: 'Solanki Hospital & Pre Medical Center — Photo 5',
    category: 'Hospital Photos',
    imageUrl: HOSPITAL_PHOTOS.image5,
    caption: 'Owner-supplied vertical view photograph.',
    isRepresentative: false,
    published: true,
  },
  {
    id: 'hospital-photo-6',
    title: 'Solanki Hospital & Pre Medical Center — Photo 6',
    category: 'Hospital Photos',
    imageUrl: HOSPITAL_PHOTOS.image6,
    caption: 'Owner-supplied photograph from business listing.',
    isRepresentative: false,
    published: true,
  },
];

export const REPRESENTATIVE_GALLERY_ITEMS: GalleryItem[] = SUPPLIED_HOSPITAL_GALLERY;
