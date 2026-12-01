
// Contact Form Validation
document.addEventListener("DOMContentLoaded", function() {
  const ctaForms = document.querySelectorAll(".cta-form");

  ctaForms.forEach(form => {
    // Only fields marked `required` in the HTML must be filled (e.g. a website URL stays optional)
    const fields = form.querySelectorAll("input[required], textarea[required], select[required]");

    // Create a message container
    let messageBox = document.createElement("div");
    messageBox.className = "text-center mt-4 text-sm";
    form.appendChild(messageBox);

    form.addEventListener("submit", function(e) {
      e.preventDefault(); // Stop redirect
      let valid = true;

      fields.forEach(field => {
        if (!field.value.trim()) {
          valid = false;
          field.classList.add("border-red-500");
        } else {
          field.classList.remove("border-red-500");
        }
      });

      if (!valid) {
        messageBox.textContent = "Please fill out the required fields.";
        messageBox.classList.add("text-red-500");
        return;
      }

      // Prepare form data
      const formData = new FormData(form);

      // Send via AJAX
      fetch(form.action, {
        method: "POST",
        body: formData,
        headers: { 'Accept': 'application/json' }
      })
      .then(response => response.json())
      .then(data => {
        if (data.ok || data.success) {
          messageBox.textContent = "Thank you! Your message has been sent.";
          messageBox.classList.remove("text-red-500");
          messageBox.classList.add("text-green-600");

          // Clear the form
          form.reset();

          // Fire FB Pixel after successful submit
          const eventName = form.dataset.fbevent || "Lead";
          if (typeof fbq === "function") fbq("track", eventName);
        } else {
          messageBox.textContent = "Oops! There was a problem. Please try again.";
          messageBox.classList.add("text-red-500");
        }
      })
      .catch(() => {
        messageBox.textContent = "Oops! Something went wrong. Please try again later.";
        messageBox.classList.add("text-red-500");
      });
    });
  });
});

//portfolio tab filter
function filterPortfolio(category) {
    let projects = document.querySelectorAll(".portfolio-item");
    let shown = 0;
    projects.forEach(project => {
        if (category === 'all' || project.classList.contains(category)) {
            project.classList.remove("hidden");
            shown++;
        } else {
            project.classList.add("hidden");
        }
    });

    // Say so when a category has no projects yet instead of leaving a blank grid
    const empty = document.getElementById("portfolio-empty");
    if (empty) empty.classList.toggle("hidden", shown > 0);
    
    document.querySelectorAll(".filter-btn").forEach(btn => {
        const active = btn.id === category + "-btn";
        btn.classList.toggle("bg-brand-500", active);
        btn.classList.toggle("text-white", active);
        btn.classList.toggle("ring-brand-500", active);
        btn.classList.toggle("bg-white", !active);
        btn.classList.toggle("text-gray-700", !active);
        btn.classList.toggle("ring-gray-200", !active);
        btn.setAttribute("aria-pressed", String(active));
    });
}

// Project data stored in JS
const projects = {
    hrConsulting: {
        title: "Fatsolelo HR Consulting – HR & Career Services",
        overview: "Fatsolelo HR Consulting is a clean, professional website built to give the business a strong online presence. The site showcases core services and makes it easy for clients to book appointments & showcase new career listings — ideal for busy professionals who need a simple, effective way to connect with their audience.",
        techStack: ["HTML & Tailwind CSS – for responsive, modern UI", "JavaScript – for interactivity", "Google Sheets – to allow easy content updates without touching code", "Social Media Integrations – allowing visitors to easily connect with the brand across social platforms"],
        keyFeatures: ["Service showcase with clear layout", "Easy appointment booking form", "Responsive design for mobile & desktop", "Enabling the client to update content directly without needing technical help", "Making it easy for users to connect with the business across platforms like Facebook, LinkedIn, and Twitter"],
        challenges: "One of the challenges was integrating a user-friendly booking form with real-time validation. We focused on ensuring that the form was easy to complete, mobile-friendly, and error-free. We also put extra care into making the site responsive across devices to ensure a seamless experience for all users.",
        screenshots: [
            { src: "/images/hr.webp", alt: "Fatsolelo Screenshot" }
        ],
        links: [
            { url: "https://fatsolelo.co.za", text: "View Live Demo" },
        ],
        //improvements: "Next, I'd add an automated email confirmation for bookings and improve accessibility features."
    },
    
    lefika: {
        title: "LefikaHearts NPC – NGO Organisation",
        overview: "Lefika Hearts is a registered non-profit organisation dedicated to building stronger, more resilient communities through compassion, empowerment, and sustainable development.",
        techStack: ["HTML, PHP & Tailwind CSS – for responsive, modern UI", "JavaScript – for interactivity", "WordPress – so the client can manage content themselves", "Social Media Integrations – allowing visitors to easily connect with the brand across social platforms"],
        keyFeatures: [
  "Showcase core programs like education support, food security & wellness initiatives",
  "Highlight community upliftment and empowerment impact stories",
  "Responsive design for mobile & desktop devices",
  "Easy-to-use content management so the client can update content without technical help",
  "Connect visitors with opportunities to donate, volunteer, and engage across platforms"
],

        challenges: "One of the challenges was building a custom WordPress child theme around a hand-coded HTML design, so the site keeps its look while the client still manages content in WordPress. Next, we plan to integrate a payment gateway so donors can give securely and easily.",
        screenshots: [
            { src: "/images/lefika.webp", alt: "LefikaHeart Screenshot" }
        ],
        // Live link hidden: lefikahearts.org.za answers 403 Forbidden (checked Dec 2026).
        // Restore once the client's site is reachable again.
        links: [
            // { url: "https://lefikahearts.org.za", text: "View Live Demo" },
        ],
    }
};

// Open modal and populate content
function openPopup(projectId) {
    const project = projects[projectId];
    if (!project) return;

const modalContent = document.getElementById("modalContent");
modalContent.innerHTML = `
    <div class="p-2 sm:p-4 text-left">
        <h2 class="text-xl sm:text-2xl font-bold text-gray-900 mb-3">${project.title}</h2>
        <p class="text-gray-700 mb-4 text-sm sm:text-base">${project.overview}</p>

        <h3 class="font-semibold text-lg sm:text-xl mt-4">Behind the Scenes</h3>
        <ul class="list-disc list-inside text-left text-gray-700 mb-4 text-sm sm:text-base">
            ${project.techStack.map(item => `<li>${item}</li>`).join("")}
        </ul>

        <h3 class="font-semibold text-lg sm:text-xl mt-4">Key Features</h3>
        <ul class="list-disc list-inside text-gray-700 text-left mb-4 text-sm sm:text-base">
            ${project.keyFeatures.map(item => `<li>${item}</li>`).join("")}
        </ul>

        <h3 class="font-semibold text-lg sm:text-xl mt-4">Development Process / Challenges</h3>
        <p class="text-gray-700 text-left mb-4 text-sm sm:text-base">${project.challenges}</p>

        <h3 class="font-semibold text-lg sm:text-xl mt-4">Screenshots / Demo</h3>
        ${project.screenshots.map(img => `<img src="${img.src}" alt="${img.alt}" class="w-full h-auto rounded-xl ring-1 ring-gray-900/5 mb-4">`).join("")}

        <div class="flex flex-wrap items-center gap-2 mb-4">
            ${project.links.map(link => `
                <a href="${link.url}" class="text-brand-600 font-semibold hover:underline inline-flex items-center mr-4" target="_blank" rel="noopener">
                    ${link.text}
                    <svg class="w-4 h-4 ms-2 rtl:rotate-180" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 10">
                        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M1 5h12m0 0L9 1m4 4L9 9"/>
                    </svg>
                </a>
            `).join("")}
        </div>

        <button type="button" class="btn-primary mt-4 w-full sm:w-auto" onclick="closePopup()">Close</button>
    </div>
`;

    const modal = document.getElementById("projectModal");
    modal.classList.remove("hidden");

    // Close when clicking outside the modal content
    modal.addEventListener("click", function(event) {
        if (event.target === modal) {
            closePopup();
        }
    });
}

function closePopup() {
    document.getElementById("projectModal").classList.add("hidden");
}
// FAQ data for Web Development
const webDevFAQs = [
    { question: "How long does a project take?", answer: "Project timelines vary depending on complexity. A basic website may take 1-2 weeks, while larger, custom projects can take 4-6 weeks. We provide detailed timelines before starting." },
    { question: "Do you offer website redesign services?", answer: "Yes! If you already have a website but need improvements in design, speed, or SEO, we can revamp it while ensuring a seamless transition." },
    { question: "Do you provide ongoing maintenance?", answer: "Yes! We offer website maintenance plans to keep your site updated, secure, and running smoothly." },
    { question: "Can I request changes during the project?", answer: "Yes. Each package includes revision rounds (from 1 on the Basic package to 3 on the Professional package). Additional changes outside the agreed scope may require extra time and cost." },
    { question: "How do you handle content for the website?", answer: "You can provide the content, or we can assist with copywriting, images, and SEO-friendly content as an add-on service." },
    { question: "What happens after the website is launched?", answer: "We offer training on how to manage the site and optional maintenance plans for security updates, backups, and future improvements." },
];

// FAQ data for E-Commerce
const ecomFAQs = [
    { question: "How long does a project take?", answer: "Project timelines vary depending on complexity. A basic store may take 4–6 weeks, while larger, custom stores can take 8–12 weeks. We provide detailed timelines before starting." },
    { question: "What e-commerce platforms do you work with?", answer: "We work with Shopify, WordPress, and custom-built e-commerce solutions to provide the best platform for your business." },
    { question: "What payment gateways do you support?", answer: "We integrate popular payment gateways, including PayFast, Peach Payments, Ozow, Yoco, and more, based on your business needs." },
    { question: "Can you build a custom online store?", answer: "Yes! If you need a unique e-commerce experience, we build custom online stores with advanced features, tailored product pages, and personalized customer journeys." },
    { question: "What is included in an e-commerce project?", answer: "Every store includes a custom domain and hosting, a mobile-friendly design, product listings, checkout with a payment gateway, analytics and basic SEO, plus post-launch support. Larger packages add filtering, abandoned-cart recovery, email marketing and inventory management. See the e-commerce page for the full package comparison." },
    { question: "Do you integrate third-party tools like email marketing and analytics?", answer: "Yes, we can integrate Facebook Pixel/MailChimp to help with marketing and sales tracking." },
    { question: "Can I manage my store easily after launch?", answer: "Absolutely! We provide an admin panel where you can update products, track orders, and manage customers without coding knowledge." },
];

// Function to dynamically render FAQs
function renderFAQs(faqs, containerId, prefix) {
    const container = document.getElementById(containerId);
    container.innerHTML = ''; // Clear previous content

    faqs.forEach((faq, index) => {
        const faqId = `${prefix}-faq-answer-${index}`; // Unique ID

        const faqItem = document.createElement('div');
        faqItem.classList.add('mb-4', 'p-5', 'bg-white', 'rounded-2xl', 'ring-1', 'ring-gray-900/5', 'shadow-sm');

        // Create the FAQ question header
        const faqHeader = document.createElement('h3');
        faqHeader.classList.add('font-semibold', 'flex', 'justify-between', 'items-center', 'cursor-pointer');
        faqHeader.setAttribute("aria-expanded", "false"); // Accessibility attribute

        // Create the "+" icon
        const icon = document.createElement('span');
        icon.classList.add('text-brand-500', 'text-2xl');
        icon.innerHTML = "+"; // Default icon

        faqHeader.innerHTML = faq.question;
        faqHeader.appendChild(icon);
        faqHeader.onclick = () => toggleFAQ(faqId, icon);

        // Create the FAQ answer
        const faqAnswer = document.createElement('p');
        faqAnswer.id = faqId;
        faqAnswer.classList.add('text-gray-600', 'mt-3', 'leading-relaxed', 'hidden'); // Start hidden

        faqAnswer.innerText = faq.answer;

        // Append question and answer to the FAQ item
        faqItem.appendChild(faqHeader);
        faqItem.appendChild(faqAnswer);

        // Append the FAQ item to the container
        container.appendChild(faqItem);
    });
}

// Toggle the visibility of the FAQ answer and update the icon
function toggleFAQ(faqId, iconElement) {
    const faqElement = document.getElementById(faqId);
    const isHidden = faqElement.classList.toggle('hidden'); // Toggle visibility

    // Update icon and accessibility attribute
    iconElement.innerHTML = isHidden ? "+" : "−";
    iconElement.parentElement.setAttribute("aria-expanded", !isHidden);
}

// Function to show selected FAQ content and highlight active button
function showFAQContent(contentType, clickedButton) {
    // Hide all FAQ sections first
    document.querySelectorAll('.faq-content').forEach(content => content.classList.add('hidden'));

    // Show the selected FAQ content
    document.getElementById(contentType).classList.remove('hidden');

    // Remove active class from all buttons
    document.querySelectorAll('.faq-btn').forEach(button => {
        button.classList.remove('bg-brand-500', 'text-white');
        button.classList.add('text-gray-800'); // Reset to default color
    });

    // Highlight the clicked button (drop the default colour so white text wins)
    clickedButton.classList.remove('text-gray-800');
    clickedButton.classList.add('bg-brand-500', 'text-white'); // Active button style

    // Render FAQ content dynamically
    if (contentType === 'web-dev') {
        renderFAQs(webDevFAQs, 'web-dev-faqs', 'web-dev');
    } else if (contentType === 'ecom') {
        renderFAQs(ecomFAQs, 'ecom-faqs', 'ecom');
    }
}

// Ensure the DOM is loaded before initializing the FAQ section
document.addEventListener("DOMContentLoaded", () => {
    // Set initial state without transitions
    const webDevBtn = document.getElementById('web-dev-btn');
    const mobileWebDevBtn = document.getElementById('mobile-web-dev-btn');
    if (!webDevBtn || !mobileWebDevBtn) return; // page has no FAQ section
    
    // Set initial active state
    [webDevBtn, mobileWebDevBtn].forEach(btn => {
        btn.classList.remove('text-gray-800');
        btn.classList.add('bg-brand-500', 'text-white');
    });
    
    // Hide all FAQ sections first
    document.querySelectorAll('.faq-content').forEach(content => {
        content.classList.add('hidden');
    });
    
    // Show the default FAQ content
    document.getElementById('web-dev').classList.remove('hidden');
    document.getElementById('mobile-web-dev-btn').classList.remove('hidden');
    
    // Render the initial FAQ content
    renderFAQs(webDevFAQs, 'web-dev-faqs', 'web-dev');
    
    // Now add event listeners
    document.getElementById('web-dev-btn').addEventListener('click', function() {
        showFAQContent('web-dev', this);
    });

    document.getElementById('ecom-btn').addEventListener('click', function() {
        showFAQContent('ecom', this);
    });
    
    // Mobile buttons
    document.getElementById('mobile-web-dev-btn').addEventListener('click', function() {
        showFAQContent('web-dev', this);
    });

    document.getElementById('mobile-ecom-btn').addEventListener('click', function() {
        showFAQContent('ecom', this);
    });
});

//service tab section
document.addEventListener("DOMContentLoaded", function() {
    const buttons = document.querySelectorAll(".tab-button");
    const defaultTab = document.getElementById("services-btn");
    if (defaultTab) {
        activateTab(defaultTab);
        showTab("services");
    }
    
    buttons.forEach(button => {
        button.addEventListener("click", function(event) {
            buttons.forEach(btn => deactivateTab(btn));
            activateTab(event.currentTarget);
            showTab(event.currentTarget.dataset.tab);
        });
    });

    function showTab(tabId) {
        document.querySelectorAll(".tab-content").forEach(tab => tab.classList.add("hidden"));
        const activeTab = document.getElementById(tabId);
        activeTab.classList.remove("hidden");

        // Reset scroll position of carousel
        const carousel = activeTab.querySelector(".overflow-x-auto");
        if (carousel) {
            carousel.scrollLeft = 0;
        }
    }

    function activateTab(button) {
        button.classList.add("bg-brand-500", "text-white", "shadow-md", "shadow-brand-500/30", "hover:text-white");
        button.classList.remove("text-gray-700", "hover:text-brand-600");
        button.setAttribute("aria-pressed", "true");
    }

    function deactivateTab(button) {
        button.classList.remove("bg-brand-500", "text-white", "shadow-md", "shadow-brand-500/30", "hover:text-white");
        button.classList.add("text-gray-700", "hover:text-brand-600");
        button.setAttribute("aria-pressed", "false");
    }

    // Scroll dots under each carousel (mobile only)
    document.querySelectorAll(".scroll-dots").forEach(group => {
        const scrollContainer = document.querySelector(`#${group.dataset.target} .overflow-x-auto`);
        const cards = scrollContainer ? scrollContainer.querySelectorAll(".snap-center") : [];
        if (!cards.length) return;

        const dots = Array.from(cards, (_, i) => {
            const dot = document.createElement("span");
            dot.className = "h-2 rounded-full transition-all duration-300 " + (i === 0 ? "w-6 bg-brand-500" : "w-2 bg-gray-300");
            group.appendChild(dot);
            return dot;
        });

        scrollContainer.addEventListener("scroll", () => {
            const cardWidth = cards[0].offsetWidth + (parseInt(getComputedStyle(scrollContainer).columnGap) || 16);
            const activeIndex = Math.round(scrollContainer.scrollLeft / cardWidth);
            dots.forEach((dot, i) => {
                const active = i === activeIndex;
                dot.classList.toggle("w-6", active);
                dot.classList.toggle("bg-brand-500", active);
                dot.classList.toggle("w-2", !active);
                dot.classList.toggle("bg-gray-300", !active);
            });
        }, { passive: true });
    });

    // Carousel Functionality
    document.querySelectorAll(".tab-content").forEach(tab => {
        const carousel = tab.querySelector(".overflow-x-auto");
        if (!carousel) return;

        //const nextBtn = document.createElement("button");
        //nextBtn.innerHTML = "›";
        //nextBtn.classList.add("absolute", "right-2", "top-1/2", "transform", "-translate-y-1/2", "bg-gray-800", "text-white", "p-2", "rounded-full", "shadow-md", "cursor-pointer", "z-10");
        
        //const prevBtn = document.createElement("button");
       // prevBtn.innerHTML = "‹";
       // prevBtn.classList.add("absolute", "left-2", "top-1/2", "transform", "-translate-y-1/2", "bg-gray-800", "text-white", "p-2", "rounded-full", "shadow-md", "cursor-pointer", "z-10");

        //tab.appendChild(nextBtn);
        //tab.appendChild(prevBtn);

        // Optional: Keyboard Navigation
        carousel.addEventListener("keydown", (event) => {
             if (event.key === "ArrowRight") {
                //carousel.scrollBy({ left: 300, behavior: "smooth" });
            } else if (event.key === "ArrowLeft") {
                //carousel.scrollBy({ left: -300, behavior: "smooth" });
           }
       });
    });
    
    // Mobile Menu Toggle
    const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
    const mobileMenu = document.getElementById("mobile-menu");
    const mobileMenuClose = document.getElementById("mobile-menu-close");
    const mobileMenuBackdrop = document.getElementById("mobile-menu-backdrop");

    const transitionDuration = 300; // ms, should match Tailwind's duration-300

    if (mobileMenuToggle && mobileMenu && mobileMenuClose) {
        mobileMenuToggle.addEventListener("click", () => {
            mobileMenu.classList.remove("invisible", "translate-x-full", "opacity-0", "pointer-events-none");
            mobileMenu.classList.add("translate-x-0", "opacity-100", "pointer-events-auto");
            mobileMenuBackdrop?.classList.remove("opacity-0", "pointer-events-none");
            mobileMenuToggle.setAttribute("aria-expanded", "true");
            mobileMenuClose.focus();
        });

        const closeMobileMenu = () => {
            // Start closing transition
            mobileMenu.classList.remove("translate-x-0", "opacity-100", "pointer-events-auto");
            mobileMenu.classList.add("translate-x-full");
            mobileMenuBackdrop?.classList.add("opacity-0", "pointer-events-none");
            mobileMenuToggle.setAttribute("aria-expanded", "false");
            mobileMenuToggle.focus();

            // Wait for the slide transition to finish, then hide it completely
            // (invisible also takes its links out of the tab order)
            setTimeout(() => {
                mobileMenu.classList.add("opacity-0", "pointer-events-none", "invisible");
            }, transitionDuration);
        };

        mobileMenuClose.addEventListener("click", closeMobileMenu);
        mobileMenuBackdrop?.addEventListener("click", closeMobileMenu);
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && mobileMenuToggle.getAttribute("aria-expanded") === "true") {
                closeMobileMenu();
            }
        });
    }

    // Accordion functionality
    const servicesHeading = document.getElementById("services-heading");
    const servicesSubheadings = document.getElementById("services-subheadings");

    if (servicesHeading && servicesSubheadings) {
        const servicesIcon = servicesHeading.querySelector("svg");

        servicesHeading.addEventListener('click', () => {
            servicesSubheadings.classList.toggle('hidden');
            servicesHeading.setAttribute('aria-expanded', String(!servicesSubheadings.classList.contains('hidden')));

            if (servicesIcon) {
                servicesIcon.style.transform = servicesSubheadings.classList.contains('hidden')
                    ? "rotate(0deg)"
                    : "rotate(180deg)";
            }
        });
    }
});

// Header scroll effect (no backdrop-filter on the header: it would trap the fixed mobile drawer)
function updateHeaderOnScroll() {
    const header = document.getElementById("site-header");
    if (!header || header.hasAttribute("data-solid")) return; // solid headers stay white
    const links = header.querySelectorAll(".nav-link");
    const scrolled = window.scrollY > 50;

    header.classList.toggle("is-scrolled", scrolled);
    header.classList.toggle("bg-white", scrolled);
    header.classList.toggle("shadow-md", scrolled);
    header.classList.toggle("bg-transparent", !scrolled);

    links.forEach(link => {
        link.classList.toggle("text-gray-900", scrolled);
        link.classList.toggle("text-white", !scrolled);
    });
}
window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
updateHeaderOnScroll(); // page may load already scrolled (refresh, anchor link)

// Services dropdown hover effect
const servicesMenu = document.querySelector("#site-header .group");
const servicesDropdown = servicesMenu && servicesMenu.querySelector("ul");

if (servicesDropdown) {
    servicesMenu.addEventListener("mouseenter", () => {
        servicesDropdown.classList.remove("hidden");
    });

    servicesMenu.addEventListener("mouseleave", () => {
        servicesDropdown.classList.add("hidden");
    });
}

// Contact Form Validation & Reset
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("contactForm");
    if (!form) return;

    form.addEventListener("submit", function (event) {
        event.preventDefault(); // Prevent default form submission
        
        let isValid = true;
        const formData = new FormData(form);

        // Validate required fields
        const requiredFields = [
            form.querySelector("input[name='first_name']"),
            form.querySelector("input[name='last_name']"),
            form.querySelector("input[name='email']"),
            form.querySelector("select[name='service']")
        ];

        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                field.classList.add("border-red-500");
                if (!field.nextElementSibling || !field.nextElementSibling.classList.contains("error-text")) {
                    const errorText = document.createElement("p");
                    errorText.textContent = "This field is required";
                    errorText.classList.add("error-text", "text-red-500", "text-sm", "mt-1");
                    field.parentNode.appendChild(errorText);
                }
            } else {
                field.classList.remove("border-red-500");
                if (field.nextElementSibling && field.nextElementSibling.classList.contains("error-text")) {
                    field.nextElementSibling.remove();
                }
            }
        });

        if (!isValid) return;

        // Submit form via fetch API
        fetch(form.action, {
            method: "POST",
            body: formData,
            headers: { "Accept": "application/json" }
        })
        .then(response => {
            if (response.ok) {
                form.reset();

                // Count the lead only once Formspree has accepted it
                if (typeof fbq === "function") fbq("track", "Lead");

                // Redirect to a clean URL (short pause so the pixel event can be sent)
                setTimeout(() => {
                    window.location.href = window.location.pathname + "?submitted=true";
                }, 300);
            } else {
                alert("Something went wrong. Please try again.");
            }
        })
        .catch(error => console.error("Error:", error));
    });

    // Handle the clean URL redirection
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has("submitted")) {
        alert("Thank you! Your message has been received.");
        window.history.replaceState({}, document.title, window.location.pathname);
    }
});

// Fade-in effect on scroll
const elements = document.querySelectorAll('.fade-on-scroll');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('opacity-100');
      } else {
        entry.target.classList.remove('opacity-100');
      }
    });
  }, { threshold: 0.5 });

  elements.forEach(element => observer.observe(element));

  // Lazy load background images
  document.addEventListener("DOMContentLoaded", () => {
    const lazyBackgrounds = document.querySelectorAll(".lazy-bg");

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const bg = el.getAttribute("data-bg");
          el.style.backgroundImage = `url(${bg})`;
          el.classList.add("bg-loaded");
          obs.unobserve(el);
        }
      });
    }, {
      rootMargin: "0px 0px 200px 0px"
    });

    lazyBackgrounds.forEach(el => observer.observe(el));
  });

// aos.js is loaded with `defer`, so it is only available once the document has parsed.
document.addEventListener("DOMContentLoaded", () => {
  if (!window.AOS) return; // CDN unavailable: content simply shows without animation
  AOS.init({
    duration: 800,
    offset: 100,
    once: true, // ensures animation happens only once per element
    disable: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  });
});
