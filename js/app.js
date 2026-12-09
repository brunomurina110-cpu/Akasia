/**
 * AKASIA - Aplicación Principal
 * Catálogo interactivo, conmutador de imágenes de autor, modales y WhatsApp.
 */

(() => {
  // Cargar dependencias globales expuestas por data.js
  const { DEFAULT_CONFIG, NECKLACES_DATA, DROP_2_DATA, CLASICOS_DATA, LOOKBOOK_GALLERY } = window;

  class AkasiaApp {
    constructor() {
      this.necklaces = NECKLACES_DATA ? [...NECKLACES_DATA] : [];
      this.drop2 = DROP_2_DATA ? [...DROP_2_DATA] : [];
      this.clasicos = CLASICOS_DATA ? [...CLASICOS_DATA] : [];
      this.currentFilter = 'all'; // 'all', 'available', 'sold'
      this.searchQuery = '';
      this.selectedProduct = null;
      this.selectedCollection = null;
      this.selectedColor = null;
      this.modalActiveTab = 'flat'; // 'flat' | 'worn'
      this.cartStorageKey = 'akasia_cart_v1';
      this.cart = [];
      this.toastTimer = null;

      this.init();
    }

    init() {
      this.cart = this.loadCart();
      this.renderCatalog();
      this.renderDrop2();
      this.renderClasicos();
      this.updateHeaderCounter();
      this.setupEventListeners();
      this.setupModal();
      this.setupCartDrawer();
      this.setupHeroCarousel();
      this.setupScrollPrompt();
      this.setupDropsPortal();
      this.setupMobileNav();
      this.updateFloatingWhatsApp();
    }

    /**
     * Resuelve un producto y su colección normalizada
     */
    resolveProduct(productId, collection = null) {
      const lookup = [
        { key: 'drop-1', list: this.necklaces },
        { key: 'drop-2', list: this.drop2 },
        { key: 'clasicos', list: this.clasicos }
      ];

      if (collection) {
        const target = lookup.find(entry => entry.key === collection);
        if (target) {
          const found = target.list.find(p => p.id === productId);
          if (found) return { product: found, collection: target.key };
        }
      }

      for (const entry of lookup) {
        const found = entry.list.find(p => p.id === productId);
        if (found) return { product: found, collection: entry.key };
      }

      return null;
    }

    getCollectionLabel(collection) {
      if (collection === 'drop-1') return 'Drop 1';
      if (collection === 'drop-2') return 'Drop 2';
      if (collection === 'clasicos') return 'Classics';
      return 'Akasia';
    }

    isProductSoldOut(product) {
      if (!product) return true;
      if (product.isClassic) return false;
      if (product.isSold) return true;
      if (Array.isArray(product.colors) && product.colors.length > 0) {
        return product.colors.every(c => Boolean(c.isSold));
      }
      return false;
    }

    getDefaultColor(product) {
      if (!product || !Array.isArray(product.colors) || product.colors.length === 0) return null;
      return product.colors.find(c => !c.isSold) || product.colors[0];
    }

    parsePrice(priceStr) {
      if (!priceStr) return null;
      const digits = String(priceStr).replace(/[^\d]/g, '');
      if (!digits) return null;
      const parsed = parseInt(digits, 10);
      return Number.isNaN(parsed) ? null : parsed;
    }

    formatPrice(amount) {
      return String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }

    /**
     * Genera el enlace directo a WhatsApp con mensaje pre-armado
     */
    generateWhatsAppLink(necklace = null, colorVariant = null) {
      const phoneNumber = DEFAULT_CONFIG.whatsappNumber;
      let text = '';

      if (necklace) {
        const hasPrice = Boolean(necklace.price && String(necklace.price).trim());
        const priceLabel = hasPrice ? ` (${DEFAULT_CONFIG.currency} ${necklace.price})` : '';
        const colorLabel = (colorVariant && colorVariant.name) ? ` (color *${colorVariant.name}*)` : '';

        if (necklace.isClassic) {
          text = `¡Hola Akasia! ✨ Me interesa el collar clásico *${necklace.name}*${colorLabel}${priceLabel} de la línea complementaria. ¿Cómo puedo encargarlo?`;
        } else if (hasPrice) {
          text = `¡Hola Akasia! ✨ Me interesa el collar  *${necklace.name}*${colorLabel}${priceLabel}  ¿Sigue disponible para compra?`;
        } else {
          text = `¡Hola Akasia! ✨ Me interesa el collar *${necklace.name}*${colorLabel}. ¿Cuál es su precio y sigue disponible para compra?`;
        }
      } else {
        text = `¡Hola Akasia! ✨ Vi su catálogo online de collares y me gustaría hacer una consulta personalizada.`;
      }

      return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(text)}`;
    }

    /**
     * Genera el enlace de WhatsApp con todos los collares agregados al carrito
     */
    generateCartWhatsAppLink() {
      const phoneNumber = DEFAULT_CONFIG.whatsappNumber;
      const hydrated = this.getHydratedCartItems();

      if (hydrated.length === 0) {
        return this.generateWhatsAppLink();
      }

      let confirmedTotal = 0;
      let consultUnits = 0;

      const lines = hydrated.map(({ product, collection, color, quantity }) => {
        const colLabel = this.getCollectionLabel(collection);
        const colorPart = color ? ` — Color: ${color.name}` : '';
        const unitPrice = this.parsePrice(product.price);

        if (unitPrice !== null) {
          confirmedTotal += unitPrice * quantity;
          const priceSuffix = quantity > 1
            ? `${DEFAULT_CONFIG.currency} ${product.price} c/u`
            : `${DEFAULT_CONFIG.currency} ${product.price}`;
          return `• *${product.name}*${colorPart} (${colLabel}) x${quantity} — ${priceSuffix}`;
        }

        consultUnits += quantity;
        return `• *${product.name}*${colorPart} (${colLabel}) x${quantity} — Consultar precio`;
      });

      let summaryLine = '';
      if (confirmedTotal > 0 && consultUnits === 0) {
        summaryLine = `\nTotal estimado: *${DEFAULT_CONFIG.currency} ${this.formatPrice(confirmedTotal)}*\n`;
      } else if (confirmedTotal > 0 && consultUnits > 0) {
        const consultText = consultUnits === 1 ? '1 pieza a consultar' : `${consultUnits} piezas a consultar`;
        summaryLine = `\nSubtotal confirmado: *${DEFAULT_CONFIG.currency} ${this.formatPrice(confirmedTotal)}* (+ ${consultText})\n`;
      }

      const closingLine = consultUnits > 0
        ? '¿Me confirman precios, disponibilidad y cómo seguimos con el pedido?'
        : '¿Me confirman disponibilidad y cómo seguimos con el pedido?';

      const text = `¡Hola Akasia! ✨ Quiero consultar/pedir los siguientes collares de mi carrito:\n\n${lines.join('\n')}\n${summaryLine}\n${closingLine}`;
      return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(text)}`;
    }

    updateHeaderCounter() {
      const counterEl = document.getElementById('availableCounter');
      const scope = counterEl ? (counterEl.getAttribute('data-counter-scope') || 'all') : 'all';

      let targetCollection = [];
      if (scope === 'drop-1') {
        targetCollection = this.necklaces;
      } else if (scope === 'drop-2') {
        targetCollection = this.drop2;
      } else {
        targetCollection = [...this.necklaces, ...this.drop2];
      }

      const availableCount = targetCollection.filter(n => !this.isProductSoldOut(n)).length;

      if (counterEl) {
        if (availableCount > 1) {
          counterEl.classList.remove('is-sold');
          counterEl.title = `${availableCount} piezas disponibles listas para compra`;
          counterEl.innerHTML = `<span class="dot"></span> <span class="counter-number">${availableCount}</span> <span class="counter-label">disponibles</span>`;
        } else if (availableCount === 1) {
          counterEl.classList.remove('is-sold');
          counterEl.title = '1 pieza disponible lista para compra';
          counterEl.innerHTML = `<span class="dot"></span> <span class="counter-number">1</span> <span class="counter-label">disponible</span>`;
        } else {
          const soldLabel = scope === 'drop-1'
            ? 'Drop 1 agotado'
            : scope === 'drop-2'
              ? 'Drop 2 agotado'
              : 'Drops agotados';
          counterEl.classList.add('is-sold');
          counterEl.title = 'Colección actualmente agotada';
          counterEl.innerHTML = `<span class="dot"></span> <span class="counter-label">${soldLabel}</span>`;
        }
      }

      // Actualizar números en filtros (solo Todos y Disponibles)
      const allBtn = document.querySelector('[data-filter="all"]');
      const availBtn = document.querySelector('[data-filter="available"]');

      if (allBtn) allBtn.textContent = `Todos (${targetCollection.length})`;
      if (availBtn) availBtn.textContent = `Disponibles (${availableCount})`;
    }

    updateFloatingWhatsApp() {
      const floatingBtn = document.getElementById('floatingWaBtn');
      const footerBtn = document.getElementById('footerWaLink');
      const link = this.generateWhatsAppLink();
      if (floatingBtn) {
        floatingBtn.href = link;
        floatingBtn.target = '_blank';
        floatingBtn.rel = 'noopener noreferrer';
      }
      if (footerBtn) {
        footerBtn.href = link;
        footerBtn.target = '_blank';
        footerBtn.rel = 'noopener noreferrer';
      }
    }

    getFilteredNecklaces() {
      const filtered = this.necklaces.filter(item => {
        // Filtro de estado
        if (this.currentFilter === 'available' && item.isSold) return false;
        if (this.currentFilter === 'sold' && !item.isSold) return false;

        // Filtro de búsqueda
        if (this.searchQuery) {
          const q = this.searchQuery.toLowerCase();
          const matchesName = item.name.toLowerCase().includes(q);
          const matchesLength = item.length.toLowerCase().includes(q);
          const matchesDiameter = item.diameter.toLowerCase().includes(q);
          return matchesName || matchesLength || matchesDiameter;
        }

        return true;
      });

      // Ordenar: Piezas disponibles primero, piezas no disponibles/vendidas al fondo
      return filtered.sort((a, b) => {
        if (a.isSold === b.isSold) return 0;
        return a.isSold ? 1 : -1;
      });
    }

    renderProductCard(item, { isClassic = false, isDrop2 = false } = {}) {
      const collection = isClassic ? 'clasicos' : (isDrop2 ? 'drop-2' : 'drop-1');
      const isSold = this.isProductSoldOut(item) && !isClassic;
      const hasWorn = Boolean(item.wornImage && String(item.wornImage).trim());
      const hasPrice = Boolean(item.price && String(item.price).trim());
      const hasLength = Boolean(item.length && String(item.length).trim());
      const hasDiameter = Boolean(item.diameter && String(item.diameter).trim());
      const hasColors = Array.isArray(item.colors) && item.colors.length > 1;
      const availableColorsCount = hasColors ? item.colors.filter(c => !c.isSold).length : 0;

      const priceHtml = hasPrice
        ? `<span class="card-price">${DEFAULT_CONFIG.currency} ${item.price}</span>`
        : `<span class="card-price card-price-consult">Consultar</span>`;

      const colorsPreviewLabel = hasColors
        ? (availableColorsCount > 0 && availableColorsCount < item.colors.length
          ? `${availableColorsCount} ${availableColorsCount === 1 ? 'color disponible' : 'colores disponibles'}`
          : `${item.colors.length} colores · Ver opciones`)
        : '';

      const colorsPreviewHtml = hasColors ? `
            <!-- Indicador de variantes de color -->
            <button type="button" class="card-colors-preview" data-action="view-modal" data-id="${item.id}" data-collection="${collection}" title="Ver colores disponibles">
              <span class="card-color-dots" aria-hidden="true">
                ${item.colors.map(c => `<span class="card-color-dot ${c.isSold ? 'is-sold-dot' : ''}" style="background-color: ${c.hex};"></span>`).join('')}
              </span>
              <span class="card-colors-label">${colorsPreviewLabel}</span>
            </button>` : '';

      const specsHtml = (hasLength || hasDiameter) ? `
            <!-- Ficha Técnica (Largo y Diámetro) -->
            <div class="card-specs-row">
              ${hasLength ? `<span class="spec-pill">Largo: <strong>${item.length}</strong></span>` : ''}
              ${hasDiameter ? `<span class="spec-pill">Diámetro: <strong>${item.diameter}</strong></span>` : ''}
            </div>` : '';

      const wornImgHtml = hasWorn ? `
            <!-- Foto 2: Puesta en Modelo / Lookbook -->
            <img src="${item.wornImage}" 
                 alt="${item.name} - En modelo" 
                 class="card-img card-img-worn" 
                 loading="lazy"
                 decoding="async">

            <button type="button" class="card-photo-toggle-hint" data-action="toggle-photo" aria-pressed="false" title="Alternar vista pieza / en modelo">
              <span class="toggle-hint-label">✦ Ver en modelo</span>
            </button>` : '';

      const uniqueBadgeLabel = isClassic ? 'CLASSIC' : (isDrop2 ? 'DROP 2' : '1 OF 1');
      const statusBadgeClass = isSold ? 'sold' : 'available';
      const statusBadgeLabel = isSold ? (isDrop2 ? 'AGOTADO' : 'VENDIDO') : 'DISPONIBLE';
      const soldBtnTitle = isDrop2 ? 'Esta pieza se encuentra agotada' : 'Esta pieza única ya ha sido vendida';
      const soldBtnLabel = isDrop2 ? 'Agotado' : 'Pieza Vendida';

      return `
        <article class="product-card ${isSold ? 'is-sold' : ''}" data-id="${item.id}">
          <!-- Contenedor de Imagen con Efecto Hover/Touch -->
          <div class="card-media-wrapper ${hasWorn ? '' : 'is-single-photo'}" data-action="view-modal" data-id="${item.id}" data-collection="${collection}" title="Click para ver en detalle">
            <div class="card-badges">
              <span class="badge-unique">${uniqueBadgeLabel}</span>
              <span class="badge-status ${statusBadgeClass}">
                ${statusBadgeLabel}
              </span>
            </div>

            <!-- Foto 1: Flat Lay Studio -->
            <img src="${item.flatImage}" 
                 alt="${item.name} - Vista Principal" 
                 class="card-img card-img-flat" 
                 loading="lazy">
            ${wornImgHtml}
          </div>

          <!-- Contenido de la Tarjeta -->
          <div class="card-content">
            <div class="card-header-row">
              <h3 class="card-title">${item.name}</h3>
              ${priceHtml}
            </div>
            ${colorsPreviewHtml}
            ${specsHtml}

            <!-- Acciones -->
            <div class="card-actions">
              ${isSold ? `
                <button class="btn-buy-wa btn-sold-out" disabled title="${soldBtnTitle}">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
                  </svg>
                  ${soldBtnLabel}
                </button>
              ` : `
                <button type="button" class="btn-buy-wa btn-add-cart" data-action="add-to-cart" data-id="${item.id}" data-collection="${collection}" title="Agregar al carrito">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                  </svg>
                  <span>Agregar al carrito</span>
                </button>
              `}

              <button class="btn-view-detail" data-action="view-modal" data-id="${item.id}" data-collection="${collection}" title="Ver ficha completa">
                Detalles
              </button>
            </div>
          </div>
        </article>
      `;
    }

    bindProductGridEvents(grid) {
      const updateToggleHint = (wrapper) => {
        const btn = wrapper.querySelector('[data-action="toggle-photo"]');
        if (!btn) return;
        const showingWorn = wrapper.classList.contains('show-worn') || wrapper.classList.contains('is-hovered');
        btn.setAttribute('aria-pressed', wrapper.classList.contains('show-worn') ? 'true' : 'false');
        const label = btn.querySelector('.toggle-hint-label');
        if (label) {
          label.textContent = showingWorn ? '✦ Ver pieza' : '✦ Ver en modelo';
        }
      };

      const preloadWornImage = (wrapper) => {
        const wornImg = wrapper.querySelector('.card-img-worn');
        if (wornImg && wornImg.loading === 'lazy') {
          wornImg.loading = 'eager';
        }
      };

      // Precargar foto en modelo cuando la tarjeta se acerca a la pantalla (evita demoras al hacer hover o tap)
      if (typeof IntersectionObserver !== 'undefined') {
        const observer = new IntersectionObserver((entries, obs) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              preloadWornImage(entry.target);
              obs.unobserve(entry.target);
            }
          });
        }, { rootMargin: '260px 0px' });

        grid.querySelectorAll('.card-media-wrapper:not(.is-single-photo)').forEach(wrapper => {
          observer.observe(wrapper);
        });
      }

      // Botón dedicado para alternar vista pieza / en modelo sin abrir el modal
      grid.querySelectorAll('[data-action="toggle-photo"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const wrapper = btn.closest('.card-media-wrapper');
          if (!wrapper || wrapper.classList.contains('is-single-photo')) return;
          preloadWornImage(wrapper);
          wrapper.classList.toggle('show-worn');
          updateToggleHint(wrapper);
        });
      });

      // Hover confiable en PC/notebooks (incluidas notebooks con pantalla táctil) + tap limpio en celular
      grid.querySelectorAll('.card-media-wrapper:not(.is-single-photo)').forEach(wrapper => {
        let touchStartX = 0;
        let touchStartY = 0;
        let suppressNextClick = false;

        wrapper.addEventListener('pointerenter', (e) => {
          if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
            preloadWornImage(wrapper);
            wrapper.classList.add('is-hovered');
            updateToggleHint(wrapper);
          }
        });

        wrapper.addEventListener('pointerleave', (e) => {
          if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
            wrapper.classList.remove('is-hovered');
            updateToggleHint(wrapper);
          }
        });

        wrapper.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'touch') {
            touchStartX = e.clientX;
            touchStartY = e.clientY;
          }
        }, { passive: true });

        wrapper.addEventListener('pointerup', (e) => {
          if (e.pointerType !== 'touch') return;
          if (e.target && e.target.closest && e.target.closest('[data-action="toggle-photo"]')) return;
          const dist = Math.hypot(e.clientX - touchStartX, e.clientY - touchStartY);
          // Solo alternar si fue un toque real (no un scroll)
          if (dist < 10) {
            preloadWornImage(wrapper);
            wrapper.classList.toggle('show-worn');
            updateToggleHint(wrapper);
            suppressNextClick = true;
            setTimeout(() => { suppressNextClick = false; }, 350);
          }
        }, { passive: true });

        wrapper.addEventListener('click', (e) => {
          if (suppressNextClick) {
            e.preventDefault();
            e.stopPropagation();
          }
        }, true);
      });

      // Agregar listeners para abrir modal en clic
      grid.querySelectorAll('[data-action="view-modal"]').forEach(el => {
        el.addEventListener('click', (e) => {
          if (e.target && e.target.closest && e.target.closest('[data-action="toggle-photo"]')) return;
          const id = el.getAttribute('data-id');
          const collection = el.getAttribute('data-collection');
          this.openProductModal(id, collection);
        });
      });

      // Agregar listeners para botones "Agregar al carrito"
      grid.querySelectorAll('[data-action="add-to-cart"]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id');
          const collection = btn.getAttribute('data-collection');
          const resolved = this.resolveProduct(id, collection);
          // Si la pieza tiene múltiples colores (ej. CIRCE), abrir modal para elegir un color disponible
          if (resolved && Array.isArray(resolved.product.colors) && resolved.product.colors.length > 1) {
            this.openProductModal(id, collection);
            return;
          }
          const added = this.addToCart(id, collection);
          if (added) {
            this.flashAddedFeedback(btn, 'Agregado');
          }
        });
      });
    }

    renderCatalog() {
      const grid = document.getElementById('productsGrid');
      if (!grid) return;

      const filtered = this.getFilteredNecklaces();

      if (filtered.length === 0) {
        grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--ivory-muted);">
          <p style="font-family: var(--font-serif); font-size: 1.5rem; margin-bottom: 0.5rem;">No se encontraron piezas</p>
          <p style="font-size: 0.9rem; font-family: var(--font-mono);">Intenta con otro término o limpia los filtros.</p>
        </div>
      `;
        return;
      }

      grid.innerHTML = filtered.map(item => this.renderProductCard(item, { isClassic: false })).join('');
      this.bindProductGridEvents(grid);
    }

    renderDrop2() {
      const grid = document.getElementById('drop2Grid');
      if (!grid) return;

      if (this.drop2.length === 0) {
        grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
          <p style="font-family: var(--font-serif); font-size: 1.5rem; margin-bottom: 0.5rem;">Próximamente piezas de Drop 2</p>
          <p style="font-size: 0.9rem; font-family: var(--font-mono);">Estamos preparando las nuevas piezas de edición limitada.</p>
        </div>
      `;
        return;
      }

      // Ordenar: Piezas disponibles primero, piezas agotadas al fondo
      const sortedDrop2 = [...this.drop2].sort((a, b) => {
        const aSold = this.isProductSoldOut(a);
        const bSold = this.isProductSoldOut(b);
        if (aSold === bSold) return 0;
        return aSold ? 1 : -1;
      });

      grid.innerHTML = sortedDrop2.map(item => this.renderProductCard(item, { isClassic: false, isDrop2: true })).join('');
      this.bindProductGridEvents(grid);
    }

    renderClasicos() {
      const grid = document.getElementById('clasicosGrid');
      if (!grid) return;

      if (this.clasicos.length === 0) {
        grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--ivory-muted);">
          <p style="font-family: var(--font-serif); font-size: 1.5rem; margin-bottom: 0.5rem;">Próximamente piezas clásicas</p>
          <p style="font-size: 0.9rem; font-family: var(--font-mono);">Estamos preparando las piezas complementarias.</p>
        </div>
      `;
        return;
      }

      // Ordenar: Piezas disponibles primero, piezas vendidas al fondo
      const sortedClasicos = [...this.clasicos].sort((a, b) => {
        if (a.isSold === b.isSold) return 0;
        return a.isSold ? 1 : -1;
      });

      grid.innerHTML = sortedClasicos.map(item => this.renderProductCard(item, { isClassic: true })).join('');
      this.bindProductGridEvents(grid);
    }

    setupScrollPrompt() {
      const prompt = document.getElementById('dropPromptWrapper');
      if (!prompt) return;

      const checkScroll = () => {
        // Al deslizar un poco hacia abajo (más de 40px), aparece el botón
        if (window.scrollY > 40) {
          prompt.classList.add('visible');
        } else {
          prompt.classList.remove('visible');
        }
      };

      window.addEventListener('scroll', checkScroll, { passive: true });
      checkScroll();
    }

    setupMobileNav() {
      const toggleBtn = document.getElementById('mobileMenuToggle');
      const drawer = document.getElementById('mobileNavDrawer');
      const backdrop = document.getElementById('mobileNavBackdrop');
      const closeBtn = document.getElementById('mobileNavClose');
      const drawerWaLink = document.getElementById('mobileDrawerWaLink');

      if (drawerWaLink) {
        drawerWaLink.href = this.generateWhatsAppLink();
      }

      if (!toggleBtn || !drawer || !backdrop) return;

      const openDrawer = () => {
        drawer.classList.add('is-open');
        backdrop.classList.add('is-open');
        toggleBtn.classList.add('is-active');
        toggleBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
      };

      const closeDrawer = () => {
        drawer.classList.remove('is-open');
        backdrop.classList.remove('is-open');
        toggleBtn.classList.remove('is-active');
        toggleBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      };

      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = drawer.classList.contains('is-open');
        if (isOpen) closeDrawer();
        else openDrawer();
      });

      if (closeBtn) {
        closeBtn.addEventListener('click', closeDrawer);
      }

      backdrop.addEventListener('click', closeDrawer);

      // Cerrar al hacer click en cualquier link del menú móvil
      drawer.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', closeDrawer);
      });

      // Cerrar al presionar Escape
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
          closeDrawer();
        }
      });

      // Restaurar estado al navegar atrás/adelante en el historial del navegador
      window.addEventListener('pageshow', () => {
        closeDrawer();
      });
    }

    setupEventListeners() {
      // Filtros
      document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.currentFilter = btn.getAttribute('data-filter');
          this.renderCatalog();
        });
      });

      // Búsqueda
      const searchInput = document.getElementById('catalogSearch');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          this.searchQuery = e.target.value.trim();
          this.renderCatalog();
        });
      }

      // Cerrar modal al presionar Escape
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.selectedProduct) {
          this.closeProductModal();
        }
      });
    }

    setupModal() {
      const modalBackdrop = document.getElementById('productModalBackdrop');
      const closeBtn = document.getElementById('closeModalBtn');

      if (closeBtn) {
        closeBtn.addEventListener('click', () => this.closeProductModal());
      }

      if (modalBackdrop) {
        modalBackdrop.addEventListener('click', (e) => {
          if (e.target === modalBackdrop) {
            this.closeProductModal();
          }
        });
      }

      // Tabs de vista en modal (Flat-lay vs Modelo)
      const tabFlat = document.getElementById('modalTabFlat');
      const tabWorn = document.getElementById('modalTabWorn');

      if (tabFlat && tabWorn) {
        tabFlat.addEventListener('click', () => this.setModalTab('flat'));
        tabWorn.addEventListener('click', () => this.setModalTab('worn'));
      }

      // Acción del botón principal del modal: agregar al carrito
      const modalWaBtn = document.getElementById('modalWaBtn');
      if (modalWaBtn) {
        modalWaBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const isCurrentSold = !this.selectedProduct ||
            (this.selectedProduct.isSold && !this.selectedProduct.isClassic) ||
            Boolean(this.selectedColor && this.selectedColor.isSold);
          if (isCurrentSold) {
            return false;
          }
          const colorId = this.selectedColor ? this.selectedColor.id : null;
          const added = this.addToCart(this.selectedProduct.id, this.selectedCollection, colorId);
          if (added) {
            this.flashAddedFeedback(modalWaBtn, 'Agregado al carrito');
          }
        });
      }
    }

    updateModalAvailabilityUI() {
      if (!this.selectedProduct) return;
      const product = this.selectedProduct;
      const color = this.selectedColor;
      const isDrop2Product = this.selectedCollection === 'drop-2' || (!product.isClassic && this.drop2.some(p => p.id === product.id));
      const isColorSold = Boolean(color && color.isSold);
      const isItemSold = (!product.isClassic && (product.isSold || this.isProductSoldOut(product))) || isColorSold;

      const modalStatus = document.getElementById('modalStatus');
      const modalWaBtn = document.getElementById('modalWaBtn');
      const modalMainImg = document.getElementById('modalMainImg');

      if (modalMainImg) {
        modalMainImg.classList.toggle('is-sold-preview', isItemSold);
      }

      if (modalStatus) {
        if (product.isClassic) {
          modalStatus.className = 'badge-status available';
          modalStatus.textContent = 'Stock Permanente';
        } else if (isDrop2Product) {
          modalStatus.className = `badge-status ${isItemSold ? 'sold' : 'available'}`;
          modalStatus.textContent = isItemSold ? 'Agotado' : 'Disponible';
        } else {
          modalStatus.className = `badge-status ${isItemSold ? 'sold' : 'available'}`;
          modalStatus.textContent = isItemSold ? 'Pieza Vendida' : 'Disponible 1/1';
        }
      }

      if (modalWaBtn) {
        if (isItemSold) {
          modalWaBtn.className = 'btn-primary btn-modal-wa btn-sold-out';
          modalWaBtn.disabled = true;
          modalWaBtn.innerHTML = isColorSold ? 'Color agotado' : (isDrop2Product ? 'Agotado' : 'Pieza Vendida');
        } else {
          modalWaBtn.className = 'btn-primary btn-modal-wa';
          modalWaBtn.disabled = false;
          modalWaBtn.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 8px;" aria-hidden="true">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <span>Agregar al carrito</span>
        `;
        }
      }
    }

    openProductModal(productId, collection = null) {
      const resolved = this.resolveProduct(productId, collection);
      if (!resolved) return;

      const { product } = resolved;
      const resolvedCollection = resolved.collection;

      this.selectedProduct = product;
      this.selectedCollection = resolvedCollection;
      const hasColors = Array.isArray(product.colors) && product.colors.length > 0;
      this.selectedColor = hasColors ? this.getDefaultColor(product) : null;
      this.modalActiveTab = 'flat';

      const modalBackdrop = document.getElementById('productModalBackdrop');
      const modalTitle = document.getElementById('modalTitle');
      const modalPrice = document.getElementById('modalPrice');
      const modalStatus = document.getElementById('modalStatus');
      const modalColorsBox = document.getElementById('modalColorsBox');
      const modalColorOptions = document.getElementById('modalColorOptions');
      const modalActiveColorName = document.getElementById('modalActiveColorName');
      const modalSpecsBox = document.getElementById('modalSpecsBox') || document.querySelector('.modal-specs-box');
      const modalLengthItem = document.getElementById('modalLengthItem');
      const modalDiameterItem = document.getElementById('modalDiameterItem');
      const modalLength = document.getElementById('modalLength');
      const modalDiameter = document.getElementById('modalDiameter');
      const modalMainImg = document.getElementById('modalMainImg');
      const modalWaBtn = document.getElementById('modalWaBtn');
      const modalViewTabs = document.getElementById('modalViewTabs') || document.querySelector('.modal-view-tabs');

      const hasPrice = Boolean(product.price && String(product.price).trim());
      const hasLength = Boolean(product.length && String(product.length).trim());
      const hasDiameter = Boolean(product.diameter && String(product.diameter).trim());
      const activeMedia = this.selectedColor || product;
      const hasWorn = Boolean(activeMedia.wornImage && String(activeMedia.wornImage).trim());

      if (modalTitle) modalTitle.textContent = product.name;
      if (modalPrice) {
        modalPrice.textContent = hasPrice ? `${DEFAULT_CONFIG.currency} ${product.price}` : 'Consultar';
        modalPrice.classList.toggle('modal-price-consult', !hasPrice);
      }

      if (modalLength) modalLength.textContent = hasLength ? product.length : '';
      if (modalDiameter) modalDiameter.textContent = hasDiameter ? product.diameter : '';
      if (modalLengthItem) modalLengthItem.style.display = hasLength ? '' : 'none';
      if (modalDiameterItem) modalDiameterItem.style.display = hasDiameter ? '' : 'none';
      if (modalSpecsBox) modalSpecsBox.style.display = (hasLength || hasDiameter) ? '' : 'none';
      if (modalViewTabs) modalViewTabs.style.display = hasWorn ? '' : 'none';
      if (modalMainImg) modalMainImg.alt = `${product.name} - Vista Principal`;

      // Selector de variantes de color (solo para piezas con `colors`, ej. CIRCE)
      if (modalColorsBox && modalColorOptions) {
        if (hasColors) {
          modalColorsBox.style.display = '';
          if (modalActiveColorName) {
            modalActiveColorName.textContent = this.selectedColor.isSold
              ? `${this.selectedColor.name} (Agotado)`
              : this.selectedColor.name;
          }

          modalColorOptions.innerHTML = product.colors.map(color => {
            const isSelected = color.id === this.selectedColor.id;
            const isColorSold = Boolean(color.isSold);
            return `
            <button type="button"
                    class="modal-color-btn ${isSelected ? 'is-selected' : ''} ${isColorSold ? 'is-sold-color' : ''}"
                    data-color-id="${color.id}"
                    role="radio"
                    aria-checked="${isSelected ? 'true' : 'false'}"
                    title="${isColorSold ? `${color.name} — Agotado` : `Ver en color ${color.name}`}">
              <span class="color-swatch" style="background-color: ${color.hex};"></span>
              <span>${color.name}</span>
              ${isColorSold ? '<span class="color-sold-tag">Agotado</span>' : ''}
            </button>
          `;
          }).join('');

          modalColorOptions.querySelectorAll('.modal-color-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              this.setModalColor(btn.getAttribute('data-color-id'));
            });
          });

          // Precargar variantes de color para cambio instantáneo sin parpadeos
          if (typeof Image !== 'undefined') {
            product.colors.forEach(color => {
              if (color.flatImage) { const img = new Image(); img.src = color.flatImage; }
              if (color.wornImage) { const img = new Image(); img.src = color.wornImage; }
            });
          }
        } else {
          modalColorsBox.style.display = 'none';
          modalColorOptions.innerHTML = '';
          if (modalActiveColorName) modalActiveColorName.textContent = '';
        }
      }

      // Estado y botón de compra (respeta disponibilidad por producto y por color)
      this.updateModalAvailabilityUI();

      this.setModalTab('flat');

      if (modalBackdrop) {
        modalBackdrop.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      }
    }

    setModalColor(colorId) {
      if (!this.selectedProduct || !Array.isArray(this.selectedProduct.colors)) return;
      const nextColor = this.selectedProduct.colors.find(c => c.id === colorId);
      if (!nextColor) return;

      this.selectedColor = nextColor;

      const modalActiveColorName = document.getElementById('modalActiveColorName');
      const modalColorOptions = document.getElementById('modalColorOptions');
      const modalViewTabs = document.getElementById('modalViewTabs') || document.querySelector('.modal-view-tabs');

      if (modalActiveColorName) {
        modalActiveColorName.textContent = nextColor.isSold
          ? `${nextColor.name} (Agotado)`
          : nextColor.name;
      }

      if (modalColorOptions) {
        modalColorOptions.querySelectorAll('.modal-color-btn').forEach(btn => {
          const isSelected = btn.getAttribute('data-color-id') === colorId;
          btn.classList.toggle('is-selected', isSelected);
          btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
        });
      }

      const hasWorn = Boolean(nextColor.wornImage && String(nextColor.wornImage).trim());
      if (modalViewTabs) modalViewTabs.style.display = hasWorn ? '' : 'none';

      this.updateModalAvailabilityUI();
      this.setModalTab(this.modalActiveTab);
    }

    setModalTab(tab) {
      if (!this.selectedProduct) return;
      const activeMedia = this.selectedColor || this.selectedProduct;
      const hasWorn = Boolean(activeMedia.wornImage && String(activeMedia.wornImage).trim());
      const resolvedTab = (tab === 'worn' && hasWorn) ? 'worn' : 'flat';
      this.modalActiveTab = resolvedTab;

      const modalMainImg = document.getElementById('modalMainImg');
      const tabFlat = document.getElementById('modalTabFlat');
      const tabWorn = document.getElementById('modalTabWorn');
      const colorSuffix = this.selectedColor ? ` (${this.selectedColor.name})` : '';

      if (resolvedTab === 'flat') {
        if (modalMainImg) {
          modalMainImg.src = activeMedia.flatImage;
          modalMainImg.alt = `${this.selectedProduct.name}${colorSuffix} - Vista Principal`;
        }
        if (tabFlat) tabFlat.classList.add('active');
        if (tabWorn) tabWorn.classList.remove('active');
      } else {
        if (modalMainImg) {
          modalMainImg.src = activeMedia.wornImage;
          modalMainImg.alt = `${this.selectedProduct.name}${colorSuffix} - En modelo`;
        }
        if (tabWorn) tabWorn.classList.add('active');
        if (tabFlat) tabFlat.classList.remove('active');
      }
    }

    setupHeroCarousel() {
      const track = document.getElementById('heroCarouselTrack');
      const prevBtn = document.getElementById('carouselPrev');
      const nextBtn = document.getElementById('carouselNext');
      const dotsContainer = document.getElementById('carouselDots');
      if (!track) return;

      // Generar dinámicamente los slides a partir de MAIN_BANNER_IMAGES en data.js
      if (window.MAIN_BANNER_IMAGES && Array.isArray(window.MAIN_BANNER_IMAGES) && window.MAIN_BANNER_IMAGES.length > 0) {
        track.innerHTML = window.MAIN_BANNER_IMAGES.map((src, i) => `
        <div class="hero-slide ${i === 0 ? 'active' : ''}">
          <img src="${src}" alt="Editorial Akasia - Banner ${i + 1}" loading="${i === 0 ? 'eager' : 'lazy'}">
        </div>
      `).join('');
      }

      const slides = track.querySelectorAll('.hero-slide');
      if (slides.length <= 1) {
        if (prevBtn) prevBtn.style.display = 'none';
        if (nextBtn) nextBtn.style.display = 'none';
        if (dotsContainer) dotsContainer.style.display = 'none';
        return;
      } else {
        if (prevBtn) prevBtn.style.display = '';
        if (nextBtn) nextBtn.style.display = '';
        if (dotsContainer) dotsContainer.style.display = '';
      }

      let currentIndex = 0;
      let autoInterval = null;

      // Crear dots
      if (dotsContainer) {
        dotsContainer.innerHTML = Array.from(slides).map((_, i) => `
        <button class="carousel-dot ${i === 0 ? 'active' : ''}" data-index="${i}" aria-label="Slide ${i + 1}"></button>
      `).join('');

        dotsContainer.querySelectorAll('.carousel-dot').forEach(dot => {
          dot.addEventListener('click', (e) => {
            const idx = parseInt(e.target.getAttribute('data-index'), 10);
            goToSlide(idx);
            resetAutoPlay();
          });
        });
      }

      const goToSlide = (index) => {
        slides[currentIndex].classList.remove('active');
        const dots = dotsContainer ? dotsContainer.querySelectorAll('.carousel-dot') : [];
        if (dots[currentIndex]) dots[currentIndex].classList.remove('active');

        currentIndex = (index + slides.length) % slides.length;

        slides[currentIndex].classList.add('active');
        if (dots[currentIndex]) dots[currentIndex].classList.add('active');
      };

      const nextSlide = () => goToSlide(currentIndex + 1);
      const prevSlide = () => goToSlide(currentIndex - 1);

      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          nextSlide();
          resetAutoPlay();
        });
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          prevSlide();
          resetAutoPlay();
        });
      }

      const startAutoPlay = () => {
        stopAutoPlay();
        autoInterval = setInterval(nextSlide, 4500);
      };

      const stopAutoPlay = () => {
        if (autoInterval) clearInterval(autoInterval);
      };

      const resetAutoPlay = () => {
        stopAutoPlay();
        startAutoPlay();
      };

      const carouselEl = document.getElementById('heroCarousel');
      if (carouselEl) {
        carouselEl.addEventListener('mouseenter', stopAutoPlay);
        carouselEl.addEventListener('mouseleave', startAutoPlay);

        // Touch swipe
        let touchStartX = 0;
        carouselEl.addEventListener('touchstart', (e) => {
          touchStartX = e.touches[0].clientX;
        }, { passive: true });

        carouselEl.addEventListener('touchend', (e) => {
          const touchEndX = e.changedTouches[0].clientX;
          const diff = touchStartX - touchEndX;
          if (Math.abs(diff) > 45) {
            if (diff > 0) nextSlide();
            else prevSlide();
            resetAutoPlay();
          }
        }, { passive: true });
      }

      startAutoPlay();
    }

    setupDropsPortal() {
      const portalContainer = document.getElementById('dropsPortalGrid');
      const dropsConfig = window.DROPS_PORTAL_CONFIG;
      if (!portalContainer || !dropsConfig || !dropsConfig.length) return;

      // Renderizar tarjetas con las fotos dinámicas configuradas en data.js
      portalContainer.innerHTML = dropsConfig.map((drop, dropIndex) => {
        const imagesHtml = drop.images.map((src, i) => `
        <img src="${src}" 
             alt="${drop.title} foto ${i + 1}" 
             class="drop-portal-img ${i === 0 ? 'active' : ''}" 
             loading="${dropIndex === 0 && i === 0 ? 'eager' : 'lazy'}"
             data-index="${i}">
      `).join('');

        const indicatorsHtml = drop.images.length > 1 ? `
        <div class="drop-portal-indicators">
          ${drop.images.map((_, i) => `<span class="indicator-dot ${i === 0 ? 'active' : ''}" data-index="${i}"></span>`).join('')}
        </div>
      ` : '';

        return `
        <a href="${drop.url}" class="drop-portal-card ${drop.isCenteredRow ? 'is-centered-row' : ''}" id="portal-card-${drop.id}" data-drop-id="${drop.id}" aria-label="${drop.title} - ${drop.buttonText}">
          <div class="drop-portal-media">
            ${imagesHtml}
            <div class="drop-portal-gradient-overlay"></div>
            ${indicatorsHtml}
            <div class="drop-portal-top-bar">
              <span class="badge-portal ${drop.badgeType === 'available' ? 'badge-available' : (drop.badgeType === 'sold' || drop.badgeType === 'sold-out' || drop.badgeType === 'agotado') ? 'badge-sold' : 'badge-soon'}">
                <span class="dot-pulse"></span> ${drop.badge}
              </span>
            </div>
          </div>
          <div class="drop-portal-content">
            <div class="drop-portal-text-group">
              <h3 class="drop-portal-title">${drop.title}</h3>
              ${drop.subtitle ? `<p class="drop-portal-subtitle">${drop.subtitle}</p>` : ''}
            </div>
            <div class="drop-portal-btn-wrap">
              <span class="btn-drop-portal">
                <span>${drop.buttonText}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </span>
            </div>
          </div>
        </a>
      `;
      }).join('');

      // Activar rotación dinámica e interacción de fotos para cada tarjeta
      dropsConfig.forEach((drop, dropIdx) => {
        const card = document.getElementById(`portal-card-${drop.id}`);
        if (!card || !drop.images || drop.images.length <= 1) return;

        const imgs = card.querySelectorAll('.drop-portal-img');
        const indicators = card.querySelectorAll('.indicator-dot');
        let currentIdx = 0;
        let intervalId = null;

        const setPhoto = (newIndex) => {
          imgs[currentIdx].classList.remove('active');
          if (indicators[currentIdx]) indicators[currentIdx].classList.remove('active');

          currentIdx = (newIndex + imgs.length) % imgs.length;

          imgs[currentIdx].classList.add('active');
          if (indicators[currentIdx]) indicators[currentIdx].classList.add('active');
        };

        const nextPhoto = () => setPhoto(currentIdx + 1);

        // Desfase entre tarjetas para una sensación más orgánica (3.8s y 4.5s)
        const delay = 3800 + (dropIdx * 700);

        const startTimer = () => {
          if (intervalId) clearInterval(intervalId);
          intervalId = setInterval(nextPhoto, delay);
        };

        const stopTimer = () => {
          if (intervalId) clearInterval(intervalId);
        };

        startTimer();

        // Interacción en hover: avanza inmediatamente de foto y rota más rápido al pasar el cursor
        card.addEventListener('mouseenter', () => {
          nextPhoto();
          stopTimer();
          intervalId = setInterval(nextPhoto, 1800);
        });

        card.addEventListener('mouseleave', () => {
          stopTimer();
          startTimer();
        });
      });
    }

    /* ========================================================================
     * CARRITO DE COMPRAS PERSISTENTE + ENVÍO DE PEDIDO POR WHATSAPP
     * ======================================================================== */
    loadCart() {
      try {
        if (typeof window.localStorage === 'undefined') return [];
        const raw = window.localStorage.getItem(this.cartStorageKey);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];

        return parsed
          .filter(entry => entry && entry.id && entry.quantity > 0)
          .filter(entry => {
            const resolved = this.resolveProduct(entry.id, entry.collection);
            if (!resolved || this.isProductSoldOut(resolved.product)) return false;
            if (Array.isArray(resolved.product.colors) && resolved.product.colors.length > 0) {
              const matchedColor = resolved.product.colors.find(c => c.id === entry.colorId);
              if (matchedColor && matchedColor.isSold) return false;
            }
            return true;
          })
          .map(entry => ({
            key: entry.key || `${entry.collection || ''}:${entry.id}${entry.colorId ? ':' + entry.colorId : ''}`,
            id: entry.id,
            collection: entry.collection || null,
            colorId: entry.colorId || null,
            quantity: Math.max(1, parseInt(entry.quantity, 10) || 1)
          }));
      } catch (_) {
        return [];
      }
    }

    saveCart() {
      try {
        if (typeof window.localStorage !== 'undefined') {
          window.localStorage.setItem(this.cartStorageKey, JSON.stringify(this.cart));
        }
      } catch (_) {
        // Ignorar errores de cuota o modo privado sin romper el carrito en memoria
      }
    }

    getHydratedCartItems() {
      return this.cart.map(entry => {
        const resolved = this.resolveProduct(entry.id, entry.collection);
        if (!resolved) return null;
        const { product, collection } = resolved;
        let color = null;
        if (Array.isArray(product.colors) && product.colors.length > 0) {
          color = product.colors.find(c => c.id === entry.colorId) || product.colors[0];
        }
        return {
          key: entry.key,
          product,
          collection,
          color,
          quantity: entry.quantity,
          image: (color && color.flatImage) ? color.flatImage : product.flatImage
        };
      }).filter(Boolean);
    }

    getCartTotalCount() {
      return this.cart.reduce((sum, entry) => sum + entry.quantity, 0);
    }

    addToCart(productId, collection = null, colorId = null) {
      const resolved = this.resolveProduct(productId, collection);
      if (!resolved) return false;

      const { product } = resolved;
      const resolvedCollection = resolved.collection;
      if (this.isProductSoldOut(product)) return false;

      let resolvedColor = null;
      if (Array.isArray(product.colors) && product.colors.length > 0) {
        resolvedColor = colorId
          ? product.colors.find(c => c.id === colorId)
          : this.getDefaultColor(product);
        if (!resolvedColor || resolvedColor.isSold) return false;
      }
      const resolvedColorId = resolvedColor ? resolvedColor.id : null;
      const key = `${resolvedCollection}:${product.id}${resolvedColorId ? ':' + resolvedColorId : ''}`;

      const existing = this.cart.find(item => item.key === key);
      if (existing) {
        if (resolvedCollection === 'drop-1') {
          this.showToast(`${product.name} (1 of 1) ya está en tu carrito`, { showCartAction: true });
          return false;
        }
        existing.quantity += 1;
      } else {
        this.cart.push({
          key,
          id: product.id,
          collection: resolvedCollection,
          colorId: resolvedColorId,
          quantity: 1
        });
      }

      this.saveCart();
      this.renderCart();
      this.pulseCartBadge();

      const label = resolvedColor ? `${product.name} (${resolvedColor.name})` : product.name;
      this.showToast(`${label} agregado al carrito`, { showCartAction: true });
      return true;
    }

    updateCartQuantity(key, delta) {
      const idx = this.cart.findIndex(item => item.key === key);
      if (idx === -1) return;

      const entry = this.cart[idx];
      const nextQty = entry.quantity + delta;

      if (nextQty <= 0) {
        this.cart.splice(idx, 1);
      } else if (entry.collection === 'drop-1') {
        entry.quantity = 1;
      } else {
        entry.quantity = nextQty;
      }

      this.saveCart();
      this.renderCart();
    }

    removeFromCart(key) {
      this.cart = this.cart.filter(item => item.key !== key);
      this.saveCart();
      this.renderCart();
    }

    clearCart() {
      this.cart = [];
      this.saveCart();
      this.renderCart();
    }

    flashAddedFeedback(btn, label) {
      if (!btn || btn.dataset.flashing === '1') return;
      const originalHtml = btn.innerHTML;
      btn.dataset.flashing = '1';
      btn.classList.add('is-added');
      btn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span>${label}</span>
      `;
      setTimeout(() => {
        btn.innerHTML = originalHtml;
        btn.classList.remove('is-added');
        delete btn.dataset.flashing;
      }, 1050);
    }

    pulseCartBadge() {
      const badge = document.getElementById('cartBadge');
      if (!badge) return;
      badge.classList.remove('is-popping');
      // Reiniciar transición brevemente
      if (typeof badge.offsetWidth === 'number') void badge.offsetWidth;
      badge.classList.add('is-popping');
      setTimeout(() => badge.classList.remove('is-popping'), 260);
    }

    showToast(message, { showCartAction = false } = {}) {
      if (!document.body || typeof document.createElement !== 'function') return;
      let container = document.getElementById('toastContainer');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        container.setAttribute('aria-live', 'polite');
        document.body.appendChild(container);
      }

      container.innerHTML = `
        <div class="toast-message">
          <span>${message}</span>
          ${showCartAction ? '<button type="button" class="toast-action-btn" id="toastOpenCartBtn">Ver carrito</button>' : ''}
        </div>
      `;

      const openCartBtn = document.getElementById('toastOpenCartBtn');
      if (openCartBtn) {
        openCartBtn.addEventListener('click', () => {
          container.innerHTML = '';
          this.openCart();
        });
      }

      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        container.innerHTML = '';
      }, 3200);
    }

    setupCartDrawer() {
      if (document.body && typeof document.createElement === 'function' && !document.getElementById('cartDrawer')) {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = `
          <div class="cart-backdrop" id="cartBackdrop"></div>
          <aside class="cart-drawer" id="cartDrawer" role="dialog" aria-modal="true" aria-label="Carrito de compras">
            <div class="cart-drawer-header">
              <div class="cart-drawer-title-group">
                <span class="cart-drawer-title">TU CARRITO</span>
                <span class="cart-drawer-count" id="cartHeaderCount">0 piezas</span>
              </div>
              <button type="button" class="cart-drawer-close" id="cartCloseBtn" aria-label="Cerrar carrito">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div class="cart-drawer-body" id="cartItemsList"></div>

            <!-- Banner destacado de upsell a Classics (siempre visible dentro del carrito) -->
            <div class="cart-upsell-wrap">
              <a href="clasicos.html" class="cart-classics-upsell" id="cartClassicsUpsell" title="Ver collares Classics complementarios">
                <div class="cart-upsell-thumbs" aria-hidden="true">
                  <img src="assets/Botones Drops/Classics/CalipsoModelo.png" alt="">
                  <img src="assets/Botones Drops/Classics/ZetaModelo.png" alt="">
                  <img src="assets/Botones Drops/Classics/RosarioModelo.png" alt="">
                </div>
                <div class="cart-upsell-copy">
                  <span class="cart-upsell-eyebrow">✦ IDEALES PARA COMBINAR</span>
                  <strong class="cart-upsell-title">Complementá con los Classics</strong>
                </div>
                <span class="cart-upsell-arrow" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              </a>
            </div>

            <div class="cart-drawer-footer" id="cartDrawerFooter" style="display: none;">
              <div class="cart-summary-row" id="cartSummaryRow"></div>
              <a href="#" target="_blank" rel="noopener noreferrer" class="btn-cart-wa" id="cartWaCheckoutBtn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.275.072.376-.044c.101-.116.433-.506.549-.68.116-.174.231-.145.39-.087s1.011.477 1.184.564.289.13.332.203c.043.072.043.419-.101.824z" />
                </svg>
                <span>Pedir por WhatsApp</span>
              </a>
              <button type="button" class="btn-cart-clear" id="cartClearBtn">Vaciar carrito</button>
            </div>
          </aside>
        `;
        while (wrapper.firstElementChild) {
          document.body.appendChild(wrapper.firstElementChild);
        }
      }

      const toggleBtn = document.getElementById('cartToggleBtn');
      const closeBtn = document.getElementById('cartCloseBtn');
      const backdrop = document.getElementById('cartBackdrop');
      const clearBtn = document.getElementById('cartClearBtn');
      const classicsUpsell = document.getElementById('cartClassicsUpsell');

      if (classicsUpsell) {
        classicsUpsell.addEventListener('click', (e) => {
          const onClasicosPage = typeof window.location !== 'undefined' &&
            window.location.pathname &&
            window.location.pathname.toLowerCase().includes('clasicos.html');
          if (onClasicosPage) {
            e.preventDefault();
            this.closeCart();
          }
        });
      }

      if (toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const drawer = document.getElementById('cartDrawer');
          if (drawer && drawer.classList.contains('is-open')) {
            this.closeCart();
          } else {
            this.openCart();
          }
        });
      }

      if (closeBtn) closeBtn.addEventListener('click', () => this.closeCart());
      if (backdrop) backdrop.addEventListener('click', () => this.closeCart());
      if (clearBtn) clearBtn.addEventListener('click', () => this.clearCart());

      window.addEventListener('keydown', (e) => {
        const drawer = document.getElementById('cartDrawer');
        if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
          this.closeCart();
        }
      });

      window.addEventListener('storage', (e) => {
        if (e.key === this.cartStorageKey) {
          this.cart = this.loadCart();
          this.renderCart();
        }
      });

      window.addEventListener('pageshow', () => {
        this.cart = this.loadCart();
        this.renderCart();
      });

      this.renderCart();
    }

    openCart() {
      // Cerrar modal de producto si estaba abierto para no apilar overlays
      if (this.selectedProduct) {
        this.closeProductModal();
      }
      // Cerrar menú móvil si estaba abierto
      const mobileDrawer = document.getElementById('mobileNavDrawer');
      const mobileBackdrop = document.getElementById('mobileNavBackdrop');
      const mobileToggle = document.getElementById('mobileMenuToggle');
      if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        mobileDrawer.classList.remove('is-open');
        if (mobileBackdrop) mobileBackdrop.classList.remove('is-open');
        if (mobileToggle) {
          mobileToggle.classList.remove('is-active');
          mobileToggle.setAttribute('aria-expanded', 'false');
        }
      }

      const drawer = document.getElementById('cartDrawer');
      const backdrop = document.getElementById('cartBackdrop');
      const toggleBtn = document.getElementById('cartToggleBtn');

      this.renderCart();

      if (drawer) drawer.classList.add('is-open');
      if (backdrop) backdrop.classList.add('is-open');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    closeCart() {
      const drawer = document.getElementById('cartDrawer');
      const backdrop = document.getElementById('cartBackdrop');
      const toggleBtn = document.getElementById('cartToggleBtn');

      if (drawer) drawer.classList.remove('is-open');
      if (backdrop) backdrop.classList.remove('is-open');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');

      if (!this.selectedProduct) {
        document.body.style.overflow = '';
      }
    }

    renderCart() {
      const hydrated = this.getHydratedCartItems();
      const totalCount = this.getCartTotalCount();

      // 1. Actualizar ícono/contador del header
      const badge = document.getElementById('cartBadge');
      const toggleBtn = document.getElementById('cartToggleBtn');
      if (badge) {
        badge.textContent = String(totalCount);
        badge.hidden = totalCount === 0;
      }
      if (toggleBtn) {
        toggleBtn.classList.toggle('has-items', totalCount > 0);
        toggleBtn.setAttribute(
          'aria-label',
          totalCount > 0 ? `Abrir carrito (${totalCount} ${totalCount === 1 ? 'pieza' : 'piezas'})` : 'Abrir carrito de compras'
        );
      }

      // 2. Actualizar contenido del drawer
      const countEl = document.getElementById('cartHeaderCount');
      const listEl = document.getElementById('cartItemsList');
      const footerEl = document.getElementById('cartDrawerFooter');
      const summaryEl = document.getElementById('cartSummaryRow');
      const waBtn = document.getElementById('cartWaCheckoutBtn');

      if (countEl) {
        countEl.textContent = `${totalCount} ${totalCount === 1 ? 'pieza' : 'piezas'}`;
      }

      if (!listEl) return;

      if (hydrated.length === 0) {
        listEl.innerHTML = `
          <div class="cart-empty-state">
            <div class="cart-empty-icon" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
            </div>
            <p class="cart-empty-title">Tu carrito está vacío</p>
            <p class="cart-empty-desc">Agregá los collares que te gusten y envianos todo tu pedido junto por WhatsApp.</p>
          </div>
        `;
        if (footerEl) footerEl.style.display = 'none';
        return;
      }

      let confirmedTotal = 0;
      let consultUnits = 0;

      listEl.innerHTML = hydrated.map(({ key, product, collection, color, quantity, image }) => {
        const colLabel = this.getCollectionLabel(collection);
        const unitPrice = this.parsePrice(product.price);
        let priceDisplay = 'Consultar';

        if (unitPrice !== null) {
          confirmedTotal += unitPrice * quantity;
          priceDisplay = `${DEFAULT_CONFIG.currency} ${this.formatPrice(unitPrice * quantity)}`;
        } else {
          consultUnits += quantity;
        }

        const isUnique = collection === 'drop-1';
        const colorChip = color
          ? `<span class="cart-item-color"><span class="cart-item-color-dot" style="background-color: ${color.hex};"></span>${color.name}</span>`
          : '';

        return `
          <div class="cart-item" data-cart-key="${key}">
            <img src="${image}" alt="${product.name}" class="cart-item-thumb">
            <div class="cart-item-info">
              <div class="cart-item-top">
                <div>
                  <h4 class="cart-item-name">${product.name}</h4>
                  <div class="cart-item-meta">
                    <span class="cart-item-collection">${colLabel}</span>
                    ${colorChip}
                  </div>
                </div>
                <button type="button" class="cart-item-remove" data-cart-action="remove" data-cart-key="${key}" aria-label="Quitar ${product.name}" title="Quitar">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div class="cart-item-bottom">
                <div class="cart-qty-control">
                  <button type="button" class="cart-qty-btn" data-cart-action="dec" data-cart-key="${key}" aria-label="Restar una unidad">−</button>
                  <span class="cart-qty-value">${quantity}</span>
                  <button type="button" class="cart-qty-btn" data-cart-action="inc" data-cart-key="${key}" ${isUnique ? 'disabled title="Pieza única 1 of 1"' : ''} aria-label="Sumar una unidad">+</button>
                </div>
                <span class="cart-item-price ${unitPrice === null ? 'is-consult' : ''}">${priceDisplay}</span>
              </div>
            </div>
          </div>
        `;
      }).join('');

      // Bind de controles del carrito
      listEl.querySelectorAll('[data-cart-action]').forEach(btn => {
        btn.addEventListener('click', () => {
          const action = btn.getAttribute('data-cart-action');
          const key = btn.getAttribute('data-cart-key');
          if (action === 'inc') this.updateCartQuantity(key, 1);
          else if (action === 'dec') this.updateCartQuantity(key, -1);
          else if (action === 'remove') this.removeFromCart(key);
        });
      });

      if (summaryEl) {
        if (confirmedTotal > 0 && consultUnits === 0) {
          summaryEl.innerHTML = `
            <span class="cart-summary-label">Total estimado</span>
            <strong class="cart-summary-value">${DEFAULT_CONFIG.currency} ${this.formatPrice(confirmedTotal)}</strong>
          `;
        } else if (confirmedTotal > 0 && consultUnits > 0) {
          summaryEl.innerHTML = `
            <span class="cart-summary-label">Subtotal (+ ${consultUnits} a consultar)</span>
            <strong class="cart-summary-value">${DEFAULT_CONFIG.currency} ${this.formatPrice(confirmedTotal)}</strong>
          `;
        } else {
          summaryEl.innerHTML = `
            <span class="cart-summary-label">Total</span>
            <strong class="cart-summary-value is-consult">A confirmar por WhatsApp</strong>
          `;
        }
      }

      if (waBtn) {
        waBtn.href = this.generateCartWhatsAppLink();
      }

      if (footerEl) {
        footerEl.style.display = '';
      }
    }

    closeProductModal() {
      const modalBackdrop = document.getElementById('productModalBackdrop');
      if (modalBackdrop) {
        modalBackdrop.classList.remove('is-open');
        document.body.style.overflow = '';
        this.selectedProduct = null;
        this.selectedCollection = null;
        this.selectedColor = null;
      }
    }
  }

  // Iniciar aplicación al cargar el DOM o de inmediato si ya está listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.akasiaApp = new AkasiaApp();
    });
  } else {
    window.akasiaApp = new AkasiaApp();
  }
})();
