document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    function updateSidebar() {
        if (sidebar.classList.contains("collapsed")) {
            sidebar.style.width = "65px"; // Sidebar stays slightly open
            document.querySelectorAll(".sidebar .text").forEach(el => {
                el.style.opacity = "0";
                el.style.width = "0";
            });
        } else {
            sidebar.style.width = "200px"; // Sidebar fully opens
            setTimeout(() => {
                document.querySelectorAll(".sidebar .text").forEach(el => {
                    el.style.opacity = "1";
                    el.style.width = "auto";
                });
            }, 200);
        }
    }

    menuToggle.addEventListener("click", function () {
        sidebar.classList.toggle("collapsed");
        localStorage.setItem("sidebarState", sidebar.classList.contains("collapsed") ? "collapsed" : "expanded");
        updateSidebar();
    });

    if (localStorage.getItem("sidebarState") === "collapsed") {
        sidebar.classList.add("collapsed");
    }

    updateSidebar();
});
