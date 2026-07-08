// app.js - FASTEN & CO. Interactive Logic

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Menu Toggle
  const hamBtn = document.getElementById('hamBtn');
  const navlist = document.getElementById('navlist');
  
  hamBtn.addEventListener('click', () => {
    const isOpen = navlist.classList.toggle('open');
    hamBtn.classList.toggle('active');
    hamBtn.setAttribute('aria-expanded', isOpen);
  });

  navlist.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navlist.classList.remove('open');
      hamBtn.classList.remove('active');
      hamBtn.setAttribute('aria-expanded', false);
    });
  });

  // Intersection Observer for scroll animations
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  
  document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));

  // --- Spec Configurator Logic ---
  const confType = document.getElementById('conf-type');
  const confSize = document.getElementById('conf-size');
  const confMaterial = document.getElementById('conf-material');
  
  const valSize = document.getElementById('val-size');
  
  const svgOuter = document.getElementById('svg-outer');
  const svgHoles = document.getElementById('svg-holes');
  const textSize = document.getElementById('svg-text-size');
  const textType = document.getElementById('svg-text-type');
  const textMat = document.getElementById('svg-text-mat');

  function updateConfigurator() {
    const size = parseInt(confSize.value);
    const type = confType.value;
    const material = confMaterial.options[confMaterial.selectedIndex].text;
    
    valSize.textContent = size;
    
    // Update SVG Text
    textSize.textContent = `DIAMETER ${size}mm`;
    textType.textContent = confType.options[confType.selectedIndex].text.toUpperCase();
    textMat.textContent = `MATERIAL — ${material.toUpperCase()}`;
    
    // Scale the outer circle based on size (10-32mm maps to radius 80-140)
    const minSize = 10, maxSize = 32;
    const minR = 80, maxR = 140;
    const r = minR + ((size - minSize) / (maxSize - minSize)) * (maxR - minR);
    svgOuter.setAttribute('r', r);
    
    // Update SVG Colors based on material
    let strokeColor = '#B98B4E'; // Brass default
    let holeFill = '#1C2126';
    if(confMaterial.value === 'matte-black') { strokeColor = '#444'; holeFill = '#222'; }
    if(confMaterial.value === 'resin') { strokeColor = '#E7E1D3'; holeFill = '#A39F94'; }
    if(confMaterial.value === 'horn') { strokeColor = '#8A7A6B'; holeFill = '#4A4139'; }
    
    svgOuter.setAttribute('stroke', strokeColor);
    Array.from(svgHoles.children).forEach(circle => {
      circle.setAttribute('fill', holeFill);
    });
    
    // Update holes rendering based on type
    svgHoles.innerHTML = '';
    if(type === '2-hole') {
      svgHoles.innerHTML = `
        <circle cx="170" cy="170" r="9" fill="${holeFill}" stroke="#E7E1D3" stroke-width="2"/>
        <circle cx="250" cy="170" r="9" fill="${holeFill}" stroke="#E7E1D3" stroke-width="2"/>
      `;
    } else if(type === '4-hole') {
      svgHoles.innerHTML = `
        <circle cx="170" cy="130" r="9" fill="${holeFill}" stroke="#E7E1D3" stroke-width="2"/>
        <circle cx="250" cy="130" r="9" fill="${holeFill}" stroke="#E7E1D3" stroke-width="2"/>
        <circle cx="170" cy="210" r="9" fill="${holeFill}" stroke="#E7E1D3" stroke-width="2"/>
        <circle cx="250" cy="210" r="9" fill="${holeFill}" stroke="#E7E1D3" stroke-width="2"/>
      `;
    } else if(type === 'shank') {
      svgHoles.innerHTML = `
        <circle cx="210" cy="170" r="16" fill="none" stroke="#E7E1D3" stroke-width="3" stroke-dasharray="4 4"/>
        <circle cx="210" cy="170" r="6" fill="${holeFill}" stroke="#E7E1D3" stroke-width="2"/>
      `;
    }
  }

  confType.addEventListener('change', updateConfigurator);
  confSize.addEventListener('input', updateConfigurator);
  confMaterial.addEventListener('change', updateConfigurator);
  updateConfigurator(); // Init

  // --- Swatch Tray Logic ---
  let cart = [];
  const cartCount = document.getElementById('cartCount');
  const trayItems = document.getElementById('trayItems');
  const checkoutTrayBtn = document.getElementById('checkoutTrayBtn');
  const formMessage = document.getElementById('message');

  function renderTray() {
    cartCount.textContent = cart.length;
    if(cart.length === 0) {
      trayItems.innerHTML = '<p class="empty-msg">Your tray is empty.</p>';
      checkoutTrayBtn.classList.add('disabled');
      formMessage.value = '';
    } else {
      trayItems.innerHTML = cart.map((item, index) => `
        <div class="tray-item">
          <div class="tray-item-info">
            <strong>${item.title}</strong>
            <span>${item.desc}</span>
          </div>
          <button class="remove-item" data-index="${index}">&times;</button>
        </div>
      `).join('');
      checkoutTrayBtn.classList.remove('disabled');
      
      // Auto-fill textarea in contact form
      const txt = cart.map(i => `- ${i.title}: ${i.desc}`).join('\n');
      formMessage.value = `I'd like to request swatches for the following items:\n\n${txt}\n\nAdditional notes: `;
    }
    
    // Bind remove buttons
    document.querySelectorAll('.remove-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.target.getAttribute('data-index');
        cart.splice(idx, 1);
        renderTray();
      });
    });
  }

  // Add from Configurator
  document.getElementById('addConfigToTrayBtn').addEventListener('click', () => {
    const size = confSize.value;
    const type = confType.options[confType.selectedIndex].text;
    const material = confMaterial.options[confMaterial.selectedIndex].text;
    
    cart.push({
      title: 'Custom Button Spec',
      desc: `${size}mm | ${type} | ${material}`
    });
    renderTray();
    
    // Flash button feedback
    const btn = document.getElementById('addConfigToTrayBtn');
    const origText = btn.textContent;
    btn.textContent = 'Added ✓';
    btn.style.background = '#4CAF50';
    setTimeout(() => {
      btn.textContent = origText;
      btn.style.background = '';
    }, 1500);
  });

  // Add from Catalog
  document.querySelectorAll('.add-catalog-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const itemTitle = e.target.getAttribute('data-item');
      cart.push({
        title: `Catalog Request`,
        desc: `Standard Swatch Card for ${itemTitle}`
      });
      renderTray();
      
      const origText = e.target.textContent;
      e.target.textContent = 'Added ✓';
      setTimeout(() => {
        e.target.textContent = origText;
      }, 1500);
    });
  });

  // Tray Overlay Toggle
  const swatchTrayOverlay = document.getElementById('swatchTrayOverlay');
  document.getElementById('swatchCartBtn').addEventListener('click', () => {
    swatchTrayOverlay.classList.add('active');
  });
  document.getElementById('closeTrayBtn').addEventListener('click', () => {
    swatchTrayOverlay.classList.remove('active');
  });
  swatchTrayOverlay.addEventListener('click', (e) => {
    if(e.target === swatchTrayOverlay) swatchTrayOverlay.classList.remove('active');
  });
  checkoutTrayBtn.addEventListener('click', () => {
    swatchTrayOverlay.classList.remove('active');
  });

  // --- Contact Form Logic ---
  const form = document.getElementById('inquiryForm');
  const formMsg = document.getElementById('formMsg');
  const submitBtn = form.querySelector('.submit-btn');
  const btnText = submitBtn.querySelector('span');
  const spinner = submitBtn.querySelector('.spinner');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    btnText.style.display = 'none';
    spinner.style.display = 'block';

    const formData = new FormData(form);

    try {
      const response = await fetch(form.action, {
        method: form.method,
        body: formData,
        headers: {
            'Accept': 'application/json'
        }
      });
      
      if (response.ok) {
        formMsg.style.display = 'flex';
        form.style.opacity = '0';
        form.style.pointerEvents = 'none';
        cart = []; // clear cart
        renderTray();
      } else {
        alert("Oops! There was a problem submitting your form");
      }
    } catch (error) {
      alert("Oops! There was a problem submitting your form");
    } finally {
      btnText.style.display = 'block';
      spinner.style.display = 'none';
    }
  });
});
