const navigation = document.querySelector('#primary-navigation');
const menuButton = document.querySelector('.menu-btn');
const headerInner = navigation?.closest('.header-inner');
const homeLink = document.querySelector('.header .logo');
const searchControl = headerInner?.querySelector('site-search-button');
const pageTitle = document.querySelector('main h1')?.textContent.trim()
  || navigation?.querySelector('a[aria-current="page"]')?.textContent.trim()
  || document.title.split('|')[0].trim();

if (headerInner && menuButton && searchControl) {
  const headerTools = document.createElement('div');
  headerTools.className = 'header-tools';
  headerTools.append(searchControl);

  if (homeLink && pageTitle && !document.body.classList.contains('home-page')) {
    const breadcrumb = document.createElement('nav');
    breadcrumb.className = 'header-breadcrumb';
    breadcrumb.setAttribute('aria-label', 'Breadcrumb');

    const homeCrumb = document.createElement('a');
    homeCrumb.className = 'header-breadcrumb-home';
    homeCrumb.href = homeLink.href;
    homeCrumb.textContent = 'Home';

    const separator = document.createElement('span');
    separator.className = 'header-breadcrumb-separator';
    separator.setAttribute('aria-hidden', 'true');
    separator.textContent = '›';

    const currentCrumb = document.createElement('span');
    currentCrumb.className = 'header-breadcrumb-current';
    currentCrumb.setAttribute('aria-current', 'page');
    currentCrumb.textContent = pageTitle;

    breadcrumb.append(homeCrumb, separator, currentCrumb);
    headerTools.append(breadcrumb);
  }

  headerTools.append(menuButton);
  headerInner.append(headerTools);
}

if (navigation && menuButton) {
  const drawerHeader = document.createElement('div');
  drawerHeader.className = 'nav-drawer-header';

  const heading = document.createElement('h2');
  heading.textContent = 'NHA';

  const closeButton = document.createElement('button');
  closeButton.className = 'nav-close';
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Close navigation menu');
  closeButton.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';

  drawerHeader.append(heading, closeButton);
  navigation.prepend(drawerHeader);
  navigation.setAttribute('aria-label', 'NHA');

  const backdrop = document.createElement('button');
  backdrop.className = 'nav-backdrop';
  backdrop.type = 'button';
  backdrop.setAttribute('aria-label', 'Close navigation menu');
  backdrop.hidden = true;
  document.body.append(backdrop);

  const setMenuOpen = (isOpen, restoreFocus = true) => {
    navigation.classList.toggle('is-open', isOpen);
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    backdrop.hidden = !isOpen;
    document.body.classList.toggle('nav-open', isOpen);

    if (isOpen) closeButton.focus();
    else if (restoreFocus) menuButton.focus();
  };

  menuButton.addEventListener('click', () => {
    setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  closeButton.addEventListener('click', () => setMenuOpen(false));
  backdrop.addEventListener('click', () => setMenuOpen(false));

  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenuOpen(false, false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
      setMenuOpen(false);
    }
  });
}
