import { describe, expect, it } from "vitest";
import {
  addCard,
  Board,
  deleteCard,
  moveCard,
  renameColumn,
} from "./board";

const board: Board = {
  columns: [
    { id: "one", title: "One", cards: [] },
    {
      id: "two",
      title: "Two",
      cards: [
        {
          id: "card",
          title: "Original",
          details: "Details",
          person: "Alex",
        },
      ],
    },
  ],
};

describe("board operations", () => {
  it("adds a trimmed card to a column", () => {
    const result = addCard(board, "one", {
      id: "new",
      title: "  New task ",
      details: "  New details ",
      person: "  Maya ",
    });

    expect(result.columns[0].cards).toEqual([
      {
        id: "new",
        title: "New task",
        details: "New details",
        person: "Maya",
      },
    ]);
  });

  it("deletes a card", () => {
    expect(deleteCard(board, "card").columns[1].cards).toEqual([]);
  });

  it("moves a card to another column", () => {
    const result = moveCard(board, "card", "one");

    expect(result.columns[0].cards.map((card) => card.id)).toEqual(["card"]);
    expect(result.columns[1].cards).toEqual([]);
  });

  it("renames a column", () => {
    expect(renameColumn(board, "two", "  Updated ").columns[1].title).toBe(
      "Updated",
    );
  });
});
