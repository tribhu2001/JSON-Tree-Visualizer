# JSON Tree Visualizer

A React app to visualize JSON data as an interactive tree using React Flow.

## App URL

https://json-tree-visualizee.netlify.app/

## Features

- Paste or type JSON and visualize it as a hierarchical tree
- Search nodes by JSON path (e.g. `$.user.address.city`, `items[0].name`)
- Highlight and center matched nodes
- Dark/Light mode toggle
- Click a node to copy its JSON path
- Download the tree as a PNG image
- Zoom, pan, and fit view controls
- Hover over nodes to see their path and value

## Getting Started - Developement Server

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**  
   Visit [http://localhost:5173](http://localhost:5173) (or the URL shown in your terminal).

## Usage

- Paste or type your JSON in the left panel and click **Visualize**.
- Use the search bar to find nodes by JSON path.
- Click any node to copy its path.
- Use the top-right buttons to zoom, fit view, or download the tree as an image.
- Toggle between dark and light mode using the button in the sidebar.
