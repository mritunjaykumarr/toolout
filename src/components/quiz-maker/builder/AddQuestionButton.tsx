"use client";

import { Plus } from "lucide-react";

export default function AddQuestionButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="qb-add-question">
      <Plus size={17} /> Add question
    </button>
  );
}
