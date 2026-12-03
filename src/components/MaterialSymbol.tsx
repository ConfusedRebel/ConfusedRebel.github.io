import type { ComponentType } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Check,
  Code2,
  Copy,
  Database,
  Download,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Menu,
  Moon,
  Network,
  Play,
  Search,
  SearchX,
  Server,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Terminal,
  Wrench,
  X,
  Zap,
} from 'lucide-react';

type LucideIcon = ComponentType<{
  size?: number;
  strokeWidth?: number;
  className?: string;
  'aria-hidden'?: boolean;
}>;

const symbolIcons: Record<string, LucideIcon> = {
  arrow_forward: ArrowRight,
  arrow_outward: ArrowUpRight,
  auto_awesome: Sparkles,
  bar_chart: BarChart3,
  bolt: Zap,
  build: Wrench,
  check: Check,
  close: X,
  code: Code2,
  content_copy: Copy,
  dark_mode: Moon,
  database: Database,
  dns: Server,
  download: Download,
  hub: Network,
  layers: Layers,
  light_mode: Sun,
  location_on: MapPin,
  mail: Mail,
  menu: Menu,
  play_arrow: Play,
  school: GraduationCap,
  search: Search,
  search_off: SearchX,
  smartphone: Smartphone,
  terminal: Terminal,
  tune: SlidersHorizontal,
  work: Briefcase,
};

export function MaterialSymbol({
  name,
  size = 18,
  filled = false,
  weight = 500,
  className = '',
}: {
  name: string;
  size?: number;
  filled?: boolean;
  weight?: 400 | 500 | 600;
  className?: string;
}) {
  const Icon = symbolIcons[name];
  if (!Icon) return null;

  const strokeWidth = weight === 600 ? 2.25 : filled ? 2 : 1.85;

  return (
    <span className={`ms-icon${className ? ` ${className}` : ''}`} aria-hidden="true">
      <Icon size={size} strokeWidth={strokeWidth} aria-hidden={true} />
    </span>
  );
}
