import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/data/schemas";
import Image from "next/image";
import { Building2 } from "lucide-react";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { getReferences, getPublishedProjects } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Referanslarımız | PrimeSec Teknoloji",
  description: "PrimeSec Teknoloji'yi tercih eden referans firmalarımızı inceleyin.",
  path: "/referanslarimiz",
});

export default async function ReferencesPage() {
  const [references, published] = await Promise.all([getReferences(), getPublishedProjects()]);
  const projects = published.filter(project => !project.redirectTo);

  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Ana Sayfa", url: "/" }, { name: "Referanslarımız", url: "/referanslarimiz" }])} />
      <PageHero
        title="Referanslarımız"
        description="Güvenlik ve teknoloji çözümlerinde birlikte çalıştığımız değerli firmalar."
        crumbs={[{ label: "Referanslarımız", href: "/referanslarimiz" }]}
      />
      <section className="bg-surface py-12 md:py-20">
        <Container>
          {projects.length > 0 && <section className="mb-12">
            <h2 className="mb-6 text-3xl font-bold">Kurulum projeleri</h2>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {projects.map(project => <Link key={project.slug} href={`/projeler/${project.slug}`} className="rounded-2xl bg-white p-5 shadow-sm">
                {project.images[0] && <Image src={project.images[0]} alt={project.alt} width={640} height={360} className="mb-4 aspect-video w-full rounded-xl object-cover" />}
                <p className="text-sm text-primary-700">{project.location}</p>
                <h3 className="mt-1 text-lg font-bold">{project.title}</h3>
                <p className="mt-2 line-clamp-3 text-ink-muted">{project.summary}</p>
              </Link>)}
            </div>
          </section>}
          {references.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {references.map((reference) => (
                <article key={reference.id} className="flex min-h-56 flex-col items-center justify-center rounded-3xl border border-border bg-white p-7 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <div className="relative h-28 w-full">
                    <Image src={reference.logoUrl} alt={`${reference.companyName} logosu`} fill className="object-contain" unoptimized />
                  </div>
                  <h2 className="mt-6 text-lg font-extrabold text-ink">{reference.companyName}</h2>
                </article>
              ))}
            </div>
          ) : projects.length ? null : (
            <div className="rounded-3xl border-2 border-dashed border-border bg-white p-12 text-center">
              <Building2 className="mx-auto h-10 w-10 text-primary-600" />
              <p className="mt-4 font-bold text-ink-muted">Referanslarımız yakında burada yayınlanacak.</p>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
