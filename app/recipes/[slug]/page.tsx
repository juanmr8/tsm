import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getAllPosts, getPostBySlug } from '@/lib/posts';

interface RecipePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: RecipePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: 'Recipe Not Found',
    };
  }

  return {
    title: post.title,
  };
}

export default async function RecipePage({ params }: RecipePageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="container mx-auto px-4 py-8 max-w-4xl bg-white min-h-screen">
      <Link
        href="/"
        className="inline-flex items-center font-semibold mb-6 hover:text-primary transition-colors"
      >
        ← Back to recipes
      </Link>

      {post.image && (
        <div className="relative w-full aspect-video mb-8 overflow-hidden bg-white">
          <Image
            src={post.image}
            alt={post.title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 896px"
          />
        </div>
      )}

      <header className="mb-8 border-4 border-black bg-white p-6">
        <h1 className="text-[42px] font-bold mb-4">{post.title}</h1>
        <div className="flex flex-col gap-2">
          {post.date && (
            <time className="text-muted-foreground">
              {new Date(post.date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
          )}
          <p className="font-semibold">By {post.author}</p>
        </div>
      </header>

      <div
        className="prose prose-lg max-w-none neubrutalist-prose"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </article>
  );
}

