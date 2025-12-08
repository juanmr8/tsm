import Link from 'next/link';
import Image from 'next/image';
import { getAllPosts } from '@/lib/posts';

export default function Home() {
  const posts = getAllPosts();

  return (
    <div className="container mx-auto px-4 py-8 bg-white min-h-screen">
      <h1 className="text-5xl font-black mb-12 border-4 border-black bg-white px-6 py-4 inline-block">
        Recipe Collection
      </h1>

      {posts.length === 0 ? (
        <p className="text-lg border-4 border-black bg-white p-6 inline-block">
          No recipes found. Add markdown files to /content/posts/
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/recipes/${post.slug}`}
              className="group block border-4 border-black bg-white hover:translate-x-1 hover:translate-y-1 transition-transform"
              style={{ boxShadow: '8px 8px 0px 0px oklch(0.2 0 0)' }}
            >
              {post.image && (
                <div className="relative w-full aspect-video bg-muted border-b-4 border-black">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              )}
              <div className="p-6">
                <h2 className="text-2xl font-black mb-3">
                  {post.title}
                </h2>
                {post.date && (
                  <p className="text-sm mb-2">
                    {new Date(post.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                )}
                <p className="text-sm font-semibold">By {post.author}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

