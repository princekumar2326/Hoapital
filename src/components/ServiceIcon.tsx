import {
  Accessibility,
  Activity,
  AlignCenter,
  Award,
  BadgeCheck,
  ClipboardCheck,
  ClipboardList,
  Compass,
  Ear,
  Eye,
  FileCheck2,
  Footprints,
  Hand,
  HeartPulse,
  ScanEye,
  Shield,
  ShieldCheck,
  Smile,
  Stethoscope,
  UserCheck,
  Wind,
} from 'lucide-react';

const ICONS = {
  Accessibility,
  Activity,
  AlignCenter,
  Award,
  BadgeCheck,
  ClipboardCheck,
  ClipboardList,
  Compass,
  Ear,
  Eye,
  FileCheck2,
  Footprints,
  Hand,
  HeartPulse,
  ScanEye,
  Shield,
  ShieldCheck,
  Smile,
  Stethoscope,
  UserCheck,
  Wind,
};

export function ServiceIcon({ name, className = 'w-5 h-5' }: { name?: string; className?: string }) {
  const Icon = (name && name in ICONS ? ICONS[name as keyof typeof ICONS] : Stethoscope);
  return <Icon className={className} strokeWidth={1.75} />;
}
