import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui';

export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md mx-auto bg-paper dark:bg-[#122B23] border border-ink/15 dark:border-paper/15 rounded-sheet p-8 shadow-notice space-y-5">
        <div className="w-12 h-12 rounded-full bg-marigold flex items-center justify-center mx-auto border-2 border-ink shadow-pin">
          <span className="font-mono font-black text-ink text-sm">404</span>
        </div>

        <h1 className="font-display font-black text-2xl lg:text-3xl text-ink dark:text-paper tracking-tight">
          This notice was taken down.
        </h1>

        <p className="text-xs text-sage leading-relaxed max-w-xs mx-auto">
          The requested micro-gig notice has expired, was filled, or was removed from the neighbourhood board.
        </p>

        <div className="pt-2">
          <Link to="/">
            <Button variant="primary" size="md" className="text-xs font-bold">
              Return to the Board →
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
