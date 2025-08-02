<script>
  import { marked } from 'marked';
  
  export let value = '';
  export let placeholder = '';
  export let readonly = false;
  
  let showPreview = false;
  
  $: if (value) {
    // Auto-save or other logic can be added here
  }
</script>

<div class="markdown-editor">
  <div class="editor-controls">
    <button 
      class="control-btn" 
      class:active={!showPreview}
      on:click={() => showPreview = false}
    >
      Düzenle
    </button>
    
    <button 
      class="control-btn" 
      class:active={showPreview}
      on:click={() => showPreview = true}
    >
      Önizle
    </button>
  </div>

  <div class="editor-content">
    {#if showPreview}
      <div class="preview">
        {@html marked(value)}
      </div>
    {:else}
      <textarea 
        bind:value
        {placeholder}
        {readonly}
        class="editor"
      />
    {/if}
  </div>
</div>

<style>
  .markdown-editor {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .editor-controls {
    display: flex;
    gap: 0.5rem;
    padding: 0.5rem;
    border-bottom: 1px solid #e5e7eb;
  }

  .control-btn {
    padding: 0.5rem 1rem;
    border: 1px solid #d1d5db;
    border-radius: 0.375rem;
    background: white;
    cursor: pointer;
    transition: all 0.2s;
  }

  .control-btn.active {
    background: #3b82f6;
    color: white;
    border-color: #3b82f6;
  }

  .editor-content {
    flex: 1;
    overflow: hidden;
  }

  .editor {
    width: 100%;
    height: 100%;
    border: none;
    outline: none;
    padding: 1rem;
    font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
    font-size: 0.875rem;
    line-height: 1.6;
    resize: none;
  }

  .preview {
    padding: 1rem;
    height: 100%;
    overflow-y: auto;
    line-height: 1.6;
  }

  .preview :global(h1),
  .preview :global(h2),
  .preview :global(h3),
  .preview :global(h4),
  .preview :global(h5),
  .preview :global(h6) {
    margin-top: 1.5rem;
    margin-bottom: 0.5rem;
  }

  .preview :global(p) {
    margin-bottom: 1rem;
  }

  .preview :global(code) {
    background: #f3f4f6;
    padding: 0.125rem 0.25rem;
    border-radius: 0.25rem;
    font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
  }

  .preview :global(pre) {
    background: #f3f4f6;
    padding: 1rem;
    border-radius: 0.5rem;
    overflow-x: auto;
    margin: 1rem 0;
  }
</style> 