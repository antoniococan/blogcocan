/**
 * The chapters of a series. A series that is not in this list has no chapters,
 * and then its posts stand in one list.
 *
 * - The name in front of the brackets is the folder of the series, inside of
 *   src/content/posts/.
 * - `from` is the file name of the first post of the chapter, without ".mdx".
 *   The chapter goes on until the next one begins, so a new post at the end of
 *   the series needs no change here.
 * - A chapter without `from` is shown as "In preparation".
 * - `description` can be left out.
 * - The numbers I, II, III, ... are written automatically.
 *
 * Posts before the first chapter, such as an opening post, stand at the top.
 */
export type Chapter = {
  title: string;
  description?: string;
  from?: string;
};

export const chapters: Record<string, Chapter[]> = {
  "mathematics/algebraic-topology": [
    {
      title: "The Fundamental Group",
      description: "Loops, and what they tell us about a space.",
      from: "algebraic-topology-1",
    },
    {
      title: "Homology",
      description: "Holes of every dimension, and three ways to find them.",
      from: "algebraic-topology-9",
    },
    {
      title: "Cohomology",
      description: "Ways to measure loops and surfaces.",
    },
  ],

  "mathematics/algebra/linear-algebra": [
    {
      title: "Vector Spaces",
      description: "What can we add and scale?",
      from: "linear-algebra-1",
    },
    {
      title: "Linear Maps",
      description: "Which maps respect the structure?",
      from: "linear-algebra-6",
    },
    {
      title: "Eigenvalues and Diagonalisation",
      description: "When does an operator have a basis of eigenvectors?",
      from: "linear-algebra-13",
    },
    {
      title: "Inner Product Spaces",
      description: "What changes when we can measure lengths and angles?",
    },
    {
      title: "The Jordan Form",
      description: "What if there are not enough eigenvectors?",
    },
    {
      title: "Determinants",
      description: "How does a linear map change volumes?",
    },
  ],

  "mathematics/algebra/abstract-algebra": [
    {
      title: "Groups",
      description: "Symmetry, and how to calculate with it.",
      from: "abstract-algebra-1",
    },
    {
      title: "Rings",
      description: "Numbers and polynomials, and how they split.",
    },
    {
      title: "Fields",
      description: "New numbers, and the equation of degree five.",
    },
  ],

  "mathematics/topology": [
    {
      title: "Metric Spaces",
      description: "What we can do as soon as we have a distance.",
      from: "topology-1",
    },
    {
      title: "Topological Spaces",
      description: "What remains when we forget the distance.",
    },
  ],

  "mathematics/schemes": [
    {
      title: "Motivating Schemes",
      description: "What is a solution of a system of polynomial equations?",
      from: "motivating-schemes-1",
    },
    {
      title: "Schemes",
      description: "From the spectrum of a ring to the geometry of schemes.",
      from: "schemes-1",
    },
    {
      title: "Further Topics",
      from: "schemes-short-version",
    },
  ],

  "programming/cpp-programming": [
    {
      title: "The Basics",
      description: "From the first line to a program with several files.",
      from: "cpp-1",
    },
    {
      title: "Memory",
      description: "Where do our variables live, and for how long?",
      from: "cpp-10",
    },
    {
      title: "Object-Oriented Programming",
      description: "How do we make our own types?",
      from: "cpp-15",
    },
    {
      title: "The Standard Library",
      description: "What has already been written for us?",
      from: "cpp-23",
    },
    {
      title: "Building Real Programs",
      description: "What do we need when a program becomes large?",
    },
  ],

  "programming/vulkan-engine": [
    {
      title: "The First Triangle",
      description: "How do we talk to the GPU?",
      from: "vulkan-engine-1",
    },
    {
      title: "The Renderer",
      description: "How do we draw a world?",
    },
    {
      title: "The Engine",
      description: "How does the world come alive?",
    },
  ],
};
