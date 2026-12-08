'use client';

import { useState } from 'react';

export function Newsletter() {
  const [sent, setSent] = useState(false);

  return (
    <section className="mx-auto max-w-page px-6 py-14">
      <div className="mx-auto max-w-measure rounded-sm border border-line bg-card px-8 py-10 text-center">
        <p className="font-mono text-xs uppercase tracking-kicker text-accent">Týždenný list</p>
        <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">
          Jeden text týždenne. Nič viac.
        </h2>
        <p className="mx-auto mt-2 max-w-md leading-relaxed text-muted">
          Žiadne sledovanie, žiadne reklamy. Odhlásiť sa dá kedykoľvek jedným klikom.
        </p>

        {sent ? (
          <p className="mt-6 font-display text-lg italic text-ink">
            Ďakujeme — ozveme sa v utorok.
          </p>
        ) : (
          <form
            className="mx-auto mt-6 flex max-w-sm flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <label className="sr-only" htmlFor="email">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              required
              placeholder="vas@email.sk"
              className="flex-1 rounded-sm border border-line bg-paper px-4 py-2.5 font-sans text-ink outline-none placeholder:text-muted focus:border-accent"
            />
            <button
              type="submit"
              className="rounded-sm bg-ink px-5 py-2.5 font-mono text-xs uppercase tracking-kicker text-paper transition-colors hover:bg-accent"
            >
              Odoberať
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
