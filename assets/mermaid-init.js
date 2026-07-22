// Mermaid Diagram Initialization for NemoClaw Teaching Workspace

document.addEventListener('DOMContentLoaded', function() {
  // Initialize Mermaid with custom theme matching our stylesheet
  mermaid.initialize({
    startOnLoad: true,
    theme: 'base',
    themeVariables: {
      // NVIDIA green accent
      primaryColor: '#e8f5e9',
      primaryTextColor: '#111',
      primaryBorderColor: '#76b900',

      // LangChain blue for secondary
      secondaryColor: '#e3f2fd',
      secondaryTextColor: '#111',
      secondaryBorderColor: '#1a5fb4',

      // Tertiary (orange for agents)
      tertiaryColor: '#fff3e0',
      tertiaryTextColor: '#111',
      tertiaryBorderColor: '#f57c00',

      // Background and text
      background: '#fffff8',
      mainBkg: '#fffff8',
      textColor: '#111',

      // Flowchart specific
      nodeTextColor: '#111',
      nodeBorder: '#76b900',
      clusterBkg: '#f5f5f5',
      clusterBorder: '#ddd',

      // Fonts
      fontFamily: '"Gill Sans", "Gill Sans MT", Calibri, sans-serif',
      fontSize: '14px',

      // Line colors
      lineColor: '#666'
    },
    flowchart: {
      curve: 'basis',
      padding: 20,
      nodeSpacing: 50,
      rankSpacing: 50,
      useMaxWidth: true
    },
    securityLevel: 'loose'
  });
});

// Helper function to add diagram captions
function addDiagramCaption(containerId, caption, source) {
  const container = document.getElementById(containerId);
  if (container) {
    const captionDiv = document.createElement('div');
    captionDiv.className = 'citation';
    captionDiv.style.marginTop = '0.5rem';
    captionDiv.style.textAlign = 'center';
    captionDiv.innerHTML = `<em>${caption}</em>`;
    if (source) {
      captionDiv.innerHTML += ` — <a href="${source}" target="_blank">Source</a>`;
    }
    container.appendChild(captionDiv);
  }
}
