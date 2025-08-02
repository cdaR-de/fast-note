<script>
  import { notes } from '../stores/notesStore.ts';
  
  export let selectedNote = null;
  export let onNoteSelect = () => {};
  
  function handleNoteClick(note) {
    onNoteSelect(note);
  }
  
  function handleKeyDown(event, note) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onNoteSelect(note);
    }
  }
</script>

<div class="note-list">
  {#each $notes as note (note.id)}
    <button
      class="note-item"
      class:selected={selectedNote && selectedNote.id === note.id}
      on:click={() => handleNoteClick(note)}
      on:keydown={(e) => handleKeyDown(e, note)}
      type="button"
      aria-label="Select note: {note.title}"
    >
      <div class="note-header">
        <h3 class="note-title">{note.title}</h3>
        <div class="note-meta">
          <span class="note-date">
            {new Date(note.updatedAt).toLocaleDateString()}
          </span>
        </div>
      </div>
      
      <p class="note-preview">
        {note.content.replace(/[#*`]/g, '').substring(0, 100)}
        {note.content.length > 100 ? '...' : ''}
      </p>
      
      {#if note.tags.length > 0}
        <div class="note-tags">
          {#each note.tags.slice(0, 3) as tag}
            <span class="tag">{tag}</span>
          {/each}
          {#if note.tags.length > 3}
            <span class="tag more">+{note.tags.length - 3}</span>
          {/if}
        </div>
      {/if}
    </button>
  {/each}
</div>

<style>
  .note-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.5rem;
  }

  .note-item {
    display: block;
    width: 100%;
    text-align: left;
    padding: 1rem;
    border: 1px solid #e5e7eb;
    border-radius: 0.5rem;
    background: white;
    cursor: pointer;
    transition: all 0.2s;
  }

  .note-item:hover {
    border-color: #3b82f6;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .note-item.selected {
    border-color: #3b82f6;
    background-color: rgba(59, 130, 246, 0.05);
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  }

  .note-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 0.5rem;
  }

  .note-title {
    font-size: 1rem;
    font-weight: 600;
    color: #111827;
    margin: 0;
    flex: 1;
  }

  .note-meta {
    font-size: 0.75rem;
    color: #6b7280;
  }

  .note-preview {
    font-size: 0.875rem;
    color: #6b7280;
    margin-bottom: 0.5rem;
    line-height: 1.4;
  }

  .note-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }

  .tag {
    padding: 0.125rem 0.5rem;
    background-color: #f3f4f6;
    color: #374151;
    border-radius: 0.25rem;
    font-size: 0.625rem;
    font-weight: 500;
  }

  .tag.more {
    background-color: #3b82f6;
    color: white;
  }
</style> 