import fs from "fs/promises";

export async function generateHtmlReport(
  data: any
) {

  const html = `
<!DOCTYPE html>

<html>

<head>

  <title>
    AI Repo Engine Report
  </title>

  <style>

    body {

      background: #0f172a;
      color: #e2e8f0;

      font-family: Arial;

      padding: 30px;
    }

    h1 {

      color: #38bdf8;
      margin-bottom: 40px;

    }

    h2 {

      color: #f8fafc;

    }

    .section {

      margin-bottom: 40px;

      background: #111827;

      padding: 20px;

      border-radius: 12px;

    }

    pre {

      background: #020617;

      padding: 20px;

      border-radius: 10px;

      overflow: auto;

      border: 1px solid #334155;

    }

    .card {

      background: #1e293b;

      padding: 15px;

      margin-bottom: 10px;

      border-radius: 10px;

    }

    .stat {

      color: #38bdf8;
      font-size: 20px;
      font-weight: bold;

    }

  </style>

</head>

<body>

  <h1>
    AI REPO ENGINE REPORT
  </h1>

  <!-- IMPORTANT INFO -->

  <div class="section">

    <h2>
      Important Information
    </h2>

    <div class="card">

      <p class="stat">
        ${data.imp.TotalFiles}
      </p>

    </div>

    <div class="card">

      <p class="stat">
        Total Entities:
        ${data.entities.length}
      </p>

    </div>

    <div class="card">

      <p class="stat">
        Total Imports:
        ${data.imports.length}
      </p>

    </div>

    <div class="card">

      <p class="stat">
        Circular Dependencies:
        ${data.circularDependencies.length}
      </p>

    </div>

    <div class="card">

      <p class="stat">
        Unused Files:
        ${data.unusedFiles.length}
      </p>

    </div>

  </div>

  <!-- TREE -->

  <div class="section">

    <h2>
      Repository Tree
    </h2>

    <pre>
${data.tree}
    </pre>

  </div>

  <!-- GRAPH -->

  <div class="section">

    <h2>
      Dependency Graph
    </h2>

    <pre>
${JSON.stringify(
  data.graph,
  null,
  2
)}
    </pre>

  </div>

  <div class="section">

  <h2>
    Code Chunks
  </h2>

  <pre>
${JSON.stringify(
  data.chunks,
  null,
  2
)}
  </pre>

</div>


<div class="section">

  <h2>
    Embedded Chunks
  </h2>

  <pre>
${JSON.stringify(
  data.embeddedChunks
    ?.slice(0, 3),
  null,
  2
)}
  </pre>

</div>

  <!-- COMPONENTS -->

  <div class="section">

    <h2>
      Component Tree
    </h2>

    <pre>
${JSON.stringify(
  data.components,
  null,
  2
)}
    </pre>

  </div>

  <!-- ROUTES -->

  <div class="section">

    <h2>
      Routes
    </h2>

    <pre>
${JSON.stringify(
  data.routes,
  null,
  2
)}
    </pre>

  </div>

  <!-- ENTITIES -->

  <div class="section">

    <h2>
      Entities
    </h2>

    <pre>
${JSON.stringify(
  data.entities,
  null,
  2
)}
    </pre>

  </div>

  <!-- IMPORTS -->

  <div class="section">

    <h2>
      Imports
    </h2>

    <pre>
${JSON.stringify(
  data.imports,
  null,
  2
)}
    </pre>

  </div>

  <!-- CIRCULAR -->

  <div class="section">

    <h2>
      Circular Dependencies
    </h2>

    <pre>
${JSON.stringify(
  data.circularDependencies,
  null,
  2
)}
    </pre>

  </div>

  <!-- UNUSED -->

  <div class="section">

    <h2>
      Unused Files
    </h2>

    <pre>
${JSON.stringify(
  data.unusedFiles,
  null,
  2
)}
    </pre>

  </div>

</body>

</html>
`;

  await fs.mkdir(
    "output",
    { recursive: true }
  );

  await fs.writeFile(
    "output/report.html",
    html
  );

  console.log(
    "\nHTML REPORT GENERATED:"
  );

  console.log(
    "output/report.html"
  );
}