import { ArrowRight } from 'lucide-react';
import { MachineHeader } from '@/components/machines/MachineHeader';
import { LiquidGlassButton } from '@/components/ui/liquid-glass-button';

export default function NotFound() {
  return (
    <div className="relative z-[2]">
      <MachineHeader machine="lidar" eyebrow="404" title="This page could not be found.">
        <LiquidGlassButton variant="cyan" size="lg" href="/">
          Home <ArrowRight className="w-4 h-4" />
        </LiquidGlassButton>
      </MachineHeader>
    </div>
  );
}
