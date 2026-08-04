"use client";

import { CLIENTS } from "@/lib/portfolio-data";

export default function ClientsStrip() {
  return (
    <section className="clients-strip">
      {CLIENTS.map((client) => (
        <div key={client.name} className="clients-strip-item">
          <img src={client.logoUrl} alt={client.name} title={client.name} />
          {client.degree && <span className="clients-strip-degree">{client.degree}</span>}
          {client.period && <span className="clients-strip-period">{client.period}</span>}
        </div>
      ))}
    </section>
  );
}
