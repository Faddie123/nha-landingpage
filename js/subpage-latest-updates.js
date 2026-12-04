(() => {
  const topbar = document.querySelector(".topbar");
  const header = document.querySelector("header.header");

  if (!topbar || !header) {
    console.error("Could not replace the subpage header: expected topbar and header elements.");
    return;
  }

  const ticker = document.createElement("section");
  ticker.className = "news-ticker subpage-news-ticker";
  ticker.setAttribute("aria-label", "NHA news and updates");
  ticker.innerHTML = `
    <div class="news-ticker-label">
      <i class="fa-regular fa-newspaper" aria-hidden="true"></i>
      <span>Latest Updates</span>
    </div>
    <div class="news-ticker-marquee">
      <div class="news-ticker-track">
        <div class="news-ticker-group">
          <a class="news-ticker-item" href="../pages/projects.html"><span class="news-ticker-tag">Projects</span> Explore NHA road development projects <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
          <a class="news-ticker-item" href="../pages/tender-types.html"><span class="news-ticker-tag">Tenders</span> Visit the Active Tenders section <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
          <a class="news-ticker-item" href="../pages/road-safety.html"><span class="news-ticker-tag">Road safety</span> Browse road safety information <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
        </div>
        <div class="news-ticker-group" aria-hidden="true">
          <span class="news-ticker-item"><span class="news-ticker-tag">Projects</span> Explore NHA road development projects <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
          <span class="news-ticker-item"><span class="news-ticker-tag">Tenders</span> Visit the Active Tenders section <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
          <span class="news-ticker-item"><span class="news-ticker-tag">Road safety</span> Browse road safety information <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
        </div>
      </div>
    </div>
    <span class="news-ticker-note">Preview links, not official announcements</span>
  `;

  topbar.before(ticker);
  topbar.remove();
})();
