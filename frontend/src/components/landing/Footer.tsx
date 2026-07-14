import type { LandingPageData } from '../../types/landing'
import { usePageTheme } from '../../themes/PageThemeContext'

interface Props {
  data: LandingPageData['footer']
}

export default function Footer({ data }: Props) {
  const theme = usePageTheme()

  return (
    <footer
      className="border-t px-6 py-12"
      style={{
        borderColor: theme.glassBorder,
        background: theme.glassBg,
        backdropFilter: 'blur(12px)',
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
        <p className="text-sm" style={{ color: theme.mutedColor }}>
          {data.copyright}
        </p>
        {data.links && data.links.length > 0 && (
          <div className="flex gap-6">
            {data.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm transition-all duration-300 hover:opacity-100"
                style={{ color: theme.mutedColor }}
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </footer>
  )
}
