import type { ReactNode } from 'react';
import { trackLink } from '@/lib/track';
import { useToast } from './Toast';

interface Props {
  href: string | null | undefined;
  className?: string;
  children: ReactNode;
  /** Nome lido por leitores de tela quando o texto fica escondido no celular. */
  label?: string;
  /** Aviso mostrado quando o link ainda não foi cadastrado no admin. */
  pendingText?: string;
}

/**
 * Link externo que aparece mesmo sem destino cadastrado: sem href, o clique
 * avisa que o contato chega em breve em vez de abrir uma página quebrada.
 */
export function OutLink({ href, className, children, label, pendingText = 'Este contato será adicionado em breve.' }: Props) {
  const toast = useToast();
  if (href) {
    return (
      <a onClick={() => trackLink(href)} href={href} aria-label={label} className={className} {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" aria-label={label} className={`${className ?? ''} is-pending`} onClick={() => toast(pendingText)} title="Em breve">
      {children}
    </button>
  );
}
