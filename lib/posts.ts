import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

const postsDirectory = path.join(process.cwd(), 'content/posts');
const FALLBACK_IMAGE = '/images/posts/jello-shots.jpg';

export interface PostMetadata {
  title: string;
  date: string;
  slug: string;
  image: string;
  author: string;
}

export interface Post extends PostMetadata {
  content: string;
}

export function getAllPosts(): PostMetadata[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }

  const fileNames = fs.readdirSync(postsDirectory);
  const allPostsData = fileNames
    .filter((name) => name.endsWith('.md'))
    .map((fileName) => {
      const fullPath = path.join(postsDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, 'utf8');
      const { data } = matter(fileContents);

      return {
        title: data.title,
        date: data.date,
        slug: data.slug || fileName.replace(/\.md$/, ''),
        image: data.image || FALLBACK_IMAGE,
        author: 'michelle',
      } as PostMetadata;
    });

  return allPostsData.sort((a, b) => {
    if (a.date < b.date) {
      return 1;
    } else {
      return -1;
    }
  });
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  if (!fs.existsSync(postsDirectory)) {
    return null;
  }

  const fileNames = fs.readdirSync(postsDirectory);
  const fileName = fileNames.find(
    (name) => name.endsWith('.md') && (name === `${slug}.md` || name.replace(/\.md$/, '') === slug)
  );

  if (!fileName) {
    return null;
  }

  const fullPath = path.join(postsDirectory, fileName);
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents);

  // Convert ingredients section to a list
  let processedContent = content;
  const ingredientsMatch = content.match(/## Ingredients\s*\n([\s\S]*?)(?=\n## |$)/i);
  if (ingredientsMatch) {
    const ingredientsText = ingredientsMatch[1].trim();
    const ingredientsLines = ingredientsText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (ingredientsLines.length > 0) {
      const ingredientsList = ingredientsLines.map((line) => `- ${line}`).join('\n');
      processedContent = content.replace(
        /## Ingredients\s*\n[\s\S]*?(?=\n## |$)/i,
        `## Ingredients\n\n${ingredientsList}\n`
      );
    }
  }

  const processedHtml = await remark().use(html).process(processedContent);
  const contentHtml = processedHtml.toString();

  return {
    title: data.title,
    date: data.date,
    slug: data.slug || slug,
    image: data.image || FALLBACK_IMAGE,
    author: 'michelle',
    content: contentHtml,
  };
}

