/* ==========================================================
   LUXEBAGS — MOBILE NAVBAR TOGGLE
   Handles the hamburger menu open/close, the backdrop, and
   tap-to-expand behaviour for the "Shop" mega menu on mobile.
============================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const menuToggle = document.getElementById("menuToggle");
    const mobileDrawer = document.getElementById("mobileDrawer");
    const mobileBackdrop = document.getElementById("mobileBackdrop");

    if (!menuToggle || !mobileDrawer) return;

    function openMenu() {

        mobileDrawer.classList.add("active");
        menuToggle.classList.add("active");
        menuToggle.setAttribute("aria-expanded", "true");

        if (mobileBackdrop) {
            mobileBackdrop.classList.add("active");
        }

        document.body.style.overflow = "hidden";

    }

    function closeMenu() {

        mobileDrawer.classList.remove("active");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");

        if (mobileBackdrop) {
            mobileBackdrop.classList.remove("active");
        }

        document.body.style.overflow = "";

        // Also collapse any open mega-menu inside the drawer.
        document.querySelectorAll(".mega-menu.mobile-open").forEach(item => {
            item.classList.remove("mobile-open");
        });

    }

    menuToggle.addEventListener("click", () => {

        if (mobileDrawer.classList.contains("active")) {

            closeMenu();

        } else {

            openMenu();

        }

    });

    if (mobileBackdrop) {

        mobileBackdrop.addEventListener("click", closeMenu);

    }

    // Tap-to-expand for the "Shop" mega menu on mobile —
    // tapping the caret expands the submenu instead of
    // navigating straight to /shop.
    document.querySelectorAll("[data-mega-toggle]").forEach(caret => {

        caret.addEventListener("click", (e) => {

            e.preventDefault();
            e.stopPropagation();

            const parentItem = caret.closest(".mega-menu");

            if (parentItem) {

                parentItem.classList.toggle("mobile-open");

            }

        });

    });

    // Close the drawer automatically if the viewport is
    // resized/rotated past the mobile breakpoint.
    window.addEventListener("resize", () => {

        if (window.innerWidth > 768 && mobileDrawer.classList.contains("active")) {

            closeMenu();

        }

    });

});