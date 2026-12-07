# Struxis - DSA Visualizer

> Understand Data Structures and Algorithms by watching them work.

---

## About The Project

**Struxis** is an interactive Data Structures and Algorithms visualizer built to make DSA concepts easier to understand through step-by-step animations.

Instead of only reading code or trying to visualize an algorithm mentally, Struxis lets you see how data changes during execution. It covers concepts ranging from basic linear data structures to sorting, trees, graphs, hashing, heaps, and dynamic programming, making it useful for students learning DSA as well as developers preparing for technical interviews.

**Live URL:** [https://dsa-visualizer-apoorv5.vercel.app/](https://dsa-visualizer-apoorv5.vercel.app/)

---

## Features

- **Interactive DSA Visualizations:** Watch algorithms and data structures execute step by step, with elements updating visually as operations are performed.

- **Comprehensive DSA Coverage:** Explore major DSA categories including Sorting Algorithms, Linear Data Structures, Binary Search Trees, Heaps, Hash Tables, Graph Algorithms, and Dynamic Programming.

- **Visualizer Studio Mode:** Control algorithm execution using Play/Pause, Step Forward, Step Back, Jump to Start, and Jump to End controls.

- **Adjustable Execution Speed:** Change visualization speed from `0.25x` to `2x`, making it easier to slow down complex operations or quickly revise familiar concepts.

- **Synchronized Pseudocode:** Follow the algorithm logic alongside the visualization with line-by-line pseudocode highlighting during execution.

- **Visual & Audio Feedback:** Algorithm operations are supported by visual state changes and value-based audio feedback, helping make individual execution steps easier to follow.

- **Interactive Learning Experience:** Experiment with data structures and algorithms instead of only viewing predefined examples, making the platform useful for understanding how operations affect the underlying structure.

- **Interview & Revision Friendly:** Designed to provide a quick visual way to revise important DSA concepts and understand the logic behind commonly used algorithms.

---

## Tech Stack & Architecture

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Algorithm Engine:** Custom JavaScript implementations for data structures, algorithms, execution states, and step-by-step visualization
- **Visualization:** DOM-based animations and interactive visual components
- **Audio:** Web Audio API for algorithm-based sound feedback
- **Server:** Node.js
- **Deployment:** Vercel
- **Version Control:** Git & GitHub

---

## Repository Structure

```text
Struxis-DSA-Visualizer/
│
├── index.html          # Main application interface and visualizer layout
├── script.js           # DSA implementations, visualization logic and interactions
├── server.js           # Local Node.js server
├── start.bat           # Windows startup script
└── README.md           # Project documentation
```

---

## Local Development Setup

To run Struxis locally on your machine:

1. **Clone the repository:**

```bash
git clone https://github.com/apoorvbansal37/Struxis-DSA-Visualizer.git
cd Struxis-DSA-Visualizer
```

2. **Run the application:**

You can open `index.html` directly in your browser or run the project using the included Node.js server.

```bash
node server.js
```

3. **Open in Browser:**

```text
http://localhost:3000
```

You can also use a local development server such as Live Server in VS Code.

---

## DSA Concepts Covered

Struxis currently provides visualizations across the following major areas:

- Sorting Algorithms
- Linear Data Structures
- Binary Search Trees
- Binary Heaps
- Hash Tables
- Graph Traversal & Pathfinding
- Dynamic Programming

The focus is not just on displaying the final result, but on showing how each algorithm reaches that result through its intermediate states.

---

## Designed & Developed By

**Apoorv Bansal**

GitHub: [@apoorvbansal37](https://github.com/apoorvbansal37)

---

## Links

**Live Project:** [https://dsa-visualizer-apoorv5.vercel.app/](https://dsa-visualizer-apoorv5.vercel.app/)

**Source Code:** [https://github.com/apoorvbansal37/Struxis-DSA-Visualizer](https://github.com/apoorvbansal37/Struxis-DSA-Visualizer)
