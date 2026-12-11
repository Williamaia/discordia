import markUrl from '../../assets/branding/logo-mark.svg'

type LogoVariant = 'horizontal' | 'mark'

interface LogoProps {
  variant?: LogoVariant
  className?: string
  titleAs?: 'h1' | 'span'
  showMark?: boolean
}

export function Logo({
  variant = 'horizontal',
  className,
  titleAs = 'span',
  showMark = true,
}: LogoProps) {
  const Title = titleAs
  if (variant === 'mark') {
    return (
      <span className={`vybe-logo vybe-logo-mark ${className ?? ''}`.trim()}>
        <img src={markUrl} alt="" />
        <Title className="vybe-word sr-only">VYBE</Title>
      </span>
    )
  }

  return (
    <span
      className={`vybe-logo vybe-logo-horizontal${showMark ? '' : ' is-wordmark'} ${className ?? ''}`.trim()}
    >
      {showMark && <img src={markUrl} alt="" className="vybe-logo-glyph" />}
      <span className="vybe-logo-type">
        <Title className="vybe-word" aria-label="VYBE">
          VYBE
        </Title>
        <span className="vybe-sub">SCREEN STREAM</span>
      </span>
    </span>
  )
}
