const projects = window.nhaRegionalProjects;
const countNode = document.querySelector('[data-project-count]');
const projectGrid = document.querySelector('[data-project-grid]');
const emptyNode = document.querySelector('[data-project-empty]');
const dashboardTotalNode = document.querySelector('[data-dashboard-total]');
const dashboardTotalNoteNode = document.querySelector('[data-dashboard-total-note]');
const dashboardRegionCountNode = document.querySelector('[data-dashboard-region-count]');
const dashboardRegionTotalNode = document.querySelector('[data-dashboard-region-total]');
const dashboardRegionList = document.querySelector('[data-dashboard-regions]');
const dashboardSidebarRegionList = document.querySelector('[data-dashboard-sidebar-regions]');
const dashboardResetButton = document.querySelector('[data-sidebar-reset]');
const dashboardSidebarTotalNode = document.querySelector('[data-sidebar-total]');
const projectDashboard = document.querySelector('#project-dashboard');
const projectRegister = document.querySelector('#regional-project-register');
const projectProgramArea = document.querySelector('#project-program-area');
const projectProgramCards = [...document.querySelectorAll('.project-program-card')];
const portalOverviewButton = document.querySelector('[data-portal-overview]');
const portalProgramButtons = [...document.querySelectorAll('[data-portal-program]')];
const portalAllProjectsButtons = [...document.querySelectorAll('[data-sidebar-all-projects]')];
const programSubmenuEntries = [...document.querySelectorAll('.project-portal-program-entry')];

if (!Array.isArray(projects)) {
  throw new Error('Regional project data could not be loaded.');
}

if (projects.some((project) => !Array.isArray(project.details) || project.details.length === 0)) {
  throw new Error('Some NHA project details could not be loaded.');
}

if (
  !countNode ||
  !projectGrid ||
  !emptyNode ||
  !dashboardTotalNode ||
  !dashboardTotalNoteNode ||
  !dashboardRegionCountNode ||
  !dashboardRegionTotalNode ||
  !dashboardRegionList ||
  !dashboardSidebarRegionList ||
  !dashboardResetButton ||
  !dashboardSidebarTotalNode ||
  !projectDashboard ||
  !projectRegister ||
  !projectProgramArea ||
  projectProgramCards.length === 0 ||
  !portalOverviewButton ||
  portalProgramButtons.length === 0 ||
  portalAllProjectsButtons.length === 0 ||
  programSubmenuEntries.length === 0 ||
  programSubmenuEntries.some((entry) =>
    !entry.querySelector('[data-program-submenu-toggle]') ||
    !entry.querySelector('.project-portal-program-submenu')
  )
) {
  throw new Error('The regional project directory is missing required page elements.');
}

const regions = [...new Set([...projects.map((project) => project.region), 'AJK'])]
  .sort((first, second) => first.localeCompare(second));
let selectedRegion = '';
let activeView = 'overview';
let selectedProgramId = '';

function renderProjectDashboard(matchingProjects, regionalProjects) {
  const listedRegions = [...new Set(matchingProjects.map((project) => project.region))];
  const preferredRegionOrder = ['Balochistan', 'Sindh', 'KP', 'Punjab', 'AJK', 'GB'];
  const dashboardRegions = [
    ...preferredRegionOrder.filter((region) => regions.includes(region)),
    ...regions.filter((region) => !preferredRegionOrder.includes(region))
  ];
  dashboardTotalNode.textContent = String(matchingProjects.length);
  dashboardTotalNoteNode.textContent = selectedRegion
    ? `of ${projects.length} total records`
    : 'Across NHA regional registers';
  dashboardRegionCountNode.textContent = String(listedRegions.length);
  dashboardRegionTotalNode.textContent = `${dashboardRegions.length} regions`;
  dashboardSidebarTotalNode.textContent = String(projects.length);

  if (!dashboardRegionList.children.length) {
    dashboardRegions.forEach((region) => {
      const button = document.createElement('button');
      button.className = 'project-dashboard-region';
      button.type = 'button';
      button.dataset.dashboardRegion = region;
      button.setAttribute('aria-pressed', 'false');

      const top = document.createElement('span');
      top.className = 'project-dashboard-region-top';
      const name = document.createElement('strong');
      name.textContent = region;
      const count = document.createElement('span');
      top.append(name, count);

      const track = document.createElement('span');
      track.className = 'project-dashboard-region-track';
      track.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('span');
      fill.className = 'project-dashboard-region-fill';
      track.append(fill);
      button.append(top, track);
      dashboardRegionList.append(button);
    });
  }
  if (!dashboardSidebarRegionList.children.length) {
    dashboardRegions.forEach((region) => {
      const button = document.createElement('button');
      button.className = 'project-portal-region-link';
      button.type = 'button';
      button.dataset.sidebarRegion = region;
      button.setAttribute('aria-pressed', 'false');

      const name = document.createElement('span');
      name.textContent = region;
      const count = document.createElement('span');
      button.append(name, count);
      dashboardSidebarRegionList.append(button);
    });
  }

  const regionCounts = new Map(dashboardRegions.map((region) => [
    region,
    regionalProjects.filter((project) => project.region === region).length
  ]));
  const maxRegionCount = Math.max(1, ...regionCounts.values());
  dashboardRegionList.querySelectorAll('[data-dashboard-region]').forEach((button) => {
    const region = button.dataset.dashboardRegion;
    const projectCount = regionCounts.get(region) || 0;
    const count = button.querySelector('.project-dashboard-region-top span');
    const fill = button.querySelector('.project-dashboard-region-fill');
    count.textContent = projectCount
      ? `${projectCount} ${projectCount === 1 ? 'project' : 'projects'}`
      : 'No records';
    fill.style.width = projectCount ? `${(projectCount / maxRegionCount) * 100}%` : '0%';
    button.setAttribute(
      'aria-label',
      projectCount
        ? `Show ${projectCount} ${region} projects`
        : `Show ${region} projects; no records currently match`
    );
  });
  dashboardSidebarRegionList.querySelectorAll('[data-sidebar-region]').forEach((button) => {
    const region = button.dataset.sidebarRegion;
    const projectCount = regionCounts.get(region) || 0;
    button.querySelector('span:last-child').textContent = String(projectCount);
    button.setAttribute(
      'aria-label',
      projectCount
        ? `Show ${region} projects (${projectCount})`
        : `Show ${region} projects; none currently match`
    );
    button.setAttribute('aria-pressed', String(activeView === 'region' && selectedRegion === region));
  });
}

function createProjectDetails(project) {
  const disclosure = document.createElement('details');
  disclosure.className = 'regional-project-details';

  const summary = document.createElement('summary');
  summary.textContent = 'Project detail';

  const sourceCaption = document.createElement('p');
  sourceCaption.className = 'regional-project-source-caption';
  sourceCaption.textContent = 'Project record details published by NHA.';

  const fields = document.createElement('dl');
  fields.className = 'regional-project-detail-grid';
  const statusField = project.details.find((field) => /\bstatus\b/i.test(field.label));
  project.details
    .filter((field) => !/^(project type|physical progress|financial progress)$/i.test(field.label))
    .forEach((field) => {
      const item = document.createElement('div');
      item.className = 'regional-project-field';

      const term = document.createElement('dt');
      term.textContent = field.label;

      const description = document.createElement('dd');
      description.textContent = field.value;
      item.append(term, description);
      fields.append(item);
    });

  if (!statusField) {
    const status = document.createElement('div');
    status.className = 'regional-project-field';

    const term = document.createElement('dt');
    term.textContent = 'Current status';

    const description = document.createElement('dd');
    description.textContent = 'Not reported by NHA';
    status.append(term, description);
    fields.append(status);
  }

  const note = document.createElement('p');
  note.className = 'regional-project-status-note';
  note.textContent = statusField
    ? 'Status is shown as reported in the NHA record.'
    : 'NHA does not provide a separate completion status for this record. A listed completion date is not confirmation that the work is complete.';

  disclosure.append(summary, sourceCaption, fields, note);
  return disclosure;
}

function createProjectCard(project) {
  const card = document.createElement('article');
  card.className = 'regional-project-card';

  const meta = document.createElement('div');
  meta.className = 'regional-project-meta';

  const region = document.createElement('span');
  region.className = 'regional-project-region';
  region.textContent = project.region;

  const number = document.createElement('span');
  number.className = 'regional-project-number';
  number.textContent = `Project ${project.number}`;
  meta.append(region, number);

  const title = document.createElement('h3');
  title.textContent = project.title;

  const type = document.createElement('p');
  type.className = 'regional-project-type';
  type.textContent = `Project type: ${project.projectType}`;

  const projectDetails = createProjectDetails(project);

  card.append(meta, title, type, projectDetails);
  return card;
}

function renderProjects() {
  const regionalProjects = projects;
  const matchingProjects = selectedRegion
    ? projects.filter((project) => project.region === selectedRegion)
    : projects;

  renderProjectDashboard(matchingProjects, regionalProjects);
  renderPortalView();
  dashboardRegionList.querySelectorAll('[data-dashboard-region]').forEach((button) => {
    button.setAttribute(
      'aria-pressed',
      String(activeView === 'region' && button.dataset.dashboardRegion === selectedRegion)
    );
  });
  dashboardSidebarRegionList.querySelectorAll('[data-sidebar-region]').forEach((button) => {
    button.setAttribute(
      'aria-pressed',
      String(activeView === 'region' && button.dataset.sidebarRegion === selectedRegion)
    );
  });
  const cards = document.createDocumentFragment();
  matchingProjects.forEach((project) => cards.append(createProjectCard(project)));
  projectGrid.replaceChildren(cards);

  countNode.textContent = `Showing ${matchingProjects.length} of ${projects.length} projects`;
  emptyNode.hidden = matchingProjects.length > 0;
  if (matchingProjects.length === 0) {
    emptyNode.textContent = selectedRegion === 'AJK'
      ? 'The official NHA AJK register currently lists no project data.'
      : 'No projects match these filters.';
  }
}

function renderPortalView() {
  projectRegister.hidden = activeView !== 'region' && activeView !== 'all-projects';
  projectProgramArea.hidden = activeView !== 'program';
  projectProgramCards.forEach((card) => {
    card.hidden = activeView !== 'program' || card.id !== selectedProgramId;
  });

  portalOverviewButton.setAttribute('aria-pressed', String(activeView === 'overview'));
  dashboardResetButton.setAttribute('aria-pressed', String(activeView === 'overview'));
  portalAllProjectsButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(activeView === 'all-projects'));
  });
  portalProgramButtons.forEach((button) => {
    button.setAttribute(
      'aria-pressed',
      String(activeView === 'program' && button.dataset.portalProgram === selectedProgramId)
    );
  });
}

function scrollToPortalElement(element) {
  const scrollMargin = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  const targetTop = element.getBoundingClientRect().top + window.scrollY - scrollMargin;
  window.scrollTo({ top: targetTop, behavior: 'instant' });
}

function scrollToProjectResults() {
  scrollToPortalElement(countNode);
}

function closePortalDropdown(button) {
  const dropdown = button.closest('.project-portal-nav-dropdown');
  if (dropdown) dropdown.open = false;
}

function setProgramSubmenuOpen(entry, open) {
  const toggle = entry.querySelector('[data-program-submenu-toggle]');
  entry.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
}

const programSubmenuHoverEnabled = window.matchMedia('(hover: hover) and (min-width: 601px)');
programSubmenuEntries.forEach((entry) => {
  const toggle = entry.querySelector('[data-program-submenu-toggle]');
  entry.addEventListener('pointerenter', () => {
    if (programSubmenuHoverEnabled.matches) setProgramSubmenuOpen(entry, true);
  });
  entry.addEventListener('pointerleave', () => {
    if (programSubmenuHoverEnabled.matches && !entry.contains(document.activeElement)) {
      setProgramSubmenuOpen(entry, false);
    }
  });
  entry.addEventListener('focusin', () => {
    if (programSubmenuHoverEnabled.matches) setProgramSubmenuOpen(entry, true);
  });
  entry.addEventListener('focusout', (event) => {
    if (
      programSubmenuHoverEnabled.matches &&
      !entry.contains(event.relatedTarget) &&
      !entry.matches(':hover')
    ) {
      setProgramSubmenuOpen(entry, false);
    }
  });
  toggle.addEventListener('click', () => {
    setProgramSubmenuOpen(entry, toggle.getAttribute('aria-expanded') !== 'true');
  });
});

portalOverviewButton.addEventListener('click', () => {
  selectedRegion = '';
  selectedProgramId = '';
  activeView = 'overview';
  renderProjects();
  scrollToPortalElement(projectDashboard);
});
portalProgramButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const programId = button.dataset.portalProgram;
    const programCard = document.getElementById(programId);
    if (!programCard || !projectProgramArea.contains(programCard)) {
      throw new Error(`Unknown project program "${programId}".`);
    }

    const programSubmenuEntry = button.closest('.project-portal-program-entry');
    if (programSubmenuEntry) setProgramSubmenuOpen(programSubmenuEntry, false);
    closePortalDropdown(button);
    selectedRegion = '';
    selectedProgramId = programId;
    activeView = 'program';
    renderProjects();
    scrollToPortalElement(programCard);
  });
});
portalAllProjectsButtons.forEach((button) => {
  button.addEventListener('click', () => {
    selectedRegion = '';
    selectedProgramId = '';
    activeView = 'all-projects';
    renderProjects();
    scrollToProjectResults();
  });
});
dashboardRegionList.addEventListener('click', (event) => {
  const button = event.target instanceof Element
    ? event.target.closest('[data-dashboard-region]')
    : null;
  if (!button) return;

  selectedRegion = button.dataset.dashboardRegion;
  selectedProgramId = '';
  activeView = 'region';
  renderProjects();
  scrollToProjectResults();
});
dashboardSidebarRegionList.addEventListener('click', (event) => {
  const button = event.target instanceof Element
    ? event.target.closest('[data-sidebar-region]')
    : null;
  if (!button) return;

  closePortalDropdown(button);
  selectedRegion = button.dataset.sidebarRegion;
  selectedProgramId = '';
  activeView = 'region';
  renderProjects();
  scrollToProjectResults();
});
dashboardResetButton.addEventListener('click', () => {
  closePortalDropdown(dashboardResetButton);
  selectedRegion = '';
  selectedProgramId = '';
  activeView = 'overview';
  renderProjects();
  scrollToPortalElement(projectDashboard);
});
document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;

  document.querySelectorAll('.project-portal-nav-dropdown[open]').forEach((dropdown) => {
    if (!dropdown.contains(event.target)) dropdown.open = false;
  });
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const dropdown = document.querySelector('.project-portal-nav-dropdown[open]');
  if (!dropdown) return;

  dropdown.open = false;
  dropdown.querySelector('summary').focus();
});
renderProjects();
