import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-border py-7">
      <div className="container text-center text-sm text-muted">
        <p className="font-mono text-red">CaixaLike</p>
        <p className="mt-2">
          © {new Date().getFullYear()} — Portal de Pagamentos ·
          <a
            href={`https://wa.me/5547984459259`}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            (47) 98445-9259
          </a>{' '}
          ·
          <a
            href="https://www.instagram.com/caixalike/"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            @caixalike
          </a>{' '}
          ·
          <Link href="/privacidade/" className="transition-colors hover:text-white">
            Privacidade
          </Link>{' '}
          ·
          <Link href="/termos/" className="transition-colors hover:text-white">
            Termos
          </Link>
        </p>
      </div>
    </footer>
  );
}
