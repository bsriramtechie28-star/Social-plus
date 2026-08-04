from sqlalchemy.orm import Session

from .. import models


CATEGORY_IMAGE_MAP = {
    "laptop": "/generated/software-engineering-store/developer-laptop.png",
    "desktop": "/models/furniture-kit/Isometric/computerScreen_NE.png",
    "monitor": "/generated/software-engineering-store/developer-monitor.png",
    "desk": "/models/furniture-kit/Isometric/desk_NE.png",
    "chair": "/models/furniture-kit/Isometric/chairDesk_NE.png",
    "keyboard": "/generated/software-engineering-store/developer-keyboard-mouse.png",
    "mouse": "/generated/software-engineering-store/developer-keyboard-mouse.png",
    "dock": "/models/furniture-kit/Isometric/laptop_NE.png",
    "audio": "/models/furniture-kit/Isometric/speaker_NE.png",
    "camera": "/models/furniture-kit/Isometric/computerScreen_NE.png",
    "networking": "/models/furniture-kit/Isometric/computerScreen_NE.png",
    "workspace": "/models/furniture-kit/Isometric/books_NE.png",
    "storage": "/generated/software-engineering-store/developer-ssd.png",
    "lab": "/models/furniture-kit/Isometric/computerScreen_NE.png",
}

CATEGORY_GALLERY_MAP = {
    "laptop": [
        "/generated/software-engineering-store/developer-laptop.png",
        "/models/furniture-kit/Isometric/laptop_NE.png",
        "/models/furniture-kit/Isometric/laptop_NW.png",
        "/models/furniture-kit/Isometric/laptop_SE.png",
    ],
    "desktop": [
        "/models/furniture-kit/Isometric/computerScreen_NE.png",
        "/models/furniture-kit/Isometric/computerScreen_NW.png",
        "/models/furniture-kit/Isometric/computerScreen_SE.png",
        "/models/furniture-kit/Isometric/desk_NE.png",
    ],
    "monitor": [
        "/generated/software-engineering-store/developer-monitor.png",
        "/models/furniture-kit/Isometric/computerScreen_NE.png",
        "/models/furniture-kit/Isometric/computerScreen_NW.png",
        "/models/furniture-kit/Isometric/computerScreen_SE.png",
    ],
    "desk": [
        "/models/furniture-kit/Isometric/desk_NE.png",
        "/models/furniture-kit/Isometric/desk_NW.png",
        "/models/furniture-kit/Isometric/desk_SE.png",
        "/models/furniture-kit/Isometric/table_NE.png",
    ],
    "chair": [
        "/models/furniture-kit/Isometric/chairDesk_NE.png",
        "/models/furniture-kit/Isometric/chairModernCushion_NE.png",
        "/models/furniture-kit/Isometric/chair_NE.png",
        "/models/furniture-kit/Isometric/chairDesk_NW.png",
    ],
    "keyboard": [
        "/generated/software-engineering-store/developer-keyboard-mouse.png",
        "/models/furniture-kit/Isometric/computerKeyboard_NE.png",
        "/models/furniture-kit/Isometric/computerKeyboard_NW.png",
        "/models/furniture-kit/Isometric/computerKeyboard_SE.png",
    ],
    "mouse": [
        "/generated/software-engineering-store/developer-keyboard-mouse.png",
        "/models/furniture-kit/Isometric/computerMouse_NE.png",
        "/models/furniture-kit/Isometric/computerMouse_NW.png",
        "/models/furniture-kit/Isometric/computerMouse_SE.png",
    ],
    "dock": [
        "/models/furniture-kit/Isometric/laptop_NE.png",
        "/models/furniture-kit/Isometric/desk_NE.png",
        "/models/furniture-kit/Isometric/computerScreen_NE.png",
        "/generated/software-engineering-store/developer-keyboard-mouse.png",
    ],
    "audio": [
        "/models/furniture-kit/Isometric/speaker_NE.png",
        "/models/furniture-kit/Isometric/speaker_NW.png",
        "/models/furniture-kit/Isometric/speakerSmall_NE.png",
        "/models/furniture-kit/Isometric/speakerSmall_NW.png",
    ],
    "camera": [
        "/models/furniture-kit/Isometric/computerScreen_NE.png",
        "/models/furniture-kit/Isometric/laptop_NE.png",
        "/models/furniture-kit/Isometric/computerScreen_NW.png",
        "/generated/software-engineering-store/developer-monitor.png",
    ],
    "networking": [
        "/models/furniture-kit/Isometric/computerScreen_NE.png",
        "/models/furniture-kit/Isometric/desk_NE.png",
        "/generated/software-engineering-store/developer-ssd.png",
        "/generated/software-engineering-store/developer-keyboard-mouse.png",
    ],
    "workspace": [
        "/models/furniture-kit/Isometric/books_NE.png",
        "/models/furniture-kit/Isometric/bookcaseOpen_NE.png",
        "/models/furniture-kit/Isometric/bookcaseOpen_NW.png",
        "/models/furniture-kit/Isometric/desk_NE.png",
    ],
    "storage": [
        "/generated/software-engineering-store/developer-ssd.png",
        "/models/furniture-kit/Isometric/sideTableDrawers_NE.png",
        "/models/furniture-kit/Isometric/sideTableDrawers_NW.png",
        "/models/furniture-kit/Isometric/tableGlass_NE.png",
    ],
    "lab": [
        "/models/furniture-kit/Isometric/computerScreen_NE.png",
        "/models/furniture-kit/Isometric/desk_NE.png",
        "/generated/software-engineering-store/developer-ssd.png",
        "/models/furniture-kit/Isometric/books_NE.png",
    ],
}


def product_payload(
    slug: str,
    title: str,
    brand: str,
    category: str,
    description: str,
    price_cents: int,
    rating: str,
    featured: bool = False,
):
    return {
        "slug": slug,
        "title": title,
        "brand": brand,
        "category": category,
        "description": description,
        "price_cents": price_cents,
        "rating": rating,
        "image_url": CATEGORY_IMAGE_MAP.get(category, "/generated/software-engineering-store/developer-laptop.png"),
        "featured": featured,
    }


def build_product_media_payloads(product_slug: str, title: str, category: str):
    gallery = CATEGORY_GALLERY_MAP.get(category, [CATEGORY_IMAGE_MAP.get(category, "/generated/software-engineering-store/developer-laptop.png")])
    payloads = []

    for index, url in enumerate(gallery):
        payloads.append(
            {
                "product_slug": product_slug,
                "media_type": "image",
                "url": url,
                "thumbnail_url": url,
                "alt_text": f"{title} view {index + 1}",
                "position": index,
            }
        )

    return payloads


SE_BRAND_PRODUCTS = [
    # --- Laptops ---
    product_payload("system76-lemur-pro-14", "Lemur Pro 14", "System76", "laptop", "An ultra-light Linux-first laptop built for developers who live in the terminal. Ships with Pop!_OS and strong open-source firmware support.", 149900, "4.7", True),
    product_payload("framework-laptop-16", "Framework Laptop 16", "Framework", "laptop", "A larger modular developer machine with swappable GPU and port modules. Built for engineers who want upgrade paths, not landfill.", 169900, "4.8", True),

    # --- Keyboards ---
    product_payload("das-keyboard-6-professional", "Das Keyboard 6 Professional", "Das Keyboard", "keyboard", "A premium full-size mechanical keyboard with Cherry MX switches, N-key rollover, and a volume knob. Built for programmers who type for a living.", 18900, "4.7", True),
    product_payload("zsa-moonlander-mk1", "Moonlander MK1", "ZSA", "keyboard", "A split ergonomic keyboard that lets you set your wrists at a natural angle during long coding sessions. Fully programmable with QMK.", 36500, "4.8", True),
    product_payload("glorious-gmmk-pro", "GMMK Pro 75%", "Glorious", "keyboard", "A gasket-mounted modular keyboard loved by developers who want a premium typing feel with hotswappable switches.", 16900, "4.6"),
    product_payload("nuphy-air75-v2", "Air75 V2 Wireless", "Nuphy", "keyboard", "A slim low-profile wireless mechanical keyboard popular with developers who switch between a MacBook and a desktop.", 11900, "4.5"),
    product_payload("dygma-raise-2", "Raise 2 Split Keyboard", "Dygma", "keyboard", "A high-end split keyboard with per-key RGB, wireless freedom, and layers designed for IDE shortcuts and Vim users.", 42900, "4.7"),

    # --- Monitors ---
    product_payload("asus-proart-pa279crv-4k", "ProArt PA279CRV 4K Monitor", "ASUS", "monitor", "A color-calibrated 27-inch 4K IPS monitor for developers who also do UI design, frontend QA, or content creation.", 59900, "4.7"),

    # --- Chairs ---
    product_payload("secretlab-titan-evo-2025", "Titan Evo 2025", "Secretlab", "chair", "A widely used developer and gamer chair with adjustable lumbar support and a cold-cure foam seat for all-day sessions.", 54900, "4.7", True),

    # --- Audio ---
    product_payload("blue-yeti-x-usb-mic", "Yeti X USB Microphone", "Blue", "audio", "A popular four-capsule USB condenser mic for developers streaming coding sessions, recording tutorials, or joining standup calls.", 16900, "4.6"),
    product_payload("bose-quietcomfort-ultra-45", "QuietComfort Ultra Headphones", "Bose", "audio", "Industry-leading noise cancellation for engineers who need to block out open-office chaos and stay in flow state.", 37900, "4.8", True),

    # --- Lab / Microcontrollers ---
    product_payload("arduino-uno-r4-wifi", "Uno R4 WiFi", "Arduino", "lab", "A beginner-friendly microcontroller board with onboard WiFi for IoT prototypes, hardware hacking, and embedded systems learning.", 2900, "4.6"),
    product_payload("espressif-esp32-devkit", "ESP32 DevKit V1", "Espressif", "lab", "A dual-core WiFi+Bluetooth microcontroller used heavily in IoT projects, MQTT dashboards, and sensor network prototyping.", 1200, "4.5"),

    # --- Workspace ---
    product_payload("elgato-stream-deck-mk2", "Stream Deck MK2", "Elgato", "workspace", "A 15-key LCD macro pad that developers use to trigger build commands, switch Git branches, mute Slack, and automate repetitive IDE tasks.", 14900, "4.7", True),
    product_payload("ergotron-lx-monitor-arm", "LX Monitor Arm", "Ergotron", "workspace", "A smooth gas-spring monitor arm that frees up desk space, reduces neck strain, and lets you switch between sitting and standing in seconds.", 16900, "4.8"),

    # --- Docks ---
    product_payload("owc-thunderbolt-4-hub", "Thunderbolt 4 Hub", "OWC", "dock", "A Mac-compatible Thunderbolt 4 hub with four full-bandwidth TB4 ports. Built for Apple Silicon developers running external storage, displays, and peripherals.", 19900, "4.6"),

    # --- Camera ---
    product_payload("insta360-link2-webcam", "Link 2 AI Tracking Webcam", "Insta360", "camera", "A 4K AI-powered webcam with auto-tracking and gesture controls. Used by developers who record YouTube walkthroughs or present at remote conferences.", 22900, "4.6"),
]

DEFAULT_PRODUCTS = [
    product_payload("lenovo-thinkpad-e14-gen5", "ThinkPad E14 Gen 5", "Lenovo", "laptop", "A dependable coding laptop with a comfortable keyboard, strong Linux support, and enough power for local development stacks.", 94900, "4.8", True),
    product_payload("lenovo-thinkpad-x1-carbon-gen12", "ThinkPad X1 Carbon Gen 12", "Lenovo", "laptop", "A lighter premium developer laptop for travel-heavy engineers who still want strong battery life and fast builds.", 174900, "4.8", True),
    product_payload("macbook-air-m3-13", "MacBook Air M3 13", "Apple", "laptop", "Portable, quiet, and excellent for frontend, mobile, and general full-stack work on the go.", 119900, "4.9", True),
    product_payload("macbook-pro-14-m3", "MacBook Pro 14 M3", "Apple", "laptop", "A stronger Apple setup for mobile development, video workflows, and heavier local containers.", 199900, "4.9", True),
    product_payload("dell-xps-15-dev", "XPS 15 Developer Setup", "Dell", "laptop", "A larger-screen laptop for heavy IDE use, Docker work, browser testing, and multi-window workflows.", 164900, "4.7", True),
    product_payload("dell-inspiron-16-plus", "Inspiron 16 Plus", "Dell", "laptop", "A roomy Windows laptop for students who want more screen space without jumping to workstation pricing.", 129900, "4.6"),
    product_payload("hp-pavilion-plus-14", "Pavilion Plus 14", "HP", "laptop", "A balanced everyday machine for coding classes, side projects, and portable note-taking.", 99900, "4.5"),
    product_payload("hp-spectre-x360-14", "Spectre x360 14", "HP", "laptop", "A polished premium ultrabook for engineers who want flexibility, portability, and a bright display.", 159900, "4.6"),
    product_payload("asus-zenbook-14-oled", "Zenbook 14 OLED", "ASUS", "laptop", "A sharp OLED laptop that works well for coding, design previews, and long reading sessions.", 109900, "4.6"),
    product_payload("acer-swift-go-14", "Swift Go 14", "Acer", "laptop", "A cost-aware developer laptop that still handles browser stacks, APIs, and class projects comfortably.", 89900, "4.4"),
    product_payload("razer-blade-14-creator", "Blade 14 Creator", "Razer", "laptop", "A premium compact laptop for engineers who also care about graphics, game engines, or heavy rendering.", 219900, "4.6"),
    product_payload("framework-laptop-13", "Framework Laptop 13", "Framework", "laptop", "A repairable modular laptop for builders who care about long-term ownership and upgrade paths.", 139900, "4.8"),
    product_payload("custom-dev-mini-pc", "Developer Mini PC", "Social Plus", "desktop", "Compact desktop build for coding, self-hosted tools, test databases, and home lab workflows.", 79900, "4.6"),
    product_payload("apple-mac-mini-m2-pro", "Mac mini M2 Pro", "Apple", "desktop", "A dense desktop option for Xcode, backend development, and quiet office setups.", 129900, "4.8"),
    product_payload("beelink-ser7-mini-pc", "SER7 Dev Mini PC", "Beelink", "desktop", "A small Ryzen-based desktop for VS Code, Docker, and light virtualization at a lower budget.", 68900, "4.5"),
    product_payload("minisforum-um790-pro", "UM790 Pro Developer Box", "Minisforum", "desktop", "A compact box for backend work, local databases, and multi-service testing without taking over your desk.", 74900, "4.5"),
    product_payload("ultrawide-monitor-34", "34 inch Ultrawide Monitor", "ViewSonic", "monitor", "Keep code, docs, logs, and browser tools visible together without constant window juggling.", 42900, "4.7", True),
    product_payload("ips-monitor-27", "27 inch IPS Monitor", "LG", "monitor", "A clean second-screen upgrade for coding, pair programming, and UI polish checks.", 21900, "4.6"),
    product_payload("samsung-dual-qhd-curved", "Dual-QHD Curved Monitor", "Samsung", "monitor", "A wide premium display for engineers who live in terminals, dashboards, and split panes all day.", 79900, "4.7"),
    product_payload("benq-pd2705u-4k", "PD2705U 27 4K Monitor", "BenQ", "monitor", "A sharp 4K panel for frontend work, visual QA, and design-sensitive product teams.", 54900, "4.7"),
    product_payload("dell-vertical-companion-24", "24 inch Vertical Companion Monitor", "Dell", "monitor", "A side monitor for docs, logs, Slack, and long-form reading beside your main screen.", 17900, "4.5"),
    product_payload("keychron-k8-pro", "Mechanical Keyboard", "Keychron", "keyboard", "Comfortable typing for long coding sessions, documentation, and chat-heavy engineering work.", 10900, "4.8"),
    product_payload("logitech-mx-mechanical-mini", "MX Mechanical Mini", "Logitech", "keyboard", "A low-profile wireless keyboard for people who move between desk work, meetings, and travel.", 14900, "4.6"),
    product_payload("steelseries-apex-pro-tkl", "Apex Pro TKL", "SteelSeries", "keyboard", "A fast premium keyboard with adjustable feel that suits long hours and precise input.", 18900, "4.5"),
    product_payload("razer-huntsman-mini", "Huntsman Mini", "Razer", "keyboard", "A compact mechanical option for smaller desks and minimalist coding setups.", 11900, "4.4"),
    product_payload("logitech-lift-ergonomic", "Ergonomic Mouse", "Logitech", "mouse", "A more comfortable mouse for debugging marathons, design reviews, and spreadsheet work.", 7900, "4.5"),
    product_payload("logitech-mx-master-3s", "MX Master 3S", "Logitech", "mouse", "A premium productivity mouse with strong scrolling, shortcuts, and multi-device support.", 9990, "4.8"),
    product_payload("razer-basilisk-v3", "Basilisk V3", "Razer", "mouse", "A precise wired mouse for coders who want speed, macro options, and firm control.", 6990, "4.5"),
    product_payload("razer-pro-click-mini", "Pro Click Mini", "Razer", "mouse", "A portable quiet mouse for commuting engineers and hybrid work desks.", 8490, "4.4"),
    product_payload("anker-usbc-dock", "USB-C Docking Station", "Anker", "dock", "Connect monitor, keyboard, ethernet, and storage with a single cable at your desk.", 13900, "4.4"),
    product_payload("caldigit-ts4", "TS4 Thunderbolt Dock", "CalDigit", "dock", "A premium expansion hub for laptop-first engineers with complex multi-device desks.", 37900, "4.8"),
    product_payload("dell-wd22tb4", "WD22TB4 Dock", "Dell", "dock", "A strong enterprise-style dock for office desks, charging, and display expansion.", 28900, "4.5"),
    product_payload("samsung-t7-shield-2tb", "Portable SSD 2TB", "Samsung", "storage", "Fast storage for backups, project archives, datasets, and deployable assets.", 17900, "4.8"),
    product_payload("samsung-t9-4tb", "T9 Portable SSD 4TB", "Samsung", "storage", "A larger fast external drive for media-heavy work, AI datasets, and VM images.", 32900, "4.8"),
    product_payload("wd-black-sn850x-2tb", "SN850X NVMe 2TB", "WD_BLACK", "storage", "A fast internal SSD upgrade for developers running multiple local tools and containers.", 16900, "4.7"),
    product_payload("crucial-x9-pro-2tb", "X9 Pro Portable SSD", "Crucial", "storage", "A budget-friendlier external SSD for backups, demos, and offline project kits.", 14900, "4.6"),
    product_payload("sony-wh1000xm5", "Noise-Canceling Headphones", "Sony", "audio", "Useful for focus, calls, recorded lessons, and blocking out noisy workspaces.", 29900, "4.7"),
    product_payload("audio-technica-at2020usb", "USB Developer Microphone", "Audio-Technica", "audio", "Clearer sound for standups, interviews, streaming demos, and recording tutorials.", 12900, "4.5"),
    product_payload("presonus-eris-35", "Studio Monitor Speakers", "PreSonus", "audio", "Compact desktop speakers for video lessons, editing, and cleaner background audio.", 11900, "4.5"),
    product_payload("jabra-evolve2-65", "Evolve2 65 Headset", "Jabra", "audio", "A remote-work headset built for calls, focus, and team-heavy engineering roles.", 23900, "4.6"),
    product_payload("logitech-brio-1080p", "1080p Webcam", "Logitech", "camera", "A cleaner remote-work upgrade for interviews, pair programming, and client meetings.", 8900, "4.4"),
    product_payload("elgato-facecam-4k", "Facecam 4K", "Elgato", "camera", "A sharper webcam for creators, teachers, and engineers recording polished walkthroughs.", 19900, "4.6"),
    product_payload("logitech-c920s", "C920s HD Pro Webcam", "Logitech", "camera", "A reliable affordable webcam for classes, standups, and everyday remote collaboration.", 6990, "4.5"),
    product_payload("flexispot-standing-desk", "Standing Desk", "FlexiSpot", "desk", "A better workstation base for long software sessions and healthier posture.", 35900, "4.6"),
    product_payload("fully-jarvis-bamboo", "Jarvis Bamboo Desk", "Fully", "desk", "A warmer premium desk setup for engineers building a durable full-time workspace.", 59900, "4.7"),
    product_payload("branch-ergonomic-chair", "Ergonomic Chair", "Branch", "chair", "Back support matters when your workday is code, meetings, reviews, and more code.", 32900, "4.6"),
    product_payload("herman-miller-aeron", "Aeron Remastered", "Herman Miller", "chair", "A premium long-session chair for people spending serious hours in front of the editor.", 149900, "4.8"),
    product_payload("moleskine-dev-notebook-pack", "Developer Notebook Pack", "Moleskine", "workspace", "Quick note-taking for architecture sketches, debugging plans, and interview prep.", 2900, "4.5"),
    product_payload("ugreen-cable-management-kit", "Cable Management Kit", "UGREEN", "workspace", "Simple accessories that make a desk look cleaner and keep docks, chargers, and cables under control.", 3500, "4.4"),
    product_payload("raspberry-pi-lab-kit", "Raspberry Pi Lab Kit", "Raspberry Pi", "lab", "Great for networking, Linux practice, edge experiments, and small automation projects.", 14900, "4.7"),
    product_payload("intel-nuc-home-lab", "Intel NUC Home Lab", "Intel", "lab", "A small always-on box for test servers, containers, VPN labs, and infrastructure learning.", 45900, "4.6"),
    product_payload("tplink-home-lab-switch", "Home Lab Switch", "TP-Link", "networking", "A practical step for learners moving into infrastructure, self-hosting, and systems work.", 6900, "4.4"),
    product_payload("ubiquiti-dream-router", "Dream Router", "Ubiquiti", "networking", "A cleaner prosumer networking upgrade for self-hosting, lab segmentation, and better monitoring.", 19900, "4.7"),
] + SE_BRAND_PRODUCTS

LEGACY_PRODUCT_SLUGS = {
    "mechanical-keyboard-dev",
    "ergonomic-mouse-dev",
    "usb-c-docking-station",
    "portable-ssd-2tb",
    "noise-cancel-headphones",
    "usb-microphone-stream",
    "webcam-1080p-pro",
    "standing-desk-setup",
    "ergonomic-chair-pro",
    "developer-notebook-pack",
    "networking-home-lab-switch",
}

DEFAULT_PRODUCT_MEDIA = [
    media_payload
    for product in DEFAULT_PRODUCTS
    for media_payload in build_product_media_payloads(product["slug"], product["title"], product["category"])
]


def ensure_default_products(db: Session) -> None:
    if LEGACY_PRODUCT_SLUGS:
        (
            db.query(models.Product)
            .filter(models.Product.slug.in_(LEGACY_PRODUCT_SLUGS))
            .delete(synchronize_session=False)
        )

    for payload in DEFAULT_PRODUCTS:
        existing = db.query(models.Product).filter(models.Product.slug == payload["slug"]).first()
        if existing:
            changed = False
            for key, value in payload.items():
                if getattr(existing, key) != value:
                    setattr(existing, key, value)
                    changed = True
            if changed:
                db.add(existing)
            continue

        db.add(models.Product(**payload))

    db.flush()

    default_slugs = {payload["slug"] for payload in DEFAULT_PRODUCTS}
    products_by_slug = {
        product.slug: product
        for product in db.query(models.Product).filter(models.Product.slug.in_(default_slugs)).all()
    }

    for slug in default_slugs:
        product = products_by_slug.get(slug)
        if not product:
            continue

        db.query(models.ProductMedia).filter(
            models.ProductMedia.product_id == product.id,
            models.ProductMedia.media_type != "video",
        ).delete(synchronize_session=False)
        media_payloads = [item for item in DEFAULT_PRODUCT_MEDIA if item["product_slug"] == slug]

        for media_payload in media_payloads:
            db.add(
                models.ProductMedia(
                    product_id=product.id,
                    media_type=media_payload["media_type"],
                    url=media_payload["url"],
                    thumbnail_url=media_payload["thumbnail_url"],
                    alt_text=media_payload["alt_text"],
                    position=media_payload["position"],
                )
            )

    db.commit()
