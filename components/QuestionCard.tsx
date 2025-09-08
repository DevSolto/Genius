"use client";

import { decodeHTMLEntities } from "@/lib/quiz";

type Props = {
  index: number;
  total: number;
  category: string;
  difficulty: string;
  question: string;
  answers: string[];
  selected?: string | null;
  correct?: string | null;
  onSelect: (answer: string) => void;
};

export default function QuestionCard({
  index,
  total,
  category,
  difficulty,
  question,
  answers,
  selected,
  correct,
  onSelect,
}: Props) {
  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="muted">Categoria: {decodeHTMLEntities(category)}</div>
        <div className="muted">Dificuldade: {difficulty}</div>
      </div>
      <h2 className="title">{decodeHTMLEntities(question)}</h2>
      <div className="spacer" />
      <div className="answers">
        {answers.map((a) => {
          const label = decodeHTMLEntities(a);
          const isSelected = selected === a;
          const classes = [
            isSelected ? "selected" : "",
            correct && a === correct ? "correct" : "",
            correct && isSelected && a !== correct ? "wrong" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <button
              key={a}
              className={classes}
              onClick={() => onSelect(a)}
              disabled={Boolean(correct)}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div className="spacer" />
      <div className="muted">
        Pergunta {index + 1} de {total}
      </div>
    </div>
  );
}

