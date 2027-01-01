/**
 * The chapters of a series. A series that is not in this list has no chapters,
 * and then its posts stand in one list.
 *
 * - The name in front of the brackets is the folder of the series, inside of
 *   src/content/posts/.
 * - `from` is the file name of the first post of the chapter, without ".mdx".
 *   The chapter goes on until the next one begins, so a new post at the end of
 *   the series needs no change here.
 * - A chapter without `from` is shown as "In preparation". The same holds for a
 *   series without posts, so a series can stand on the blog before it begins.
 * - `description` can be left out.
 * - The numbers I, II, III, ... are written automatically. A chapter with its own
 *   `number`, such as "0", is not counted, and the next one begins with I.
 *
 * Posts before the first chapter, such as an opening post, stand at the top.
 */
export type Chapter = {
  title: string;
  description?: string;
  from?: string;
  number?: string;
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
      title: "Eigenvalues and Diagonalization",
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
      number: "0",
      title: "Motivating Schemes",
      description:
        "What is a solution of a system of polynomial equations? You can also read this chapter later.",
      from: "motivating-schemes-1",
    },
    {
      title: "One Ring",
      description: "From the prime ideals of a ring to an affine scheme.",
      from: "schemes-1",
    },
    {
      title: "Many Rings",
      description: "We glue affine schemes together and look at what we get.",
      from: "schemes-7",
    },
    {
      title: "Morphisms",
      description: "How do we get from one scheme to another?",
      from: "schemes-8",
    },
    {
      title: "Families",
      description: "Schemes that depend on a parameter.",
      from: "schemes-fibered-products",
    },
    {
      title: "The Whole Way Again",
      description: "All definitions on one page.",
      from: "schemes-short-version",
    },
  ],

  "mathematics/sheaves-and-cohomology": [
    {
      title: "Sheaves Of Modules",
      description: "What lives on a scheme, besides functions?",
    },
    {
      title: "Smoothness",
      description: "Where does a scheme have corners?",
    },
    {
      title: "Line Bundles And Divisors",
      description: "How do we get into projective space?",
    },
    {
      title: "Cohomology",
      description: "Why can we not always glue?",
    },
    {
      title: "Curves",
      description: "What can we do with all of this?",
    },
  ],

  "physics/classical-mechanics": [
    {
      title: "Newton’s Laws",
      description: "What is a force, and what does it do?",
      from: "classical-mechanics-1",
    },
    {
      title: "What Is Conserved?",
      description: "Three quantities that never get lost.",
      from: "classical-mechanics-6",
    },
    {
      title: "Oscillations and Planets",
      description: "Springs and gravity, the two most important forces.",
    },
    {
      title: "Rigid Bodies",
      description: "Why does a spinning top not fall over?",
    },
    {
      title: "Lagrange and Hamilton",
      description: "The same laws, written in a more beautiful way.",
    },
  ],

  "physics/electromagnetism": [
    {
      title: "Charges at Rest",
      description: "The electric field and its potential.",
    },
    {
      title: "Currents and Magnets",
      description: "What do moving charges do?",
    },
    {
      title: "Maxwell’s Equations",
      description: "Four laws for everything electric and magnetic.",
    },
    { title: "Light", description: "A wave that the equations predicted." },
  ],

  "physics/special-relativity": [
    { title: "Two Principles", description: "What do all observers agree on?" },
    { title: "Space and Time", description: "Moving clocks and moving rods." },
    { title: "Spacetime", description: "One space with four dimensions." },
    {
      title: "Energy and Matter",
      description: "What does the new geometry change?",
    },
  ],

  "physics/general-relativity": [
    {
      title: "Gravity Is Geometry",
      description: "Why does a falling person feel no weight?",
    },
    {
      title: "The Mathematics of Curvature",
      description: "What do we need, and what does it mean?",
    },
    {
      title: "Einstein’s Equation",
      description: "Matter tells space how to curve.",
    },
    {
      title: "Around a Star",
      description: "The first solution, and its famous tests.",
    },
    { title: "The Universe", description: "Waves in space, and space itself." },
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
      from: "cpp-29",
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
