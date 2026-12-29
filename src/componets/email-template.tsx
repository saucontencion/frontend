/* eslint-disable @next/next/no-head-element, @next/next/no-img-element -- plantilla de email HTML, no página de Next */
import * as React from 'react';

interface EmailTemplateProps {
  verificationUrl: string;
  /** Nombre de la persona (opcional) para saludar de forma personalizada */
  name?: string;
  /** URL absoluta del logo (ej. https://tu-app.com/logo-email.png) */
  logoUrl?: string;
}

const palette = {
  pageBg: '#F6F2EC',
  card: '#FFFFFF',
  headerBg: '#EAF4F0',
  sage: '#4E8F80',
  sageDark: '#3C7266',
  sageSoft: '#EEF6F3',
  lavender: '#8B7EC8',
  lavenderSoft: '#F3F0FA',
  peachSoft: '#FDF4EC',
  text: '#2F3E3A',
  muted: '#6B7C76',
  border: '#E4EBE7',
};

const fontFamily =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const styles: Record<string, React.CSSProperties> = {
  body: {
    margin: 0,
    padding: 0,
    backgroundColor: palette.pageBg,
    fontFamily,
    color: palette.text,
  },
  preheader: {
    display: 'none',
    maxHeight: 0,
    maxWidth: 0,
    overflow: 'hidden',
    opacity: 0,
    fontFamily,
  },
  wrapper: {
    width: '100%',
    backgroundColor: palette.pageBg,
    padding: '32px 16px',
  },
  card: {
    width: '100%',
    maxWidth: 600,
    margin: '0 auto',
    backgroundColor: palette.card,
    borderRadius: 24,
    overflow: 'hidden',
    border: `1px solid ${palette.border}`,
  },
  header: {
    backgroundColor: palette.headerBg,
    padding: '36px 24px 28px',
    textAlign: 'center',
  },
  logo: {
    display: 'block',
    margin: '0 auto 14px',
    borderRadius: '50%',
  },
  brandTag: {
    margin: 0,
    fontSize: 12,
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: palette.sageDark,
    fontWeight: 700,
  },
  content: {
    padding: '36px 40px 28px',
  },
  heading: {
    margin: '0 0 14px',
    fontSize: 26,
    lineHeight: 1.25,
    fontWeight: 700,
    color: palette.text,
    textAlign: 'center',
  },
  paragraph: {
    margin: '0 0 14px',
    fontSize: 16,
    lineHeight: 1.65,
    color: palette.text,
  },
  mutedParagraph: {
    margin: '0 0 14px',
    fontSize: 15,
    lineHeight: 1.65,
    color: palette.muted,
  },
  quoteBox: {
    margin: '22px 0',
    padding: '16px 20px',
    backgroundColor: palette.lavenderSoft,
    borderLeft: `4px solid ${palette.lavender}`,
    borderRadius: 12,
  },
  quoteText: {
    margin: 0,
    fontSize: 15,
    lineHeight: 1.6,
    color: palette.text,
    fontStyle: 'italic',
  },
  buttonWrap: {
    textAlign: 'center',
    padding: '10px 0 18px',
  },
  button: {
    display: 'inline-block',
    backgroundColor: palette.sage,
    color: '#FFFFFF',
    textDecoration: 'none',
    fontSize: 16,
    fontWeight: 700,
    padding: '15px 38px',
    borderRadius: 999,
    letterSpacing: '0.01em',
  },
  fallback: {
    margin: '0 0 6px',
    fontSize: 13,
    lineHeight: 1.6,
    color: palette.muted,
    textAlign: 'center' as const,
  },
  link: {
    color: palette.sageDark,
    wordBreak: 'break-all' as const,
    textDecoration: 'underline',
  },
  noteBox: {
    marginTop: 24,
    padding: '16px 20px',
    backgroundColor: palette.peachSoft,
    borderRadius: 12,
    border: `1px solid ${palette.border}`,
  },
  noteText: {
    margin: 0,
    fontSize: 14,
    lineHeight: 1.6,
    color: palette.text,
  },
  footer: {
    padding: '22px 40px 30px',
    textAlign: 'center',
    backgroundColor: palette.card,
    borderTop: `1px solid ${palette.border}`,
  },
  footerTitle: {
    margin: '0 0 6px',
    fontSize: 14,
    fontWeight: 700,
    color: palette.sageDark,
  },
  footerText: {
    margin: '0 0 8px',
    fontSize: 12,
    lineHeight: 1.6,
    color: palette.muted,
  },
};

export const EmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({
  verificationUrl,
  name,
  logoUrl,
}) => (
  <html lang="es">
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Te damos la bienvenida</title>
    </head>
    <body style={styles.body}>
      <div style={styles.preheader}>
        Verifica tu correo y empieza a cuidar de tu bienestar emocional.
      </div>

      <table
        role="presentation"
        width="100%"
        cellPadding={0}
        cellSpacing={0}
        border={0}
        style={styles.wrapper}
      >
        <tbody>
          <tr>
            <td align="center">
              <table
                role="presentation"
                width="100%"
                cellPadding={0}
                cellSpacing={0}
                border={0}
                style={styles.card}
              >
                <tbody>
                  {/* Cabecera con logo */}
                  <tr>
                    <td style={styles.header}>
                      {logoUrl ? (
                        <img
                          src={logoUrl}
                          alt="Logo"
                          width={84}
                          height={84}
                          style={styles.logo}
                        />
                      ) : null}
                      <p style={styles.brandTag}>
                        Salud mental · Apoyo · Contención emocional
                      </p>
                    </td>
                  </tr>

                  {/* Contenido principal */}
                  <tr>
                    <td style={styles.content}>
                      <h1 style={styles.heading}>
                        {name ? `Hola, ${name} 💚` : 'Te damos la bienvenida 💚'}
                      </h1>

                      <p style={styles.paragraph}>
                        Gracias por unirte a este espacio de bienestar emocional.
                        Dar el primer paso ya es un acto de cuidado contigo.
                      </p>

                      <p style={styles.paragraph}>
                        Aquí encontrarás un lugar tranquilo para expresarte,
                        escuchar y sentirte acompañado/a, sin prisas y sin
                        juicios. Solo falta un paso para empezar:
                      </p>

                      <div style={styles.quoteBox}>
                        <p style={styles.quoteText}>
                          “No tienes que estar bien todo el tiempo. Estamos aquí
                          para acompañarte, también en los días difíciles.”
                        </p>
                      </div>

                      <div style={styles.buttonWrap}>
                        <a
                          href={verificationUrl}
                          style={styles.button}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Verificar mi correo
                        </a>
                      </div>

                      <p style={styles.fallback}>
                        Si el botón no funciona, copia y pega este enlace en tu
                        navegador:
                        <br />
                        <a href={verificationUrl} style={styles.link}>
                          {verificationUrl}
                        </a>
                      </p>

                      <div style={styles.noteBox}>
                        <p style={styles.noteText}>
                          🔒 <strong>Tu privacidad importa:</strong> este enlace
                          es personal y caduca pronto. Si no creaste esta cuenta,
                          puedes ignorar este mensaje con tranquilidad.
                        </p>
                      </div>
                    </td>
                  </tr>

                  {/* Pie */}
                  <tr>
                    <td style={styles.footer}>
                      <p style={styles.footerTitle}>
                        Cuídate mucho. Estamos contigo.
                      </p>
                      <p style={styles.footerText}>
                        Este es un correo automático, no necesitas responder.
                      </p>
                      <p style={styles.footerText}>
                        © {new Date().getFullYear()} · Un espacio para tu
                        bienestar emocional
                      </p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
    </body>
  </html>
);
