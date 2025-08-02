<script>
  import { onMount, onDestroy } from 'svelte';
  import { notesStore } from '../stores/notesStore.ts';
  import { marked } from 'marked';
  import { tick } from 'svelte';

  export let selectedNote;

  let editorElement;
  let previewElement;
  let showPreview = false;
  let content = '';
  let autoSaveTimer;
  let lastSavedContent = '';
  let isSaving = false;
  let saveStatus = '';
  let title = '';
  let tags = '';
  let showExportMenu = false;

  // Configure marked for Zettelkasten links
  marked.setOptions({
    breaks: true,
    gfm: true
  });

  // Custom renderer for Zettelkasten links
  const renderer = new marked.Renderer();
  renderer.link = function(href, title, text) {
    if (text.startsWith('[[') && text.endsWith(']]')) {
      const noteTitle = text.slice(2, -2);
      return `<a href="#" class="zettel-link" data-note="${noteTitle}">${noteTitle}</a>`;
    }
    return `<a href="${href}" target="_blank">${text}</a>`;
  };
  marked.use({ renderer });

  // Export functions
  function exportAsMarkdown() {
    if (!selectedNote) return;
    
    const markdown = `# ${selectedNote.title}\n\n${selectedNote.content}`;
    downloadFile(markdown, `${selectedNote.title}.md`, 'text/markdown');
  }

  function exportAsJSON() {
    if (!selectedNote) return;
    
    const jsonData = {
      id: selectedNote.id,
      title: selectedNote.title,
      content: selectedNote.content,
      tags: selectedNote.tags,
      links: selectedNote.links,
      backlinks: selectedNote.backlinks,
      createdAt: selectedNote.createdAt,
      updatedAt: selectedNote.updatedAt
    };
    
    const jsonString = JSON.stringify(jsonData, null, 2);
    downloadFile(jsonString, `${selectedNote.title}.json`, 'application/json');
  }

  function exportAllAsJSON() {
    const allNotes = $notesStore.notes.map(note => ({
      id: note.id,
      title: note.title,
      content: note.content,
      tags: note.tags,
      links: note.links,
      backlinks: note.backlinks,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt
    }));
    
    const jsonString = JSON.stringify(allNotes, null, 2);
    downloadFile(jsonString, 'neural-notes-backup.json', 'application/json');
  }

  function exportAsHTML() {
    if (!selectedNote) return;
    
    const htmlContent = `
<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${selectedNote.title}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }
        h1 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
        h2, h3 { color: #555; }
        code { background: #f4f4f4; padding: 2px 4px; border-radius: 3px; }
        pre { background: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }
        blockquote { border-left: 4px solid #007bff; margin: 0; padding-left: 15px; color: #666; }
        a { color: #007bff; text-decoration: none; }
        a:hover { text-decoration: underline; }
        .zettel-link { color: #ff6b6b; font-weight: bold; }
    </style>
</head>
<body>
    <h1>${selectedNote.title}</h1>
    <div class="content">
        ${marked.parse(selectedNote.content)}
    </div>
    <div class="metadata">
        <p><strong>Etiketler:</strong> ${selectedNote.tags.join(', ')}</p>
        <p><strong>Oluşturulma:</strong> ${new Date(selectedNote.createdAt).toLocaleDateString('tr-TR')}</p>
        <p><strong>Güncellenme:</strong> ${new Date(selectedNote.updatedAt).toLocaleDateString('tr-TR')}</p>
    </div>
</body>
</html>`;
    
    downloadFile(htmlContent, `${selectedNote.title}.html`, 'text/html');
  }

  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Auto-save function
  function autoSave() {
    if (!selectedNote || content === lastSavedContent) return;
    
    isSaving = true;
    saveStatus = 'Kaydediliyor...';
    
    // Debounce auto-save
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(async () => {
      try {
        await notesStore.updateNote(selectedNote.id, {
          title: title,
          content: content,
          tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
          updatedAt: new Date().toISOString()
        });
        lastSavedContent = content;
        saveStatus = 'Kaydedildi';
        setTimeout(() => {
          saveStatus = '';
        }, 2000);
      } catch (error) {
        console.error('Auto-save error:', error);
        saveStatus = 'Kaydetme hatası!';
      } finally {
        isSaving = false;
      }
    }, 1000); // 1 saniye gecikme
  }

  // Handle content changes
  function handleContentChange() {
    content = editorElement.value;
    autoSave();
  }

  // Handle title changes
  function handleTitleChange() {
    autoSave();
  }

  // Handle tags changes
  function handleTagsChange() {
    autoSave();
  }

  // Handle folder changes
  function handleFolderChange() {
    autoSave();
  }

  // Toggle favorite
  function toggleFavorite() {
    if (!selectedNote) return;
    
    selectedNote.isFavorite = !selectedNote.isFavorite;
    autoSave();
  }

  // Handle keyboard shortcuts
  function handleKeydown(event) {
    // Ctrl+S: Manual save
    if (event.ctrlKey && event.key === 's') {
      event.preventDefault();
      manualSave();
    }
    
    // Ctrl+P: Toggle preview
    if (event.ctrlKey && event.key === 'p') {
      event.preventDefault();
      showPreview = !showPreview;
    }
  }

  // Manual save function
  async function manualSave() {
    if (!selectedNote) return;
    
    isSaving = true;
    saveStatus = 'Kaydediliyor...';
    
    try {
      await notesStore.updateNote(selectedNote.id, {
        title: title,
        content: content,
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        folder: selectedNote.folder,
        isFavorite: selectedNote.isFavorite,
        updatedAt: new Date().toISOString()
      });
      lastSavedContent = content;
      saveStatus = 'Kaydedildi!';
      setTimeout(() => {
        saveStatus = '';
      }, 2000);
    } catch (error) {
      console.error('Manual save error:', error);
      saveStatus = 'Kaydetme hatası!';
    } finally {
      isSaving = false;
    }
  }

  // Handle Zettelkasten link clicks
  function handleZettelLinkClick(event) {
    event.preventDefault();
    const noteTitle = event.target.dataset.note;
    const targetNote = $notesStore.notes.find(note => note.title === noteTitle);
    
    if (targetNote) {
      selectedNote = targetNote;
      // Dispatch event to parent
      dispatchEvent(new CustomEvent('noteSelect', { detail: targetNote }));
    }
  }

  function addZettelLink() {
    const selection = window.getSelection();
    if (selection.toString()) {
      const selectedText = selection.toString();
      const linkText = `[[${selectedText}]]`;
      
      // Replace selection with Zettelkasten link
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createTextNode(linkText));
      
      // Trigger content update
      content = editorElement.value;
    }
  }

  function formatText(command) {
    document.execCommand(command, false, null);
    editorElement.focus();
  }

  onMount(() => {
    if (editorElement) {
      editorElement.addEventListener('keydown', handleKeydown);
    }
    
    // Close export menu when clicking outside
    document.addEventListener('click', (event) => {
      if (!event.target.closest('.export-menu')) {
        showExportMenu = false;
      }
    });
  });

  onDestroy(() => {
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
    }
  });

  // Handle Zettelkasten link clicks in preview
  $: if (previewElement && showPreview) {
    tick().then(() => {
      const links = previewElement.querySelectorAll('.zettel-link');
      links.forEach(link => {
        link.addEventListener('click', handleZettelLinkClick);
      });
    });
  }

  // Update content when selectedNote changes
  $: if (selectedNote) {
    content = selectedNote.content || '';
    title = selectedNote.title || '';
    tags = selectedNote.tags ? selectedNote.tags.join(', ') : '';
    lastSavedContent = content;
    saveStatus = '';
  }
</script>

<div class="note-editor">
  {#if selectedNote}
    <!-- Editor Header -->
    <div class="editor-header">
      <div class="editor-controls">
        <button 
          class="control-btn" 
          class:active={!showPreview}
          on:click={() => showPreview = false}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
          Düzenle
        </button>
        
        <button 
          class="control-btn" 
          class:active={showPreview}
          on:click={() => showPreview = true}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
          Önizle
        </button>
      </div>

      <div class="editor-actions">
        <button class="action-btn" on:click={addZettelLink} title="Zettelkasten bağlantısı ekle (Ctrl+L)" aria-label="Zettelkasten bağlantısı ekle">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
          </svg>
        </button>
        
        <button class="action-btn" on:click={() => formatText('bold')} title="Kalın (Ctrl+B)" aria-label="Kalın yap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path>
            <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path>
          </svg>
        </button>
        
        <button class="action-btn" on:click={() => formatText('italic')} title="İtalik (Ctrl+I)" aria-label="İtalik yap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="19" y1="4" x2="10" y2="4"></line>
            <line x1="14" y1="20" x2="5" y2="20"></line>
            <line x1="15" y1="4" x2="9" y2="20"></line>
          </svg>
        </button>
      </div>
    </div>

    <!-- Note Form -->
    <div class="note-form">
      <div class="note-form-row">
        <input 
          type="text" 
          bind:value={title}
          placeholder="Not başlığı..."
          class="note-title-input"
          on:input={handleTitleChange}
        />
        
        <button 
          class="favorite-btn" 
          class:favorited={selectedNote.isFavorite}
          on:click={toggleFavorite}
          title={selectedNote.isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
      </div>
      
      <div class="note-form-row">
        <div class="folder-select-container">
          <input 
            type="text" 
            bind:value={selectedNote.folder}
            placeholder="Klasör adı..."
            class="folder-input-field"
            on:input={handleFolderChange}
            list="folder-suggestions"
          />
          <datalist id="folder-suggestions">
            <option value="Genel">📁 Genel</option>
            <option value="Ders Notları">📚 Ders Notları</option>
            <option value="İş Notları">💼 İş Notları</option>
            <option value="Kişisel">👤 Kişisel</option>
            <option value="Projeler">🚀 Projeler</option>
            <option value="Fikirler">💡 Fikirler</option>
            <option value="Günlük">📅 Günlük</option>
            <option value="Alışveriş">🛒 Alışveriş</option>
            <option value="Seyahat">✈️ Seyahat</option>
            <option value="Sağlık">🏥 Sağlık</option>
            <option value="Finans">💰 Finans</option>
            <option value="Hobiler">🎨 Hobiler</option>
          </datalist>
        </div>
        
        <input 
          type="text" 
          bind:value={tags}
          placeholder="Etiketler (virgülle ayırın)..."
          class="note-tags-input"
          on:input={handleTagsChange}
        />
      </div>
    </div>

    <!-- Editor/Preview Toggle -->
    <div class="editor-content">
      {#if showPreview}
        <!-- Preview Mode -->
        <div class="preview-container">
          <div class="markdown-preview" bind:this={previewElement}>
            {@html marked(content)}
          </div>
        </div>
      {:else}
        <!-- Editor Mode -->
        <div class="editor-container">
          <textarea 
            bind:this={editorElement}
            bind:value={content}
            placeholder="Notunuzu buraya yazın...&#10;&#10;Markdown desteği:&#10;# Başlık&#10;## Alt başlık&#10;**kalın** *italik*&#10;&#10;Zettelkasten bağlantısı:&#10;[[diğer not adı]]"
            class="note-content-editor"
            on:input={handleContentChange}
          ></textarea>
        </div>
      {/if}
    </div>

    <!-- Note Info -->
    <div class="note-info">
      <div class="note-stats">
        <span class="stat">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14,2 14,8 20,8"></polyline>
          </svg>
          {content.length} karakter
        </span>
        
        {#if selectedNote.links.length > 0}
          <span class="stat">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
            </svg>
            {selectedNote.links.length} bağlantı
          </span>
        {/if}
        
        {#if selectedNote.backlinks.length > 0}
          <span class="stat">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
            </svg>
            {selectedNote.backlinks.length} geri bağlantı
          </span>
        {/if}
      </div>
      
      <div class="note-actions">
        <div class="save-status">
          {#if isSaving}
            <span class="saving-indicator">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 12a9 9 0 11-6.219-8.56"></path>
              </svg>
              {saveStatus}
            </span>
          {:else if saveStatus}
            <span class="saved-indicator">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20,6 9,17 4,12"></polyline>
              </svg>
              {saveStatus}
            </span>
          {/if}
        </div>
        
        <div class="action-buttons">
          <div class="export-menu" class:open={showExportMenu}>
            <button class="export-btn" on:click={() => showExportMenu = !showExportMenu}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7,10 12,15 17,10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              Dışa Aktar
            </button>
            
            {#if showExportMenu}
              <div class="export-dropdown">
                <button class="export-option" on:click={exportAsMarkdown}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14,2 14,8 20,8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <polyline points="10,9 9,9 8,9"></polyline>
                  </svg>
                  Markdown (.md)
                </button>
                
                <button class="export-option" on:click={exportAsJSON}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14,2 14,8 20,8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <polyline points="10,9 9,9 8,9"></polyline>
                  </svg>
                  JSON (.json)
                </button>
                
                <button class="export-option" on:click={exportAsHTML}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14,2 14,8 20,8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <polyline points="10,9 9,9 8,9"></polyline>
                  </svg>
                  HTML (.html)
                </button>
                
                <div class="export-divider"></div>
                
                <button class="export-option" on:click={exportAllAsJSON}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14,2 14,8 20,8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <polyline points="10,9 9,9 8,9"></polyline>
                  </svg>
                  Tüm Notları Yedekle
                </button>
              </div>
            {/if}
          </div>
          
          <button class="save-btn" on:click={manualSave}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
              <polyline points="17,21 17,13 7,13 7,21"></polyline>
              <polyline points="7,3 7,8 15,8"></polyline>
            </svg>
            Kaydet
          </button>
        </div>
      </div>
    </div>

  {:else}
    <!-- Empty State -->
    <div class="empty-editor">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <polyline points="14,2 14,8 20,8"></polyline>
        <line x1="16" y1="13" x2="8" y2="13"></line>
        <line x1="16" y1="17" x2="8" y2="17"></line>
        <polyline points="10,9 9,9 8,9"></polyline>
      </svg>
      <h2>Not Seçilmedi</h2>
      <p>Düzenlemek için sol panelden bir not seçin veya yeni bir not oluşturun.</p>
    </div>
  {/if}
</div> 