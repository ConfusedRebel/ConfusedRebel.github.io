import type { ComponentType } from 'react';
import {
  BarChart3,
  Blocks,
  Box,
  Braces,
  CheckCircle2,
  Cpu,
  Database,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  Network,
  PanelsTopLeft,
  Server,
  Shield,
} from 'lucide-react';

export type FallbackIconComponent = ComponentType<{
  size?: number;
  strokeWidth?: number;
  'aria-hidden'?: boolean;
}>;

export const techFallbackIcons: Record<string, FallbackIconComponent> = {
  SQL: Database,
  NoSQL: Layers,
  Windows: PanelsTopLeft,
  'REST APIs': Network,
  BSD: Server,
  'BSD Jails': Box,
  Virtualization: Layers,
  Virtualización: Layers,
  NAS: HardDrive,
  OpenZFS: HardDrive,
  ServiceNow: Server,
  'Network Switches': Network,
  'Switches de red': Network,
  systemd: Server,
  'Tree-sitter': Braces,
  'System Architecture': Blocks,
  'Arquitectura de sistemas': Blocks,
  'Software Engineering & UML': GitBranch,
  'Ingeniería de software y UML': GitBranch,
  'Data Structures & Algorithms': Cpu,
  'Estructuras de datos y algoritmos': Cpu,
  'Networking Fundamentals': Globe,
  'Fundamentos de redes': Globe,
  'Information Security Fundamentals': Shield,
  'Fundamentos de seguridad informática': Shield,
  'Data Analysis': BarChart3,
  'Análisis de datos': BarChart3,
  'Software Testing': CheckCircle2,
  'Pruebas de software': CheckCircle2,
};

export const defaultTechFallbackIcon: FallbackIconComponent = Braces;
