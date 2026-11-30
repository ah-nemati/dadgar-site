import Image from 'next/image';
import Link from '@/components/NoPrefetchLink';
import { ArrowLeft } from 'lucide-react';
import { blogPostPath } from '@/lib/blog-slug';
import type { BlogPost } from '@/types/content';
import SnapCarousel from './SnapCarousel';

export default function BlogSwiper({ posts }: { posts: BlogPost[] }) {
  return (
    <SnapCarousel
      ariaLabel="آخرین مقالات حقوقی"
      prevLabel="مطالب قبلی"
      nextLabel="مطالب بعدی"
      showControls={posts.length > 1}
    >
      {posts.map((post) => (
        <div key={post.slug} className="snap-carousel-slide h-full">
          <Link
            href={blogPostPath(post.slug)}
            className="blue-article-card group flex h-full flex-col overflow-hidden"
          >
            {post.imageUrl ? (
              <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
                {post.imageUrl === '/images/profile.jpeg' ? (
                  <picture>
                    <source
                      type="image/webp"
                      srcSet="/images/profile-480.webp 480w, /images/profile-720.webp 720w"
                      sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 31vw"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/profile.jpeg"
                      alt={post.imageAlt || post.title}
                      loading="lazy"
                      decoding="async"
                      width={960}
                      height={1280}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                    />
                  </picture>
                ) : (
                  <Image
                    src={post.imageUrl}
                    alt={post.imageAlt || post.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 31vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                  />
                )}
              </div>
            ) : (
              <div className="aspect-[16/10] bg-[linear-gradient(135deg,#dff4ff,#f5fbff)]" />
            )}
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-bold text-primary">{post.category}</span>
                <span className="text-muted-foreground">{post.readTime}</span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold leading-8 text-foreground group-hover:text-primary">
                {post.title}
              </h3>
              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-muted-foreground">
                {post.excerpt}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                <span>{post.date}</span>
                <ArrowLeft
                  size={15}
                  className="text-primary transition-transform group-hover:-translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </div>
          </Link>
        </div>
      ))}
    </SnapCarousel>
  );
}
