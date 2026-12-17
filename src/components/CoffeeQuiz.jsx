import { useMemo, useState } from "react";
import Button from "./ui/Button";

const questions = [
  {
    key: "flavor",
    prompt: "Which flavor notes sound best?",
    options: [
      {
        value: "rich",
        title: "Chocolatey & nutty",
        description: "Comforting cocoa, caramel, or nut notes",
      },
      {
        value: "fruity",
        title: "Fruity & floral",
        description: "Bright fruit, citrus, or delicate floral notes",
      },
      {
        value: "balanced",
        title: "Smooth & balanced",
        description: "A mellow cup with an easygoing character",
      },
    ],
  },
  {
    key: "roast",
    prompt: "What roast do you usually reach for?",
    options: [
      { value: "light", title: "Light", description: "Lighter, more delicate roasts" },
      { value: "medium", title: "Medium", description: "A balanced roast level" },
      { value: "dark", title: "Dark", description: "Deeper, bolder roasts" },
    ],
  },
];

const roastScores = {
  light: { Light: 2, Medium: 1, "Medium Dark": 0, Dark: 0 },
  medium: { Light: 1, Medium: 2, "Medium Dark": 1, Dark: 1 },
  dark: { Light: 0, Medium: 1, "Medium Dark": 2, Dark: 2 },
};

export default function CoffeeQuiz({ products = [], addToCart }) {
  const [answers, setAnswers] = useState({ flavor: "", roast: "" });
  const [step, setStep] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const recommendations = useMemo(
    () =>
      products
        .map((product) => ({
          ...product,
          matchScore:
            (product.flavorProfile === answers.flavor ? 2 : 0) +
            (roastScores[answers.roast]?.[product.roast] ?? 0),
        }))
        .sort((first, second) => second.matchScore - first.matchScore)
        .slice(0, 3),
    [answers.flavor, answers.roast, products],
  );
  const flavorPreference = questions[0].options.find(
    (option) => option.value === answers.flavor,
  )?.title;

  const resetQuiz = () => {
    setAnswers({ flavor: "", roast: "" });
    setStep(0);
    setShowResults(false);
  };

  return (
    <div className="coffee-quiz">
      <p className="coffee-quiz-eyebrow">A quick coffee finder</p>
      <h2 className="coffee-quiz-title" id="coffee-quiz-title">
        Find your coffee match
      </h2>
      <p className="coffee-quiz-intro">
        Share the flavors and roast you enjoy, and we’ll suggest a few coffees
        to try.
      </p>

      {!showResults ? (
        <div aria-labelledby="coffee-quiz-title">
          <div
            className="coffee-quiz-progress"
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={1}
            aria-valuemax={questions.length}
            aria-valuenow={step + 1}
          >
            <span style={{ width: `${((step + 1) / questions.length) * 100}%` }} />
          </div>
          <p className="coffee-quiz-step">
            Question {step + 1} of {questions.length}
          </p>

          <fieldset className="coffee-quiz-fieldset">
            <legend className="coffee-quiz-question">{questions[step].prompt}</legend>
            <div className="coffee-quiz-options">
              {questions[step].options.map((option) => (
                <button
                  type="button"
                  className={`coffee-quiz-option ${
                    answers[questions[step].key] === option.value ? "selected" : ""
                  }`}
                  aria-pressed={answers[questions[step].key] === option.value}
                  key={option.value}
                  onClick={() =>
                    setAnswers((current) => ({
                      ...current,
                      [questions[step].key]: option.value,
                    }))
                  }
                >
                  <span className="coffee-quiz-option-title">{option.title}</span>
                  <span className="coffee-quiz-option-description">
                    {option.description}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="coffee-quiz-actions">
            {step > 0 && (
              <Button variant="ghost" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            <Button
              variant="accent"
              onClick={() => {
                if (step === questions.length - 1) {
                  setShowResults(true);
                } else {
                  setStep(step + 1);
                }
              }}
              disabled={!answers[questions[step].key]}
            >
              {step === questions.length - 1 ? "See my matches" : "Next"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="coffee-quiz-results" aria-live="polite">
          <h3 className="coffee-quiz-results-title">Your coffee matches</h3>
          {recommendations.length ? (
            <>
              <p className="coffee-quiz-match-summary">
                Ranked for your {flavorPreference.toLowerCase()} preference and{" "}
                {answers.roast} roast choice.
              </p>
              <div className="coffee-quiz-results-grid">
              {recommendations.map((product, index) => (
                <article className="coffee-quiz-result-card" key={product.id}>
                  <div className="coffee-quiz-result-image">
                    <img src={product.image} alt="" loading="lazy" />
                    {index === 0 && <span className="coffee-quiz-match-badge">Top match</span>}
                  </div>
                  <div className="coffee-quiz-result-info">
                    <div className="coffee-quiz-result-heading">
                      <h4>{product.name}</h4>
                      <span>${product.price.toFixed(2)}</span>
                    </div>
                    <p className="coffee-quiz-result-origin">
                      {product.origin} · {product.roast} roast
                    </p>
                    <p className="coffee-quiz-result-notes">{product.notes}</p>
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full mt-3"
                      onClick={() => addToCart(product)}
                    >
                      Add to Cart
                    </Button>
                  </div>
                </article>
              ))}
              </div>
            </>
          ) : (
            <p className="coffee-quiz-empty">
              We couldn’t find products to recommend right now. Please check back
              soon.
            </p>
          )}
          <Button variant="ghost" onClick={resetQuiz}>
            Retake the quiz
          </Button>
        </div>
      )}
    </div>
  );
}
