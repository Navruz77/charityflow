// Disclaimer, the required prices credit, and a link to the status page.
export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-trust">
        <section className="footer-pillar">
          <span className="footer-pillar-mark" aria-hidden="true">
            ◇
          </span>
          <h2>Secure &amp; private</h2>
          <p>Your draft stays in this tab. You choose when to save a result to this browser or your account.</p>
        </section>
        <blockquote className="footer-quote">
          <p lang="ar" dir="rtl">
            مَثَلُ الَّذِينَ يُنْفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ
          </p>
          <p className="quote-reflection">A Qur’anic image of giving that grows in goodness.</p>
          <cite>Al-Baqarah 2:261</cite>
        </blockquote>
        <section className="footer-pillar">
          <span className="footer-pillar-mark" aria-hidden="true">
            ✦
          </span>
          <h2>Faith-centered planning</h2>
          <p>Thoughtful guidance to support your Zakat journey, one step at a time.</p>
        </section>
      </div>
      <div className="footer-bottom">
        <p className="disclaimer">
          CharityFlow gives an estimate to help you plan your own Zakat. It is not religious or
          financial advice. For your specific situation, please confirm with a qualified scholar.
        </p>
        <p className="muted">
          <a href="https://metalcharts.org" target="_blank" rel="noreferrer">
            Prices via metalcharts.org
          </a>{' '}
          · <a href="#/status">Price status</a>
        </p>
      </div>
    </footer>
  )
}
