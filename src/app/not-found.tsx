import { ArrowRight } from 'lucide-react';
import { PageHeader, SlabButton } from '@/components/brand/ui';

export default function NotFound() {
  return (
    <PageHeader ground="eye" eyebrow="404" title={<>This page could not be <b>found.</b></>} part="visor" gear={{ teeth: 8, at: 'left' }}>
      <SlabButton href="/" icon={<ArrowRight className="size-5" />}>Home</SlabButton>
    </PageHeader>
  );
}
