import * as React from 'react';

interface EmailTemplateProps {
  verificationUrl: string;
}

export const EmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({
  verificationUrl,
}) => (
  <div>
    <h1>Verifica tu correo</h1>
    <p>Haz clic en el siguiente enlace para verificar tu cuenta:</p>
    <a href={verificationUrl}>Verificar correo</a>
  </div>
);
