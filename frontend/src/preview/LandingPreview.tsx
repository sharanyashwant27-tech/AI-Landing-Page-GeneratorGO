import LandingPageRenderer from '../components/landing/LandingPageRenderer'
import type { LandingPageData } from '../types/landing'

interface Props {
  data: LandingPageData
  embedded?: boolean
}

export default function LandingPreview({ data, embedded = false }: Props) {
  return <LandingPageRenderer data={data} embedded={embedded} />
}
