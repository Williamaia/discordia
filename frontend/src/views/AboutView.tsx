import { Logo } from '../components/Logo/Logo'

export function AboutView() {
  return (
    <section className="panel-card" data-testid="about-view">
      <Logo variant="horizontal" />
      <h2>VYBE — Screen Stream</h2>
      <p>
        Aplicativo desktop para compartilhar tela em tempo real. Your Screen. Your Vibe.
      </p>
    </section>
  )
}
