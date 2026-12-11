"use client";

import {
  closestCorners,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  addCard,
  Board,
  Card,
  Column,
  deleteCard,
  initialBoard,
  moveCard,
  renameColumn,
} from "@/lib/board";

type Theme = "light" | "dark";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function CardPreview({ card }: { card: Card }) {
  return (
    <article className="card card-preview">
      <p className="card-title">{card.title}</p>
      <p className="card-details">{card.details}</p>
      <div className="person">
        <span className="avatar" aria-hidden="true">
          {getInitials(card.person)}
        </span>
        <span>{card.person}</span>
      </div>
    </article>
  );
}

function KanbanCard({
  card,
  onDelete,
}: {
  card: Card;
  onDelete: (cardId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: card.id });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`card${isDragging ? " card-dragging" : ""}`}
      data-card-id={card.id}
    >
      <div className="card-heading">
        <p className="card-title">{card.title}</p>
        <button
          className="icon-button"
          type="button"
          aria-label={`Delete ${card.title}`}
          onClick={() => onDelete(card.id)}
        >
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <p className="card-details">{card.details}</p>
      <div className="card-footer">
        <div className="person">
          <span className="avatar" aria-hidden="true">
            {getInitials(card.person)}
          </span>
          <span>{card.person}</span>
        </div>
        <button
          className="drag-handle"
          type="button"
          aria-label={`Drag ${card.title}`}
          {...listeners}
          {...attributes}
        >
          <span aria-hidden="true">::</span>
        </button>
      </div>
    </article>
  );
}

function AddCardForm({
  columnTitle,
  onCancel,
  onCreate,
}: {
  columnTitle: string;
  onCancel: () => void;
  onCreate: (card: Omit<Card, "id">) => void;
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const details = String(form.get("details") ?? "").trim();
    const person = String(form.get("person") ?? "").trim();

    if (!title || !details || !person) {
      return;
    }

    onCreate({ title, details, person });
  }

  return (
    <form className="add-card-form" onSubmit={handleSubmit}>
      <label>
        <span>Title</span>
        <input name="title" required autoFocus />
      </label>
      <label>
        <span>Details</span>
        <textarea name="details" rows={3} required />
      </label>
      <label>
        <span>Responsible person</span>
        <input name="person" required />
      </label>
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="button button-primary" type="submit">
          Create card
        </button>
      </div>
      <span className="sr-only">Add card to {columnTitle}</span>
    </form>
  );
}

function KanbanColumn({
  column,
  onAdd,
  onDelete,
  onRename,
}: {
  column: Column;
  onAdd: (columnId: string, card: Omit<Card, "id">) => void;
  onDelete: (cardId: string) => void;
  onRename: (columnId: string, title: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState(column.title);
  const { isOver, setNodeRef } = useDroppable({ id: column.id });

  function submitTitle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextTitle = title.trim();
    if (nextTitle) {
      onRename(column.id, nextTitle);
      setEditing(false);
    }
  }

  return (
    <section
      ref={setNodeRef}
      className={`column${isOver ? " column-over" : ""}`}
      data-column-id={column.id}
    >
      <header className="column-header">
        {editing ? (
          <form className="rename-form" onSubmit={submitTitle}>
            <label className="sr-only" htmlFor={`title-${column.id}`}>
              Column title
            </label>
            <input
              id={`title-${column.id}`}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              onBlur={() => setEditing(false)}
              autoFocus
            />
          </form>
        ) : (
          <div className="column-title-row">
            <h2>{column.title}</h2>
            <button
              className="icon-button"
              type="button"
              aria-label={`Rename ${column.title}`}
              onClick={() => setEditing(true)}
            >
              <span aria-hidden="true">Edit</span>
            </button>
          </div>
        )}
        <span className="count" aria-label={`${column.cards.length} cards`}>
          {column.cards.length}
        </span>
      </header>
      <div className="card-list">
        {column.cards.map((card) => (
          <KanbanCard key={card.id} card={card} onDelete={onDelete} />
        ))}
      </div>
      {adding ? (
        <AddCardForm
          columnTitle={column.title}
          onCancel={() => setAdding(false)}
          onCreate={(card) => {
            onAdd(column.id, card);
            setAdding(false);
          }}
        />
      ) : (
        <button
          className="add-button"
          type="button"
          aria-label={`Add card to ${column.title}`}
          onClick={() => setAdding(true)}
        >
          <span aria-hidden="true">+</span>
          Add card
        </button>
      )}
    </section>
  );
}

export default function KanbanBoard() {
  const [board, setBoard] = useState<Board>(initialBoard);
  const [theme, setTheme] = useState<Theme>("light");
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const activeCard = useMemo(
    () =>
      board.columns
        .flatMap((column) => column.cards)
        .find((card) => card.id === activeCardId),
    [activeCardId, board],
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveCardId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveCardId(null);
    if (!event.over) {
      return;
    }

    setBoard((current) =>
      moveCard(current, String(event.active.id), String(event.over?.id)),
    );
  }

  function handleAdd(columnId: string, card: Omit<Card, "id">) {
    setBoard((current) =>
      addCard(current, columnId, {
        id: crypto.randomUUID(),
        ...card,
      }),
    );
  }

  function handleDelete(cardId: string) {
    setBoard((current) => deleteCard(current, cardId));
  }

  function handleRename(columnId: string, title: string) {
    setBoard((current) => renameColumn(current, columnId, title));
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Northstar workspace</p>
          <h1>Project board</h1>
        </div>
        <button
          className="theme-toggle"
          type="button"
          onClick={() => setTheme((current) => (current === "light" ? "dark" : "light"))}
          aria-label={`Switch to ${theme === "light" ? "night" : "day"} mode`}
        >
          <span className="theme-dot" aria-hidden="true" />
          {theme === "light" ? "Night mode" : "Day mode"}
        </button>
      </header>

      <section className="board-heading">
        <div>
          <p className="board-kicker">Product launch</p>
          <h2>Release plan</h2>
        </div>
        <p className="board-summary">
          Five clear stages. Move work forward as the team gets it done.
        </p>
      </section>

      <DndContext
        id="kanban-board"
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragCancel={() => setActiveCardId(null)}
        onDragEnd={handleDragEnd}
      >
        <div className="board" aria-label="Kanban board">
          {board.columns.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              onAdd={handleAdd}
              onDelete={handleDelete}
              onRename={handleRename}
            />
          ))}
        </div>
        <DragOverlay>{activeCard ? <CardPreview card={activeCard} /> : null}</DragOverlay>
      </DndContext>
    </main>
  );
}
