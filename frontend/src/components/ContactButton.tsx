import { mailUrl, whatsappUrl } from '@/lib/format';
import { MailIcon, WhatsAppIcon } from './Icons';
import { OutLink } from './OutLink';
import { useSite } from './SiteChrome';

interface Props {
  /** Mensagem pronta, sem a saudação. */
  message: string;
  label: string;
  className: string;
  hideLabelOnPhone?: boolean;
}

/** Botão principal de contato: WhatsApp quando houver número; senão, e-mail. */
export function ContactButton({ message, label, className, hideLabelOnPhone }: Props) {
  const { data: site } = useSite();
  const text = `Olá, ${site?.broker_name ?? 'Maria Tereza'}! ${message}`;
  const wa = whatsappUrl(site, text);
  const mail = mailUrl(site, text);
  const byMail = !wa && !!mail;
  return (
    <OutLink label={byMail ? label.replace("Chamar no WhatsApp", "Mandar e-mail") : label} href={wa ?? mail} className={className} pendingText="O WhatsApp será adicionado em breve.">
      {byMail ? <MailIcon /> : <WhatsAppIcon />}
      <span className={hideLabelOnPhone ? 'hide-sm' : undefined}>{byMail ? label.replace('Chamar no WhatsApp', 'Mandar e-mail') : label}</span>
    </OutLink>
  );
}
