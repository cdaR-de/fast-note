<script>
  import { onMount, onDestroy } from 'svelte';
  import { notes } from '../stores/notesStore.ts';
  import * as d3 from 'd3';

  export let selectedNote;

  let svgElement;
  let containerElement;
  let simulation;
  let nodes = [];
  let links = [];
  let zoom = null;
  let transform = { x: 0, y: 0, k: 1 };

  // Create nodes from notes
  function createNodes() {
    return $notes.map(note => ({
      id: note.id,
      title: note.title,
      content: note.content,
      tags: note.tags,
      links: note.links,
      backlinks: note.backlinks,
      radius: 25,
      color: getNodeColor(note.tags),
      isSelected: selectedNote && selectedNote.id === note.id
    }));
  }

  // Create links from Zettelkasten connections
  function createLinks() {
    const linkArray = [];
    $notes.forEach(note => {
      note.links.forEach(linkTitle => {
        const targetNote = $notes.find(n => n.title === linkTitle);
        if (targetNote) {
          linkArray.push({
            source: note.id,
            target: targetNote.id,
            sourceNote: note,
            targetNote: targetNote
          });
        }
      });
    });
    return linkArray;
  }

  function getNodeColor(tags) {
    if (tags.includes('favori')) return '#ff6b6b';
    if (tags.includes('önemli')) return '#4ecdc4';
    if (tags.includes('proje')) return '#45b7d1';
    if (tags.includes('fikir')) return '#96ceb4';
    return '#f7f1e3';
  }

  function renderMindMap() {
    if (!svgElement || !containerElement) {
      console.log('SVG or container not found');
      return;
    }

    console.log('Rendering mind map...');
    console.log('Notes:', $notes);
    console.log('Nodes:', nodes);
    console.log('Links:', links);
    console.log('Selected note:', selectedNote);

    // Clear SVG
    svgElement.innerHTML = '';

    // Get container dimensions
    const width = containerElement.clientWidth;
    const height = containerElement.clientHeight;

    console.log('Container dimensions:', width, height);

    // Set SVG dimensions
    svgElement.setAttribute('width', width);
    svgElement.setAttribute('height', height);

    if (nodes.length === 0) {
      console.log('No nodes to render');
      return;
    }

    const svg = d3.select(svgElement);

    // Create zoom behavior
    zoom = d3.zoom()
      .scaleExtent([0.1, 4])
      .on('zoom', handleZoom);

    svg.call(zoom);

    // Calculate fixed positions for nodes in a circle - NO MOVEMENT
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.25;
    
    nodes.forEach((node, index) => {
      const angle = (index / nodes.length) * 2 * Math.PI;
      node.x = centerX + radius * Math.cos(angle);
      node.y = centerY + radius * Math.sin(angle);
      // Sabit pozisyonlar - hiç değişmeyecek
      node.fx = node.x;
      node.fy = node.y;
    });

    // Create a group for all content
    const g = svg.append('g');

    // Create links with fixed positions
    if (links.length > 0) {
      const link = g.append('g')
        .attr('class', 'links')
        .selectAll('line')
        .data(links)
        .enter().append('line')
        .attr('stroke', '#007bff')
        .attr('stroke-opacity', 0.8)
        .attr('stroke-width', 3)
        .attr('x1', function(d) { return d.sourceNote.x; })
        .attr('y1', function(d) { return d.sourceNote.y; })
        .attr('x2', function(d) { return d.targetNote.x; })
        .attr('y2', function(d) { return d.targetNote.y; })
        .on('mouseenter', function(event, d) {
          d3.select(this)
            .attr('stroke-width', 5)
            .attr('stroke', '#ff6b6b');
        })
        .on('mouseleave', function(event, d) {
          d3.select(this)
            .attr('stroke-width', 3)
            .attr('stroke', '#007bff');
        });
    }

    // Create nodes with fixed positions - NO SIMULATION
    const node = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(nodes)
      .enter().append('g')
      .attr('class', 'node')
      .attr('transform', function(d) { return `translate(${d.x},${d.y})`; })
      .call(d3.drag()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended))
      .on('click', handleNodeClick)
      .on('mouseenter', handleNodeMouseEnter)
      .on('mouseleave', handleNodeMouseLeave)
      .on('dblclick', handleNodeDoubleClick);

    // Add circles to nodes
    node.append('circle')
      .attr('r', function(d) { return d.radius; })
      .attr('fill', function(d) { return d.color; })
      .attr('stroke', function(d) { return d.isSelected ? '#007bff' : '#333'; })
      .attr('stroke-width', function(d) { return d.isSelected ? 3 : 2; })
      .attr('opacity', 0.9);

    // Add text labels
    node.append('text')
      .text(function(d) { 
        return d.title.length > 10 ? d.title.substring(0, 10) + '...' : d.title; 
      })
      .attr('text-anchor', 'middle')
      .attr('dy', '.35em')
      .attr('font-size', '9px')
      .attr('font-weight', 'bold')
      .attr('fill', function(d) { return d.isSelected ? '#007bff' : '#333'; });

    // Add connection count badges only for nodes with connections
    node.each(function(d) {
      const linkCount = d.links ? d.links.length : 0;
      const backlinkCount = d.backlinks ? d.backlinks.length : 0;
      const totalConnections = linkCount + backlinkCount;
      
      if (totalConnections > 0) {
        const nodeGroup = d3.select(this);
        
        nodeGroup.append('circle')
          .attr('r', 5)
          .attr('cx', d.radius + 2)
          .attr('cy', -d.radius + 2)
          .attr('fill', '#ff6b6b')
          .attr('stroke', '#fff')
          .attr('stroke-width', 1);

        nodeGroup.append('text')
          .text(totalConnections)
          .attr('x', d.radius + 2)
          .attr('y', -d.radius + 2)
          .attr('text-anchor', 'middle')
          .attr('dy', '.35em')
          .attr('font-size', '7px')
          .attr('font-weight', 'bold')
          .attr('fill', '#fff');
      }
    });

    // Zoom handler
    function handleZoom(event) {
      transform = event.transform;
      g.attr('transform', event.transform);
    }

    // Drag functions - NO SIMULATION INVOLVED
    function dragstarted(event, d) {
      // Hiçbir şey yapma - sadece pozisyonu kaydet
    }

    function dragged(event, d) {
      // Sadece görsel güncelleme - hiç simulation yok
      d3.select(event.sourceEvent.target.closest('.node'))
        .attr('transform', `translate(${event.x},${event.y})`);
    }

    function dragended(event, d) {
      // Hiçbir şey yapma
    }

    function handleNodeClick(event, d) {
      console.log('Node clicked:', d);
      // Dispatch event to select note
      dispatchEvent(new CustomEvent('noteSelect', { 
        detail: $notes.find(note => note.id === d.id) 
      }));
    }

    function handleNodeDoubleClick(event, d) {
      console.log('Node double clicked:', d);
      // Düzenleyici görünümüne geç ve notu seç
      dispatchEvent(new CustomEvent('viewChange', { detail: 'editor' }));
      dispatchEvent(new CustomEvent('noteSelect', { 
        detail: $notes.find(note => note.id === d.id) 
      }));
    }

    function handleNodeMouseEnter(event, d) {
      // Sadece görsel efekt - HİÇ HAREKET YOK
      d3.select(event.currentTarget).select('circle')
        .transition()
        .duration(200)
        .attr('r', d.radius * 1.1)
        .attr('stroke-width', 4);
    }

    function handleNodeMouseLeave(event, d) {
      // Sadece görsel efekt - HİÇ HAREKET YOK
      d3.select(event.currentTarget).select('circle')
        .transition()
        .duration(200)
        .attr('r', d.radius)
        .attr('stroke-width', d.isSelected ? 3 : 2);
    }
  }

  function resetZoom() {
    console.log('Reset zoom clicked');
    if (zoom && svgElement) {
      d3.select(svgElement).transition().duration(750).call(
        zoom.transform,
        d3.zoomIdentity
      );
    }
  }

  function zoomIn() {
    if (zoom && svgElement) {
      d3.select(svgElement).transition().duration(300).call(
        zoom.scaleBy,
        1.5
      );
    }
  }

  function zoomOut() {
    if (zoom && svgElement) {
      d3.select(svgElement).transition().duration(300).call(
        zoom.scaleBy,
        0.75
      );
    }
  }

  // Update when notes change
  $: if ($notes.length > 0) {
    nodes = createNodes();
    links = createLinks();
    console.log('Notes updated, nodes:', nodes, 'links:', links);
    renderMindMap();
  }

  // Update when selectedNote changes
  $: if (selectedNote) {
    console.log('Selected note changed:', selectedNote);
    nodes = createNodes();
    renderMindMap();
  }

  onMount(() => {
    console.log('MindMap mounted');
    nodes = createNodes();
    links = createLinks();
    renderMindMap();
    
    // Listen for zoom events
    document.addEventListener('zoomIn', () => {
      zoomIn();
    });
    
    document.addEventListener('zoomOut', () => {
      zoomOut();
    });
  });

  onDestroy(() => {
    // No simulation to stop
  });
</script>

<div class="mindmap-container" bind:this={containerElement}>
  <!-- MindMap Controls -->
  <div class="mindmap-controls">
    <button class="control-btn" on:click={resetZoom}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M12 1v6m0 6v6"></path>
        <path d="M19.78 4.22l-4.24 4.24"></path>
        <path d="M4.22 19.78l4.24-4.24"></path>
        <path d="M1 12h6m6 0h6"></path>
        <path d="M19.78 19.78l-4.24-4.24"></path>
        <path d="M4.22 4.22l4.24 4.24"></path>
      </svg>
      Merkeze Al
    </button>
    
    <div class="zoom-controls">
      <button class="zoom-btn" on:click={zoomOut} title="Uzaklaştır (Ctrl + -)">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          <line x1="8" y1="11" x2="14" y2="11"></line>
        </svg>
      </button>
      
      <span class="zoom-level">{Math.round(transform.k * 100)}%</span>
      
      <button class="zoom-btn" on:click={zoomIn} title="Yakınlaştır (Ctrl + +)">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          <line x1="11" y1="8" x2="11" y2="14"></line>
          <line x1="8" y1="11" x2="14" y2="11"></line>
        </svg>
      </button>
    </div>
    
    <div class="legend">
      <div class="legend-item">
        <div class="legend-color" style="background-color: #ff6b6b;"></div>
        <span>Favori</span>
      </div>
      <div class="legend-item">
        <div class="legend-color" style="background-color: #4ecdc4;"></div>
        <span>Önemli</span>
      </div>
      <div class="legend-item">
        <div class="legend-color" style="background-color: #45b7d1;"></div>
        <span>Proje</span>
      </div>
      <div class="legend-item">
        <div class="legend-color" style="background-color: #96ceb4;"></div>
        <span>Fikir</span>
      </div>
    </div>
  </div>

  <!-- MindMap Stats -->
  <div class="mindmap-stats">
    <div class="stat">
      <span class="stat-number">{nodes.length}</span>
      <span class="stat-label">Not</span>
    </div>
    <div class="stat">
      <span class="stat-number">{links.length}</span>
      <span class="stat-label">Bağlantı</span>
    </div>
    <div class="stat">
      <span class="stat-number">{nodes.filter(n => n.links.length > 0 || n.backlinks.length > 0).length}</span>
      <span class="stat-label">Bağlantılı</span>
    </div>
    {#if selectedNote}
      <div class="stat">
        <span class="stat-number">1</span>
        <span class="stat-label">Seçili</span>
      </div>
    {/if}
  </div>

  <!-- SVG Container -->
  <svg bind:this={svgElement} class="mindmap-svg">
    <!-- D3 will populate this -->
  </svg>

  <!-- Instructions -->
  <div class="mindmap-instructions">
    <h3>Zihin Haritası Kullanımı</h3>
    <ul>
      <li>Düğümleri sürükleyerek yeniden konumlandırabilirsiniz</li>
      <li>Fare tekerleği ile yakınlaştırıp uzaklaştırabilirsiniz</li>
      <li>Düğümlere tıklayarak notu seçebilirsiniz</li>
      <li>Kırmızı rozetler bağlantı sayısını gösterir</li>
      <li>Renkler etiketlere göre kategorize edilir</li>
      <li>Seçili notlar mavi çerçeve ile gösterilir</li>
    </ul>
  </div>
</div> 