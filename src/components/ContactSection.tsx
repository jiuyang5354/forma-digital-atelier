import { useEffect, useState, type FormEvent } from 'react';
import { MagneticButton } from './MagneticButton';

interface ContactSectionProps {
  reducedMotion: boolean;
  onScrollTop: () => void;
}

const SCOPES = [
  'Spatial Web Flagship',
  '3D Sculpture & WebGL',
  'Exhibition Identity',
  'Design Engineering',
];

function formatCityTime(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZone,
    }).format(new Date());
  } catch {
    return '--:--:--';
  }
}

export function ContactSection({
  reducedMotion,
  onScrollTop,
}: ContactSectionProps) {
  const [zurichTime, setZurichTime] = useState(() => formatCityTime('Europe/Zurich'));
  const [tokyoTime, setTokyoTime] = useState(() => formatCityTime('Asia/Tokyo'));
  const [copied, setCopied] = useState(false);

  // Interactive Inquiry Form State (Full state coverage: idle / error / submitting / submitted)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedScope, setSelectedScope] = useState(SCOPES[0]);
  const [brief, setBrief] = useState('');
  const [formError, setFormError] = useState('');
  const [formState, setFormState] = useState<'idle' | 'submitting' | 'sent'>('idle');

  useEffect(() => {
    const id = window.setInterval(() => {
      setZurichTime(formatCityTime('Europe/Zurich'));
      setTokyoTime(formatCityTime('Asia/Tokyo'));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async () => {
    const address = 'atelier@forma-studio.ch';
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
    } catch {
      setCopied(true);
    }
    window.setTimeout(() => setCopied(false), 2600);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !email.includes('@')) {
      setFormError('Please provide your name and a valid studio or work email.');
      return;
    }
    if (brief.trim().length < 12) {
      setFormError('Please share a brief note about your commission timeline or vision.');
      return;
    }

    setFormError('');
    setFormState('submitting');

    window.setTimeout(() => {
      setFormState('sent');
    }, 680);
  };

  return (
    <section
      id="contact"
      className="contact-section"
      aria-labelledby="contact-heading"
    >
      <div className="container">
        <div className="section-header-bar">
          <div className="section-header-bar__index">
            <span className="section-header-bar__dot" aria-hidden="true" />
            <span className="mono-label">06 / 06</span>
          </div>
          <div className="section-header-bar__title">
            <span className="mono-label">COMMISSIONS &amp; DIALOGUE</span>
          </div>
          <div className="section-header-bar__meta">
            <span className="mono-label">Q1 — Q3 2027 AVAILABILITY</span>
          </div>
        </div>

        <div className="contact-grid">
          <div className="contact-invite">
            <h2 id="contact-heading" className="contact-invite__title">
              Commission a <em>spatial work.</em>
            </h2>
            <p className="contact-invite__copy">
              We partner with four to six cultural institutions, architectural
              practices, and design-led houses each year. Every engagement is
              led directly by our founding creative technologists.
            </p>

            <div className="contact-direct-row">
              <MagneticButton
                label={copied ? 'Copied: atelier@forma-studio.ch' : 'Copy Atelier Email'}
                variant="accent"
                arrow={copied ? '✓' : '↗'}
                onClick={handleCopyEmail}
                reducedMotion={reducedMotion}
                cursorTag="COPY"
              />
              <MagneticButton
                label="Return to Top"
                arrow="↑"
                onClick={onScrollTop}
                reducedMotion={reducedMotion}
                cursorTag="TOP"
              />
            </div>

            <div className="contact-studios">
              <div>
                <span className="mono-label">ZURICH ATELIER</span>
                <p style={{ marginTop: '6px', fontSize: '14px', color: 'var(--ink-secondary)' }}>
                  Talstrasse 82, 8001 Zürich
                </p>
                <div className="mono-value" style={{ marginTop: '6px' }}>
                  CET {zurichTime}
                </div>
              </div>
              <div>
                <span className="mono-label">TOKYO RESEARCH DESK</span>
                <p style={{ marginTop: '6px', fontSize: '14px', color: 'var(--ink-secondary)' }}>
                  Minami-Aoyama 5-7, Minato-ku
                </p>
                <div className="mono-value" style={{ marginTop: '6px' }}>
                  JST {tokyoTime}
                </div>
              </div>
            </div>
          </div>

          <div className="contact-form-wrap">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <span className="mono-label">PROJECT BRIEF INQUIRY</span>
              <span className="mono-label">RESPONSE &lt; 48H</span>
            </div>

            {formState === 'sent' ? (
              <div className="arch-form__success" role="status">
                <span className="mono-label" style={{ color: 'var(--accent)' }}>
                  TRANSMISSION REGISTERED
                </span>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.65rem',
                    fontWeight: 500,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Thank you, {name}.
                </h3>
                <p style={{ fontSize: '15px', color: 'var(--ink-secondary)' }}>
                  Your dossier note regarding <strong>{selectedScope}</strong> has
                  been archived for our Zurich &amp; Tokyo partners. We will respond
                  directly to <strong>{email}</strong>.
                </p>
                <div>
                  <MagneticButton
                    label="Send Another Inquiry"
                    arrow="+"
                    onClick={() => {
                      setName('');
                      setEmail('');
                      setBrief('');
                      setFormState('idle');
                    }}
                    reducedMotion={reducedMotion}
                  />
                </div>
              </div>
            ) : (
              <form className="arch-form" onSubmit={handleSubmit} noValidate>
                <div className="arch-field">
                  <label htmlFor="contact-name" className="mono-label">
                    01 / Name &amp; Organization
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    className="arch-input"
                    placeholder="Elena Vance — Kunsthalle"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={formState === 'submitting'}
                    required
                  />
                </div>

                <div className="arch-field">
                  <label htmlFor="contact-email" className="mono-label">
                    02 / Direct Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    className="arch-input"
                    placeholder="elena@institution.ch"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={formState === 'submitting'}
                    required
                  />
                </div>

                <div className="arch-field">
                  <span className="mono-label">03 / Spatial Discipline</span>
                  <div className="arch-scope-grid" role="radiogroup" aria-label="Commission Discipline">
                    {SCOPES.map((scope) => (
                      <button
                        key={scope}
                        type="button"
                        role="radio"
                        aria-checked={selectedScope === scope}
                        className={`arch-scope-btn${selectedScope === scope ? ' is-selected' : ''}`}
                        onClick={() => setSelectedScope(scope)}
                        disabled={formState === 'submitting'}
                      >
                        {scope}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="arch-field">
                  <label htmlFor="contact-brief" className="mono-label">
                    04 / Exhibition Brief &amp; Horizon
                  </label>
                  <textarea
                    id="contact-brief"
                    rows={3}
                    className="arch-input"
                    placeholder="Outline the spatial concept, target exhibition date, and key constraints..."
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    disabled={formState === 'submitting'}
                    required
                  />
                </div>

                {formError ? (
                  <div className="arch-form__error" role="alert">
                    {formError}
                  </div>
                ) : null}

                <div style={{ marginTop: '8px' }}>
                  <MagneticButton
                    type="submit"
                    label={formState === 'submitting' ? 'Registering Brief...' : 'Transmit Inquiry'}
                    variant="accent"
                    disabled={formState === 'submitting'}
                    reducedMotion={reducedMotion}
                    cursorTag="SEND"
                  />
                </div>
              </form>
            )}
          </div>
        </div>

        <footer className="footer-colophon" role="contentinfo">
          <span className="mono-label">© 2026 FORMA — DIGITAL ATELIER</span>
          <span className="mono-label">
            ZURICH · TOKYO — SPATIAL ARCHITECTURE &amp; PROCEDURAL CRAFT
          </span>
          <span className="mono-label">
            THREE.JS · R3F · CUSTOM GLSL · GSAP · LENIS
          </span>
        </footer>
      </div>
    </section>
  );
}
