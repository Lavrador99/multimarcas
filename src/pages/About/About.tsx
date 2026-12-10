import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { BUSINESS } from '../../config/business';
import Button from '../../ui/Button';
import SectionHeading from '../../ui/SectionHeading';

const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BUSINESS.mapsQuery)}`;

const About = () => (
  <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
    <SectionHeading as="h1" eyebrow="Sobre a marca" title="Multimarcas">
      Multimarcas é sinónimo de variedade, qualidade e confiança em produtos cosméticos profissionais: uma
      marca criada para cabeleireiras, esteticistas e profissionais da beleza que exigem o melhor para os
      seus clientes.
    </SectionHeading>

    <div className="grid gap-10 md:grid-cols-2">
      <div className="space-y-8">
        <div className="flex gap-4">
          <MapPin size={22} strokeWidth={1.5} className="shrink-0 text-bronze" />
          <div>
            <p className="text-xs tracking-[0.2em] uppercase">Morada</p>
            {BUSINESS.addressLines.map((line) => (
              <p key={line} className="text-muted">
                {line}
              </p>
            ))}
          </div>
        </div>
        <div className="flex gap-4">
          <Phone size={22} strokeWidth={1.5} className="shrink-0 text-bronze" />
          <div>
            <p className="text-xs tracking-[0.2em] uppercase">Telefone e WhatsApp</p>
            <a href={BUSINESS.phoneHref} className="text-muted hover:text-ink">
              {BUSINESS.phoneDisplay}
            </a>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button to="/catalog">Ver catálogo</Button>
          <Button variant="secondary" href={`https://wa.me/${BUSINESS.whatsappNumber}`}>
            <MessageCircle size={16} />
            Falar no WhatsApp
          </Button>
        </div>
      </div>
      <a
        href={MAPS_URL}
        target="_blank"
        rel="noreferrer"
        className="flex aspect-[4/3] flex-col items-center justify-center gap-3 bg-sand text-center transition hover:bg-line"
      >
        <MapPin size={40} strokeWidth={1} className="text-bronze" />
        <span className="font-display text-3xl">Seia</span>
        <span className="text-xs tracking-[0.2em] text-muted uppercase">Abrir no Google Maps</span>
      </a>
    </div>
  </div>
);

export default About;
