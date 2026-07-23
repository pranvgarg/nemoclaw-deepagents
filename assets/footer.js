/**
 * Shared footer system for harness lessons
 */

const LESSONS = {
  '0001': { url: '0001-fundamentals.html', title: 'NemoClaw Fundamentals' },
  '0002': { url: '0002-architecture-deep-dive.html', title: 'Architecture Deep Dive' },
  '0003': { url: '0003-dcode-vs-claude-code.html', title: 'dcode vs Claude Code' },
  '0004': { url: '0004-additional-questions.html', title: 'Advanced Questions' },
  '0005': { url: '0005-deepagents-technical-deep-dive.html', title: 'DeepAgents Technical Deep Dive' },
  '0006': { url: '0006-sandbox-technical-implementation.html', title: 'Sandbox Technical Implementation' },
  '0007': { url: '0007-blueprint-to-agent-flow.html', title: 'Blueprint to Agent Flow' },
  '0008': { url: '0008-human-in-the-loop-deep-dive.html', title: 'Human-in-the-Loop Deep Dive' },
  '0009': { url: '0009-multi-agent-systems.html', title: 'Multi-Agent Systems' },
  '0010': { url: '0010-five-protection-layers-deep-dive.html', title: 'Five Protection Layers' },
  '0011': { url: '0011-harness-tuning-and-policy-gateways.html', title: 'Harness Tuning & Policy Gateways' },
  '0012': { url: '0012-sandbox-deployment-options-and-kubernetes.html', title: 'Sandbox Deployment & Kubernetes' }
};

/**
 * Renders the lesson footer with navigation links
 * @param {Object|null} prevLesson - {url, title} or null if first lesson
 * @param {Object|null} nextLesson - {url, title} or null if last lesson
 */
function renderLessonFooter(prevLesson, nextLesson) {
  const footer = document.getElementById('lesson-footer');
  if (!footer) return;

  const today = new Date().toISOString().split('T')[0];

  let navHtml = '<div class="lesson-nav">';
  if (prevLesson) {
    navHtml += `<a href="${prevLesson.url}">&larr; Previous: ${prevLesson.title}</a>`;
  } else {
    navHtml += '<span></span>';
  }
  if (nextLesson) {
    navHtml += `<a href="${nextLesson.url}">Next: ${nextLesson.title} &rarr;</a>`;
  } else {
    navHtml += '<span></span>';
  }
  navHtml += '</div>';

  footer.className = 'lesson-footer';
  footer.innerHTML = `
    ${navHtml}
    <div class="help-prompt">
      <strong>Questions?</strong> Ask your teacher for clarification on any concept.
    </div>
    <p><a href="../reference/0001-glossary.html">View Glossary</a> | Last updated: ${today}</p>
  `;
}

/**
 * Helper to get lesson info by number
 * @param {string} lessonNum - e.g. '0005'
 * @returns {Object|null}
 */
function getLesson(lessonNum) {
  return LESSONS[lessonNum] || null;
}
