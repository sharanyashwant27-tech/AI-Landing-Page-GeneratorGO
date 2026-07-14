import {
  BoltIcon,
  CloudArrowUpIcon,
  CpuChipIcon,
  DevicePhoneMobileIcon,
  PaintBrushIcon,
  PuzzlePieceIcon,
  ServerIcon,
  SparklesIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  GlobeAltIcon,
  HeartIcon,
  StarIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline'
import type { ComponentType, SVGProps } from 'react'

const iconMap: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  bolt: BoltIcon,
  cpu: CpuChipIcon,
  'cloud-arrow-up': CloudArrowUpIcon,
  'device-phone-mobile': DevicePhoneMobileIcon,
  'paint-brush': PaintBrushIcon,
  'puzzle-piece': PuzzlePieceIcon,
  server: ServerIcon,
  sparkles: SparklesIcon,
  rocket: RocketLaunchIcon,
  shield: ShieldCheckIcon,
  chart: ChartBarIcon,
  globe: GlobeAltIcon,
  heart: HeartIcon,
  star: StarIcon,
  check: CheckCircleIcon,
}

export function getIcon(name: string): ComponentType<SVGProps<SVGSVGElement>> {
  return iconMap[name] || SparklesIcon
}
