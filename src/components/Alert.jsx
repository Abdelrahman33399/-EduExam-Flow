import { AlertIcon } from './Icons';

/** kind: 'error' (افتراضي) | 'info' | 'ok' | 'warn' */
export default function Alert({ title, children, kind = 'error' }) {
  const cls = kind === 'error' ? 'alert' : `alert alert--${kind}`;
  return (
    <div className={cls} role={kind === 'error' ? 'alert' : 'status'}>
      <AlertIcon />
      <div>
        {title && <strong>{title}</strong>}
        <div>{children}</div>
      </div>
    </div>
  );
}
