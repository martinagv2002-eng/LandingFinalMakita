/* â”€â”€ Hamburger â”€â”€ */
    const hamburger  = document.getElementById('hamburger');
    const closeMenu  = document.getElementById('closeMenu');
    const mobileMenu = document.getElementById('mobileMenu');

    if(hamburger) hamburger.addEventListener('click', () => mobileMenu.classList.add('is-open'));
    if(closeMenu) closeMenu.addEventListener('click', () => mobileMenu.classList.remove('is-open'));
    if(mobileMenu) mobileMenu.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => mobileMenu.classList.remove('is-open'))
    );

    /* â”€â”€ Sticky nav con clase â”€â”€ */
    const mainNav = document.getElementById('mainNav');
    const navLinks = document.querySelectorAll('.nav__links a, .nav__mobile a');
    const navSections = Array.from(navLinks)
      .map(link => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    const setActiveNavLink = () => {
      const navOffset = mainNav ? mainNav.offsetHeight + 90 : 160;
      let currentSection = navSections[0];

      navSections.forEach(section => {
        if (window.scrollY >= section.offsetTop - navOffset) {
          currentSection = section;
        }
      });

      navLinks.forEach(link => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${currentSection.id}`);
      });
    };

    const onScroll = () => {
      if(mainNav) mainNav.classList.toggle('scrolled', window.scrollY > 40);
      if(scrollTopBtn) scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
      setActiveNavLink();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    setActiveNavLink();

    /* â”€â”€ Scroll to top â”€â”€ */
    const scrollTopBtn = document.getElementById('scrollTop');
    if(scrollTopBtn) scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    /* â”€â”€ on scroll (Intersection Observer) â”€â”€ */
    const animatedSections = document.querySelectorAll('section:not(.hero):not(.steps)');
    animatedSections.forEach(section => section.classList.add('section-reveal'));

    document.querySelectorAll('.mf-col, .step-card, .specs-card, .faq-item').forEach((item, index) => {
      item.style.setProperty('--reveal-order', index % 4);
    });

    const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-up, .tech-card, .section-reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(el => observer.observe(el));

    /* â”€â”€ Tech lines: animación draw-on al cargar â”€â”€ */
    document.querySelectorAll('.tl-path, .tl-bracket').forEach((path, i) => {
      try {
        const len = Math.ceil(path.getTotalLength()) + 10;
        path.style.strokeDasharray = len;
        path.style.strokeDashoffset = len;
        setTimeout(() => {
          path.style.transition = `stroke-dashoffset 1.1s cubic-bezier(0.4,0,0.2,1)`;
          path.style.strokeDashoffset = '0';
        }, 150 + i * 200);
      } catch(e) {}
    });

    /* Dots y nodes aparecen después de que las líneas se dibujan */
    document.querySelectorAll('.tl-dot, .tl-dot-sm, .tl-node').forEach((el, i) => {
      el.style.opacity = '0';
      setTimeout(() => {
        el.style.transition = 'opacity 0.5s ease';
        el.style.opacity = el.classList.contains('tl-dot') ? '0.55'
                         : el.classList.contains('tl-node') ? '0.42' : '0.32';
      }, 900 + i * 80);
    });

    /* â”€â”€ Carousel System â”€â”€ */
    const carousels = document.querySelectorAll('.models__carousel-wrapper');
    carousels.forEach(wrapper => {
      const track = wrapper.querySelector('.models__carousel-track');
      const btnPrev = wrapper.querySelector('.prev-btn');
      const btnNext = wrapper.querySelector('.next-btn');
      const slides = track.querySelectorAll('.model-card');
      const totalSlides = slides.length;
      let currentIndex = 0;

      if(track && btnPrev && btnNext) {
        btnNext.addEventListener('click', () => {
          currentIndex = (currentIndex + 1) % totalSlides;
          track.style.transform = `translateX(-${currentIndex * 100}%)`;
        });
        btnPrev.addEventListener('click', () => {
          currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
          track.style.transform = `translateX(-${currentIndex * 100}%)`;
        });
      }
    });

    /* â”€â”€ Acordeón de Preguntas Frecuentes â”€â”€ */
    const faqBtns = document.querySelectorAll('.faq-item__btn');
    faqBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.parentElement;
        const isActive = item.classList.contains('active');
        
        // Cierra todos los demás
        document.querySelectorAll('.faq-item').forEach(i => {
          i.classList.remove('active');
        });
        
        // Si no estaba activo, lo abre
        if (!isActive) {
          item.classList.add('active');
        }
      });
    });

    /* â”€â”€ Lógica de fragmentación de video con efecto Hover (3 Pasos) â”€â”€ */
    function setupHoverVideoLoop(cardId, vidId, startTime, endTime) {
      const card = document.getElementById(cardId);
      const vid = document.getElementById(vidId);
      if (!card || !vid) return;

      let isHovering = false;
      let isReady = false;
      const wrap = vid.closest('.step-card__img-wrap');

      const captureFrame = () => {
        if (!wrap || vid.videoWidth === 0) return;
        const canvas = document.createElement('canvas');
        canvas.width = vid.videoWidth;
        canvas.height = vid.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
        wrap.style.backgroundImage = `url(${canvas.toDataURL('image/jpeg', 0.95)})`;
      };

      const seekStart = () => {
        try { vid.currentTime = startTime; } catch(e) {}
      };

      const prepareVideo = () => {
        if (isReady) return;
        isReady = true;
        vid.addEventListener('seeked', function onSeeked() {
          if (!isHovering) captureFrame();
          vid.removeEventListener('seeked', onSeeked);
        });
        seekStart();
      };

      if (vid.readyState >= 1) prepareVideo();
      else {
        vid.addEventListener('loadedmetadata', prepareVideo, { once: true });
        vid.load();
      }

      function checkTime() {
        if (!isHovering) return;
        if (vid.currentTime >= endTime) {
          vid.style.opacity = '0';
          vid.pause();
          seekStart();
          setTimeout(() => {
            if (isHovering) {
              vid.play().catch(() => {});
              vid.style.opacity = '1';
            }
          }, 40);
        }
        requestAnimationFrame(checkTime);
      }

      const playSegment = () => {
        isHovering = true;
        prepareVideo();
        seekStart();
        vid.play().catch(() => {});
        vid.style.opacity = '1';
        requestAnimationFrame(checkTime);
      };

      const stopSegment = () => {
        isHovering = false;
        vid.pause();
        vid.style.opacity = '0';
      };

      card.addEventListener('mouseenter', playSegment);
      card.addEventListener('mouseleave', stopSegment);
      card.addEventListener('touchstart', () => {
        if (window.innerWidth <= 768) playSegment();
      }, { passive: true });
      card.addEventListener('touchend', () => {
        if (window.innerWidth <= 768) stopSegment();
      });

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (window.innerWidth <= 768) {
              if (entry.isIntersecting) playSegment();
              else stopSegment();
            }
          });
        }, { threshold: 0.5 });
        observer.observe(card);
      }
    }

    // Paso 1: Agua
    setupHoverVideoLoop('card-paso1', 'vid-paso1', 1.0, 4.0); // Scene 2: Water pouring and falling
    // Paso 2: Café molido
    setupHoverVideoLoop('card-paso2', 'vid-paso2', 4.0, 7.4); // Scene 3: Coffee scoop pouring and drawer closing
    // Paso 3: Café líquido/listo
    setupHoverVideoLoop('card-paso3', 'vid-paso3', 7.4, 9.8); // Scene 4: Coffee serving and steam

// --- CONTEXT CAROUSEL LOGIC ---
const ctxSlides = document.querySelectorAll('.context-slide');
const ctxDots = document.querySelectorAll('.context-dot');
const ctxPrev = document.getElementById('ctxPrev');
const ctxNext = document.getElementById('ctxNext');
let currentCtx = 0;
let ctxInterval;

function showCtx(index) {
  if (!ctxSlides.length) return;
  ctxSlides.forEach(s => s.classList.remove('active'));
  ctxDots.forEach(d => d.classList.remove('active'));
  
  currentCtx = (index + ctxSlides.length) % ctxSlides.length;
  
  ctxSlides[currentCtx].classList.add('active');
  ctxDots[currentCtx].classList.add('active');
}

function nextCtx() { showCtx(currentCtx + 1); }
function prevCtx() { showCtx(currentCtx - 1); }

if (ctxPrev && ctxNext) {
  ctxNext.addEventListener('click', () => { nextCtx(); resetCtxTimer(); });
  ctxPrev.addEventListener('click', () => { prevCtx(); resetCtxTimer(); });
  
  ctxDots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      showCtx(parseInt(e.target.dataset.index));
      resetCtxTimer();
    });
  });
  
  function resetCtxTimer() {
    clearInterval(ctxInterval);
    ctxInterval = setInterval(nextCtx, 5000);
  }
  
  resetCtxTimer(); // Start autoplay
}

    /* ── Color Picker Logic ── */
    const colorBtns = document.querySelectorAll('.color-btn');
    const colorImgs = document.querySelectorAll('.color-img');

    if (colorBtns.length > 0) {
      colorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const targetColor = btn.getAttribute('data-target');
          
          // Update Buttons
          colorBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          
          // Update Images
          colorImgs.forEach(img => {
            if(img.getAttribute('data-color') === targetColor) {
              img.classList.add('active');
            } else {
              img.classList.remove('active');
            }
          });
        });
      });
    }

// --- INTERACTIVE HOTSPOTS ---
const hotspots = document.querySelectorAll('.hotspot-dot');
const hsListItems = document.querySelectorAll('.hotspot-list-item');
const hsContents = document.querySelectorAll('.hotspot-content');

function activateHotspot(targetId) {
  if(!targetId) return;
  hotspots.forEach(d => d.classList.remove('active'));
  hsListItems.forEach(i => i.classList.remove('active'));
  hsContents.forEach(c => c.classList.remove('active'));

  const dot = document.querySelector(`.hotspot-dot[data-target="${targetId}"]`);
  const item = document.querySelector(`.hotspot-list-item[data-target="${targetId}"]`);
  const content = document.getElementById(`hs-info-${targetId}`);
  const menu = document.querySelector('.hotspot-menu-side');

  if (menu) {
    menu.classList.remove('active');
  }

  if(dot) {
    dot.classList.add('active');
    const wrapper = dot.closest('.hotspot-image-wrapper');
    if (wrapper && menu) {
      const dotRect = dot.getBoundingClientRect();
      const grid = dot.closest('.hotspot-grid');
      const gridRect = grid ? grid.getBoundingClientRect() : wrapper.getBoundingClientRect();
      const x = dotRect.left + dotRect.width / 2 - gridRect.left;
      const y = dotRect.top + dotRect.height / 2 - gridRect.top;
      const side = targetId === '1' || targetId === '3' ? 'left' : 'right';
      
      // Smaller card width calculation (makes the card smaller as requested)
      const cardWidth = 400; // Fixed width to ensure margins on both sides are perfectly balanced
      
      const gap = 88;
      const minX = 16;
      const maxX = Math.max(minX, gridRect.width - cardWidth - 16);
      const rawCardX = side === 'left' ? x - cardWidth - gap : x + gap;
      const cardX = Math.max(minX, Math.min(maxX, rawCardX));
      const cardY = Math.max(112, Math.min(gridRect.height - 112, y));
      const dotRadius = 25; // Dot is 50px wide, so radius is 25px
      const rawLineWidth = side === 'left'
        ? x - (cardX + cardWidth)
        : cardX - x;
      const lineWidth = Math.max(10, rawLineWidth - dotRadius);
      
      menu.style.setProperty('--hs-card-x', `${cardX}px`);
      menu.style.setProperty('--hs-card-y', `${cardY}px`);
      menu.style.setProperty('--hs-card-width', `${cardWidth}px`);
      menu.style.setProperty('--hs-line-width', `${lineWidth}px`);
      menu.dataset.side = side;
      
      // Force layout recalculation and add active class to trigger sequenced transition
      menu.offsetHeight; // force reflow
      menu.classList.add('active');
    }
  }
  if(item) item.classList.add('active');
  if(content) content.classList.add('active');
}

hotspots.forEach(dot => {
  dot.addEventListener('click', () => activateHotspot(dot.getAttribute('data-target')));
});

hsListItems.forEach(item => {
  item.addEventListener('click', () => activateHotspot(item.getAttribute('data-target')));
});



// --- ACCESSORIES COVERFLOW ---
const accCoverflow = document.querySelector('.acc-coverflow');

if (accCoverflow) {
  const accCards = Array.from(accCoverflow.querySelectorAll('.acc-card'));
  const accPrev = accCoverflow.querySelector('.acc-coverflow__btn--prev');
  const accNext = accCoverflow.querySelector('.acc-coverflow__btn--next');
  const accDotsWrap = accCoverflow.querySelector('.acc-coverflow__dots');
  let accIndex = Math.floor(accCards.length / 2);
  let accTimer;
  let dragStartX = 0;
  let isDragging = false;

  const getCircularDistance = (cardIndex) => {
    const total = accCards.length;
    let distance = cardIndex - accIndex;
    if (distance > total / 2) distance -= total;
    if (distance < -total / 2) distance += total;
    return distance;
  };

  const renderAccCoverflow = () => {
    accCards.forEach((card, cardIndex) => {
      const distance = getCircularDistance(cardIndex);
      card.classList.remove('is-active', 'is-prev', 'is-next', 'is-far-prev', 'is-far-next');
      card.setAttribute('aria-hidden', distance === 0 ? 'false' : 'true');

      if (distance === 0) card.classList.add('is-active');
      else if (distance === -1) card.classList.add('is-prev');
      else if (distance === 1) card.classList.add('is-next');
      else if (distance < 0) card.classList.add('is-far-prev');
      else card.classList.add('is-far-next');
    });

    if (accDotsWrap) {
      accDotsWrap.querySelectorAll('.acc-coverflow__dot').forEach((dot, dotIndex) => {
        dot.classList.toggle('is-active', dotIndex === accIndex);
        dot.setAttribute('aria-current', dotIndex === accIndex ? 'true' : 'false');
      });
    }
  };

  const goToAcc = (nextIndex) => {
    accIndex = (nextIndex + accCards.length) % accCards.length;
    renderAccCoverflow();
  };

  const restartAccTimer = () => {
    clearInterval(accTimer);
    accTimer = setInterval(() => goToAcc(accIndex + 1), 3800);
  };

  if (accDotsWrap) {
    accCards.forEach((card, cardIndex) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'acc-coverflow__dot';
      dot.setAttribute('aria-label', `Ver ${card.querySelector('.acc-card__title')?.textContent || 'accesorio'}`);
      dot.addEventListener('click', () => {
        goToAcc(cardIndex);
        restartAccTimer();
      });
      accDotsWrap.appendChild(dot);
    });
  }

  accCards.forEach((card, cardIndex) => {
    card.addEventListener('click', () => {
      if (cardIndex !== accIndex) {
        goToAcc(cardIndex);
        restartAccTimer();
      }
    });
  });

  if (accPrev) accPrev.addEventListener('click', () => {
    goToAcc(accIndex - 1);
    restartAccTimer();
  });

  if (accNext) accNext.addEventListener('click', () => {
    goToAcc(accIndex + 1);
    restartAccTimer();
  });

  accCoverflow.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      goToAcc(accIndex - 1);
      restartAccTimer();
    }
    if (event.key === 'ArrowRight') {
      goToAcc(accIndex + 1);
      restartAccTimer();
    }
  });

  accCoverflow.addEventListener('pointerdown', (event) => {
    dragStartX = event.clientX;
    isDragging = true;
  });

  accCoverflow.addEventListener('pointerup', (event) => {
    if (!isDragging) return;
    const deltaX = event.clientX - dragStartX;
    isDragging = false;

    if (Math.abs(deltaX) > 45) {
      goToAcc(accIndex + (deltaX < 0 ? 1 : -1));
      restartAccTimer();
    }
  });

  accCoverflow.addEventListener('pointercancel', () => {
    isDragging = false;
  });

  accCoverflow.addEventListener('mouseenter', () => clearInterval(accTimer));
  accCoverflow.addEventListener('mouseleave', restartAccTimer);

  accCoverflow.setAttribute('tabindex', '0');
  renderAccCoverflow();
  restartAccTimer();
}


/* ── Coverflow Carousel ── */
(function() {
  const slides = document.querySelectorAll('.coverflow__slide');
  const prevBtn = document.getElementById('cfPrev');
  const nextBtn = document.getElementById('cfNext');
  if (!slides.length) return;

  let current = 0;
  const total = slides.length;

  function updateCoverflow() {
    slides.forEach((slide, i) => {
      slide.className = 'coverflow__slide';
      let diff = i - current;
      
      // Shortest path wrap-around logic
      if (diff > total / 2) {
        diff -= total;
      } else if (diff < -total / 2) {
        diff += total;
      }

      if (diff === 0) {
        slide.classList.add('cf-active');
      } else if (diff === -1) {
        slide.classList.add('cf-prev-1');
      } else if (diff === -2) {
        slide.classList.add('cf-prev-2');
      } else if (diff === 1) {
        slide.classList.add('cf-next-1');
      } else if (diff === 2) {
        slide.classList.add('cf-next-2');
      } else {
        slide.classList.add('cf-hidden');
      }
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => {
    current = (current - 1 + total) % total;
    updateCoverflow();
  });
  if (nextBtn) nextBtn.addEventListener('click', () => {
    current = (current + 1) % total;
    updateCoverflow();
  });

  // Click on a slide to go to it
  slides.forEach((slide, i) => {
    slide.addEventListener('click', () => {
      if (i !== current) {
        current = i;
        updateCoverflow();
      }
    });
  });

  // Initialize coverflow carousel on load so that accessories are positioned and visible
  updateCoverflow();
})(); // Correctly close the Coverflow Carousel IIFE here!
  
  // Final CTA background video hover playback
  const finalCta = document.querySelector('.final-cta');
  const ctaVideo = document.getElementById('final-cta-video');
  const ctaOverlay = document.querySelector('.final-cta__video-overlay');

  if (finalCta && ctaVideo && ctaOverlay) {
    finalCta.addEventListener('mouseenter', () => {
      ctaVideo.play().catch(err => console.log("Video playback delayed:", err));
      ctaVideo.style.opacity = '1';
      ctaOverlay.style.opacity = '1';
    });

    finalCta.addEventListener('mouseleave', () => {
      ctaVideo.pause();
      ctaVideo.style.opacity = '0';
      ctaOverlay.style.opacity = '0';
    });
  }

