import { Navbar } from '@/components/navbar';
import { ButtonLink } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function ProjectNotFound() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-screen flex-col items-center justify-center px-6 pt-[var(--nav-h)] text-center">
        <span className="bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-[72px] font-black leading-none text-transparent dark:from-indigo-400 dark:to-purple-400 sm:text-[96px]">
          404
        </span>
        <h1 className="mt-4 text-[22px] font-bold text-ink sm:text-[26px]">
          This project doesn&apos;t exist
        </h1>
        <p className="mt-2 max-w-md text-[14px] leading-relaxed text-muted">
          It may have been removed, unpublished, or the link is out of date.
        </p>
        <ButtonLink href="/#projects" className="mt-8">
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </ButtonLink>
      </main>
    </>
  );
}
