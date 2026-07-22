// Quiz Component for NemoClaw Teaching Workspace

class Quiz {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.questions = [];
    this.answers = {};
    this.submitted = false;
  }

  addQuestion(id, question, options, correctIndex, explanation) {
    this.questions.push({ id, question, options, correctIndex, explanation });
  }

  render() {
    let html = '<div class="quiz"><h3>Knowledge Check</h3>';

    this.questions.forEach((q, qIndex) => {
      html += `
        <div class="quiz-question" data-question-id="${q.id}">
          <p><strong>Q${qIndex + 1}:</strong> ${q.question}</p>
          <div class="quiz-options">
      `;

      q.options.forEach((option, oIndex) => {
        html += `
          <label class="quiz-option" data-option-index="${oIndex}">
            <input type="radio" name="q${q.id}" value="${oIndex}">
            ${option}
          </label>
        `;
      });

      html += `
          </div>
          <div class="quiz-feedback" id="feedback-${q.id}"></div>
        </div>
      `;
    });

    html += `
      <button class="btn btn-primary" onclick="quiz.submit()">Check Answers</button>
      <button class="btn btn-secondary" onclick="quiz.reset()" style="margin-left: 1rem;">Reset</button>
    </div>`;

    this.container.innerHTML = html;
    this.attachListeners();
  }

  attachListeners() {
    this.container.querySelectorAll('.quiz-option').forEach(option => {
      option.addEventListener('click', (e) => {
        if (this.submitted) return;

        const questionDiv = option.closest('.quiz-question');
        const questionId = questionDiv.dataset.questionId;
        const optionIndex = parseInt(option.dataset.optionIndex);

        // Deselect all options in this question
        questionDiv.querySelectorAll('.quiz-option').forEach(o => {
          o.classList.remove('selected');
        });

        // Select this option
        option.classList.add('selected');
        option.querySelector('input').checked = true;
        this.answers[questionId] = optionIndex;
      });
    });
  }

  submit() {
    if (this.submitted) return;
    this.submitted = true;

    let correct = 0;

    this.questions.forEach(q => {
      const questionDiv = this.container.querySelector(`[data-question-id="${q.id}"]`);
      const feedbackDiv = document.getElementById(`feedback-${q.id}`);
      const userAnswer = this.answers[q.id];

      questionDiv.querySelectorAll('.quiz-option').forEach((option, index) => {
        if (index === q.correctIndex) {
          option.classList.add('correct');
        } else if (index === userAnswer && userAnswer !== q.correctIndex) {
          option.classList.add('incorrect');
        }
      });

      if (userAnswer === q.correctIndex) {
        correct++;
        feedbackDiv.className = 'quiz-feedback show correct';
        feedbackDiv.innerHTML = `<strong>Correct!</strong> ${q.explanation}`;
      } else {
        feedbackDiv.className = 'quiz-feedback show incorrect';
        feedbackDiv.innerHTML = `<strong>Not quite.</strong> ${q.explanation}`;
      }
    });

    // Show overall score
    const scoreHtml = document.createElement('div');
    scoreHtml.style.marginTop = '1rem';
    scoreHtml.style.padding = '1rem';
    scoreHtml.style.background = correct === this.questions.length ? '#e8f5e9' : '#fff3e0';
    scoreHtml.style.borderRadius = '4px';
    scoreHtml.innerHTML = `<strong>Score: ${correct}/${this.questions.length}</strong> ${
      correct === this.questions.length ?
      ' - Perfect! You\'ve mastered this concept.' :
      ' - Review the explanations and try again.'
    }`;

    this.container.querySelector('.quiz').appendChild(scoreHtml);
  }

  reset() {
    this.submitted = false;
    this.answers = {};
    this.render();
  }
}

// Utility to create quizzes easily
function createQuiz(containerId, questionsData) {
  const quiz = new Quiz(containerId);
  questionsData.forEach(q => {
    quiz.addQuestion(q.id, q.question, q.options, q.correctIndex, q.explanation);
  });
  quiz.render();
  return quiz;
}
