export type Card = {
  id: string;
  title: string;
  details: string;
  person: string;
};

export type Column = {
  id: string;
  title: string;
  cards: Card[];
};

export type Board = {
  columns: Column[];
};

export const initialBoard: Board = {
  columns: [
    {
      id: "backlog",
      title: "Backlog",
      cards: [
        {
          id: "card-1",
          title: "Define launch story",
          details: "Draft the launch narrative and key customer outcomes.",
          person: "Maya Chen",
        },
        {
          id: "card-2",
          title: "Audit analytics",
          details: "Review current event coverage before the release.",
          person: "Jon Bell",
        },
      ],
    },
    {
      id: "todo",
      title: "To do",
      cards: [
        {
          id: "card-3",
          title: "Finalize onboarding",
          details: "Polish the first-run checklist and empty states.",
          person: "Priya Shah",
        },
        {
          id: "card-4",
          title: "Prepare help center",
          details: "Publish migration and troubleshooting guides.",
          person: "Alex Rivera",
        },
      ],
    },
    {
      id: "progress",
      title: "In progress",
      cards: [
        {
          id: "card-5",
          title: "Build release dashboard",
          details: "Connect launch metrics and readiness signals.",
          person: "Sam Kim",
        },
      ],
    },
    {
      id: "review",
      title: "Review",
      cards: [
        {
          id: "card-6",
          title: "QA responsive layouts",
          details: "Verify the release flow on supported breakpoints.",
          person: "Drew Evans",
        },
      ],
    },
    {
      id: "done",
      title: "Done",
      cards: [
        {
          id: "card-7",
          title: "Approve visual system",
          details: "Confirm the final type, color, and spacing tokens.",
          person: "Nina Patel",
        },
      ],
    },
  ],
};

function findColumn(board: Board, columnId: string) {
  const column = board.columns.find((item) => item.id === columnId);
  if (!column) {
    throw new Error(`Unknown column: ${columnId}`);
  }
  return column;
}

export function addCard(board: Board, columnId: string, card: Card): Board {
  const column = findColumn(board, columnId);
  const nextCard = {
    ...card,
    title: card.title.trim(),
    details: card.details.trim(),
    person: card.person.trim(),
  };

  return {
    columns: board.columns.map((item) =>
      item.id === column.id
        ? { ...item, cards: [...item.cards, nextCard] }
        : item,
    ),
  };
}

export function deleteCard(board: Board, cardId: string): Board {
  return {
    columns: board.columns.map((column) => ({
      ...column,
      cards: column.cards.filter((card) => card.id !== cardId),
    })),
  };
}

export function moveCard(
  board: Board,
  cardId: string,
  targetColumnId: string,
): Board {
  const target = findColumn(board, targetColumnId);
  const source = board.columns.find((column) =>
    column.cards.some((card) => card.id === cardId),
  );
  if (!source) {
    throw new Error(`Unknown card: ${cardId}`);
  }

  const card = source.cards.find((item) => item.id === cardId);
  if (!card) {
    throw new Error(`Unknown card: ${cardId}`);
  }

  if (source.id === target.id) {
    return board;
  }

  return {
    columns: board.columns.map((column) => {
      if (column.id === source.id) {
        return {
          ...column,
          cards: column.cards.filter((item) => item.id !== cardId),
        };
      }
      if (column.id === target.id) {
        return { ...column, cards: [...column.cards, card] };
      }
      return column;
    }),
  };
}

export function renameColumn(
  board: Board,
  columnId: string,
  title: string,
): Board {
  const column = findColumn(board, columnId);
  const nextTitle = title.trim();

  return {
    columns: board.columns.map((item) =>
      item.id === column.id ? { ...item, title: nextTitle } : item,
    ),
  };
}
