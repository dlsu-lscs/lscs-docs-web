import type { Metadata } from 'next';
import { DocPage } from '@/features/docs/components/DocPage';
import { getDoc } from '@/lib/api';

type Props = { params: Promise<{ slug?: string[] }> };

const load = async ({ params }: Props) =>
  getDoc(`/${((await params).slug ?? []).map(decode).join('/')}`);

function decode(part: string) {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const doc = await load(props);
  return {
    title: doc.href === '/' ? { absolute: doc.title } : doc.title,
    description: doc.description,
  };
}

export default async function Page(props: Props) {
  return <DocPage doc={await load(props)} />;
}
