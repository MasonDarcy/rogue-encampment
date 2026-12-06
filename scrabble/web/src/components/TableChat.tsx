/**
 * The table's chat: the pieces talking to each other.
 *
 * Every message is shown as plain text, through React, and never as markup. That is the
 * whole defence against a message that tries to be HTML: `<img src=x onerror=...>` typed
 * into the box arrives on everybody's screen as those characters, not as an image. So
 * there is no linking, no formatting, and nothing here may ever render a message through
 * dangerouslySetInnerHTML; the server's chat check reads this file to hold that line.
 * The server also cleans each message on the way in (invisible characters, direction
 * overrides, overlong combining marks) so what is shown is what was typed.
 */

import { useEffect, useRef, useState } from 'react';

import { CHAT_MAX_LENGTH, type ChatMessage } from '@baseball/shared';

import { CharacterSprite } from './CharacterSprite.js';

export function TableChat({
  messages,
  canSend,
  onSend,
  onEdit,
  onDelete,
  yourPiece,
  onAppeal,
  onSuggest,
}: {
  messages: readonly ChatMessage[];
  /** Only a seated player can speak, and only a seated player can edit or delete. */
  canSend: boolean;
  /** Resolves true once the server has taken the message. */
  onSend: (text: string) => Promise<boolean>;
  /** Anybody seated may reword anybody's line; resolves true once it is done. */
  onEdit: (id: string, text: string) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  /** Whose seat this is, for the Appeal button on that player's own fines. */
  yourPiece?: string;
  onAppeal?: (id: string) => void;
  /** Put a word to the keeper for the dictionary; resolves true once it is asked. */
  onSuggest?: (word: string) => Promise<boolean>;
}) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  // The word being suggested for the dictionary, while its little form is open.
  const [suggesting, setSuggesting] = useState<string | null>(null);

  const suggest = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    const word = suggesting?.trim();
    if (!word || sending || !onSuggest) return;
    setSending(true);
    const ok = await onSuggest(word);
    setSending(false);
    if (ok) setSuggesting(null);
  };
  // The line being reworded, and its words so far.
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);

  const saveEdit = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    if (!editing || sending) return;
    const text = editing.text.trim();
    if (!text) return;
    setSending(true);
    const ok = await onEdit(editing.id, text);
    setSending(false);
    if (ok) setEditing(null);
  };

  const remove = async (message: ChatMessage): Promise<void> => {
    if (!window.confirm(`Delete ${message.name}'s message for everybody?`)) return;
    if (editing?.id === message.id) setEditing(null);
    await onDelete(message.id);
  };
  const listRef = useRef<HTMLOListElement | null>(null);

  // Follow the newest message, the way a chat is read.
  const newest = messages[messages.length - 1]?.id;
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [newest]);

  const submit = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    const ok = await onSend(text);
    setSending(false);
    if (ok) setDraft('');
  };

  return (
    <section className="table-chat" aria-label="Table chat">
      <h4>Chat</h4>
      <ol className="chat-list" ref={listRef} aria-live="polite">
        {messages.length === 0 && <li className="chat-empty">Nothing said yet.</li>}
        {messages.map((message) => (
          <li
            className={message.ability || message.notice ? 'chat-line is-ability' : 'chat-line'}
            key={message.id}
            title={new Date(message.at).toLocaleTimeString()}
          >
            <CharacterSprite character={message.character} size={16} className="log-sprite" />
            <span className="chat-name">{message.name}</span>
            {editing?.id === message.id ? (
              <form className="chat-form chat-edit" onSubmit={(e) => void saveEdit(e)}>
                <input
                  type="text"
                  value={editing.text}
                  onChange={(e) => setEditing({ id: message.id, text: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setEditing(null);
                  }}
                  maxLength={CHAT_MAX_LENGTH}
                  aria-label={`Edit ${message.name}'s message`}
                  autoComplete="off"
                  enterKeyHint="done"
                  autoFocus
                />
                <button type="submit" disabled={sending || editing.text.trim().length === 0}>
                  Save
                </button>
                <button type="button" className="ghost-btn" onClick={() => setEditing(null)}>
                  Cancel
                </button>
              </form>
            ) : (
              <>
                <span className="chat-text">{message.text}</span>
                {message.appeal?.state === 'fined' && message.character === yourPiece && onAppeal && (
                  <button type="button" className="chat-appeal" onClick={() => onAppeal(message.id)}>
                    Appeal
                  </button>
                )}
                {message.appeal?.state === 'open' && (
                  <span className="chat-edited">{message.appeal.suggested ? '(waiting for an answer)' : '(appealed, waiting)'}</span>
                )}
                {message.editedBy && (
                  <span className="chat-edited">
                    {message.editedBy === message.name ? '(edited)' : `(edited by ${message.editedBy})`}
                  </span>
                )}
                {canSend && (
                  <span className="chat-tools">
                    {!message.ability && !message.notice && (
                      <button
                        type="button"
                        onClick={() => setEditing({ id: message.id, text: message.text })}
                        aria-label={`Edit ${message.name}'s message`}
                        title="Edit"
                      >
                        ✎
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void remove(message)}
                      aria-label={`Delete ${message.name}'s message`}
                      title="Delete"
                    >
                      ×
                    </button>
                  </span>
                )}
              </>
            )}
          </li>
        ))}
      </ol>
      {canSend ? (
        <form className="chat-form" onSubmit={(e) => void submit(e)}>
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={CHAT_MAX_LENGTH}
            placeholder="Say something"
            aria-label="Say something to the table"
            autoComplete="off"
            enterKeyHint="send"
          />
          <button type="submit" disabled={sending || draft.trim().length === 0}>
            Send
          </button>
        </form>
      ) : (
        <p className="chat-empty">Take a seat to chat.</p>
      )}
      {/* A word the list is missing, put to the keeper. Letters only, so the box keeps to them. */}
      {canSend &&
        onSuggest &&
        (suggesting === null ? (
          <button type="button" className="chat-suggest-open" onClick={() => setSuggesting('')}>
            Suggest a word for the dictionary
          </button>
        ) : (
          <form className="chat-form chat-suggest" onSubmit={(e) => void suggest(e)}>
            <input
              type="text"
              value={suggesting}
              onChange={(e) => setSuggesting(e.target.value.replace(/[^a-z]/gi, '').toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setSuggesting(null);
              }}
              maxLength={15}
              placeholder="A word to add"
              aria-label="A word to suggest for the dictionary"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="send"
              autoFocus
            />
            <button type="submit" disabled={sending || suggesting.length < 2}>
              Ask
            </button>
            <button type="button" className="ghost-btn" onClick={() => setSuggesting(null)}>
              Cancel
            </button>
          </form>
        ))}
    </section>
  );
}
