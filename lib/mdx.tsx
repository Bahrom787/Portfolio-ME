import { compileMDX } from "next-mdx-remote/rsc";
import type { MDXComponents } from "mdx/types";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode from "rehype-pretty-code";

const baseComponents: MDXComponents = {
  a: ({ href = "", children, ...props }) => {
    const external = /^https?:\/\//.test(href);
    return (
      <a href={href} {...props} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  },
  pre: (props) => <pre tabIndex={0} {...props} />,
};

/**
 * Compiles MDX on the server at build time. Code blocks are highlighted by
 * Shiki during the build, so no highlighter is shipped to the browser.
 */
export async function renderMdx(source: string, components: MDXComponents = {}) {
  const { content } = await compileMDX({
    source,
    components: { ...baseComponents, ...components },
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          rehypeSlug,
          [rehypePrettyCode, { theme: { dark: "github-dark-dimmed", light: "github-light" }, keepBackground: false, defaultLang: "plaintext" }],
        ],
      },
    },
  });
  return content;
}
