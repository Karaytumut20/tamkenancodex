import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getPublishedProjects } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/data/schemas";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };
async function findProject({ params }: Props) {
  const { slug } = await params;
  const project = (await getPublishedProjects()).find(item => item.slug === slug);
  if (!project) notFound();
  if (project.redirectTo) redirect(project.redirectTo);
  return project;
}

export async function generateMetadata(props: Props) {
  const project = await findProject(props);
  return buildMetadata({ ...project, title: project.metaTitle, path: `/projeler/${project.slug}`, image: project.images[0] });
}

export default async function Project(props: Props) {
  const project = await findProject(props);
  const crumbs = [{ label: "Referanslarımız", href: "/referanslarimiz" }, { label: project.title, href: `/projeler/${project.slug}` }];
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Ana Sayfa", url: "/" }, ...crumbs.map(c => ({ name: c.label, url: c.href }))])} />
    <PageHero title={project.title} description={project.summary} crumbs={crumbs} />
    <Container className="max-w-4xl space-y-6 py-12">
      {project.location && <p className="font-bold text-primary-700">{project.location}</p>}
      {project.content !== project.summary && <p className="whitespace-pre-line text-lg leading-8">{project.content}</p>}
      {project.images.map((src,i) => <Image key={src} src={src} alt={i ? project.title + " · " + (i + 1) : project.alt}
        width={1000} height={650} priority={!i} className="h-auto w-full rounded-xl" />)}
      <Link className="inline-block rounded-xl bg-primary-700 px-5 py-3 font-bold text-white" href="/iletisim">Benzer bir kurulum için keşif isteyin</Link>
    </Container>
  </>;
}
